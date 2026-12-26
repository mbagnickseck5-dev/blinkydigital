// Chariow (https://chariow.com) — boutique de produits digitaux, mobile money et cartes.
// API : https://chariow.dev — base https://api.chariow.com/v1, en-tête Authorization: Bearer <clé>.
//
// Parcours :
// 1. POST /checkout avec le produit Chariow, le client et custom_metadata.order_id → checkout_url.
// 2. Chariow envoie un « Pulse » (webhook) signé : en-tête x-chariow-signature = "sha256=" +
//    HMAC-SHA256(corps brut, secret whsec_...). Une signature absente ou fausse est refusée (401).
// 3. On relit quand même la vente via GET /sales/{id} : seuls le statut, le produit, le montant
//    et la devise renvoyés par l'API font foi. La page /merci fait la même vérification.
//
// Le prix est celui du produit (ou de la variante de prix) configuré sur Chariow : le montant
// réellement payé, lu sur l'API, devient le montant de la commande.
import { chariowProductIds, config } from "@/lib/config";
import { toMinor } from "@/lib/money";
import { hmacHex, safeEqual } from "@/lib/tokens";
import type { Order } from "@/lib/store";
import { CheckoutRefusedError, WebhookSignatureError, type PaymentEvent, type PaymentProvider } from "./types";

type Money = { value: number; currency: string };

export type ChariowSale = {
  id: string;
  status: "initiated" | "awaiting_payment" | "completed" | "failed" | "abandoned" | "settled" | string;
  amount?: Money | null;
  product?: { id?: string; slug?: string } | null;
  payment?: { transaction_id?: string | null } | null;
  download?: string | { url?: string | null } | null;
  customer?: { email?: string | null } | null;
  custom_metadata?: Record<string, unknown> | null;
};

type CheckoutResponse = {
  data: {
    step: "payment" | "completed" | "already_purchased";
    message: string | null;
    purchase: { id: string | null; status?: string } | null;
    payment: { checkout_url: string | null } | null;
  };
};

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${config.chariow.baseUrl.replace(/\/$/, "")}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${config.chariow.apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = (await res.text()).slice(0, 300);
    // Erreur de saisie du client (téléphone, email…) : message à lui montrer.
    if (res.status === 400 || res.status === 422) {
      let msg = "";
      try {
        msg = String(JSON.parse(text).message ?? "");
      } catch {}
      console.warn(`Chariow ${path} → ${res.status} : ${text}`);
      if (/phone/i.test(msg)) throw new CheckoutRefusedError("Numéro de téléphone invalide. Vérifiez le numéro et le pays choisi.");
      if (/email/i.test(msg)) throw new CheckoutRefusedError("Adresse email refusée. Vérifiez-la et réessayez.");
      if (/name/i.test(msg)) throw new CheckoutRefusedError("Indiquez votre prénom et votre nom.");
    }
    throw new Error(`Chariow ${init.method ?? "GET"} ${path} → ${res.status} : ${text}`);
  }
  return (await res.json()) as T;
}

/** Découpe "Awa Diop Ndiaye" en prénom / nom (Chariow exige les deux, 50 caractères max). */
export function splitName(full: string): { first_name: string; last_name: string } {
  const parts = full.trim().split(/\s+/);
  const first = parts.shift() ?? "";
  const last = parts.join(" ") || first;
  return { first_name: first.slice(0, 50), last_name: last.slice(0, 50) };
}

export function verifyPulseSignature(rawBody: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const sig = header.trim().replace(/^sha256=/i, "").toLowerCase();
  return safeEqual(hmacHex(secret, rawBody), sig);
}

function productMatches(s: ChariowSale): boolean {
  const expected = chariowProductIds();
  if (expected.length === 0 || !s.product) return true;
  return expected.some((p) => s.product?.id === p || s.product?.slug === p);
}

/** Traduit une vente lue sur l'API Chariow (source de vérité) en événement. */
export function saleToEvent(s: ChariowSale, source: string, orderId: string | null): PaymentEvent {
  const meta = s.custom_metadata?.order_id;
  let kind: PaymentEvent["kind"] =
    s.status === "completed" || s.status === "settled" ? "paid" : s.status === "failed" || s.status === "abandoned" ? "failed" : "ignored";
  if (kind === "paid" && !productMatches(s)) {
    console.error("Chariow : la vente concerne un autre produit", s.id, s.product);
    kind = "ignored";
  }
  const currency = s.amount?.currency?.toUpperCase() ?? null;
  return {
    // « settled » suit « completed » pour une même vente : on regroupe les deux.
    eventId: `${s.id}:${kind === "paid" ? "paid" : s.status}:${source}`,
    kind,
    type: `sale.${s.status}`,
    orderId: typeof meta === "string" ? meta : orderId,
    sessionId: s.id,
    providerRef: s.payment?.transaction_id ?? s.id,
    amountMinor: s.amount && currency ? toMinor(Number(s.amount.value), currency) : null,
    currency,
    raw: { sale: s, source },
  };
}

/** Origine canonique du site (https, sans chemin) autorisée à intégrer le paiement. */
function embedOrigin(): string | null {
  try {
    const u = new URL(config.siteUrl);
    return u.protocol === "https:" ? u.origin.toLowerCase() : null;
  } catch {
    return null;
  }
}

export async function getSale(id: string): Promise<ChariowSale> {
  const r = await api<{ data: ChariowSale }>(`/sales/${encodeURIComponent(id)}`);
  return r.data;
}

export const chariowProvider: PaymentProvider = {
  id: "chariow",
  label: "Chariow",
  currencies: null,
  pricedByProvider: true,
  isConfigured: () => Boolean(config.chariow.apiKey && config.chariow.productId),

  async createCheckout({ order, successUrl, phone, productId }) {
    if (!phone?.number || !phone.country) throw new CheckoutRefusedError("Indiquez votre numéro de téléphone.");
    // Les variantes de prix ne concernent que le produit par défaut (DIGITAL CASH 2027).
    const variant = productId ? undefined : config.chariow.priceVariants[order.market];
    const r = await api<CheckoutResponse>("/checkout", {
      method: "POST",
      body: JSON.stringify({
        product_id: productId ?? config.chariow.productId,
        email: order.customer_email,
        ...splitName(order.customer_name),
        phone: { number: phone.number, country_code: phone.country },
        payment_currency: order.currency,
        ...(variant ? { price_variant_id: variant } : {}),
        ...(order.promo_code ? { discount_code: order.promo_code } : {}),
        redirect_url: successUrl,
        // Autorise l'affichage de la page de paiement dans une fenêtre sur notre site.
        ...(embedOrigin() ? { embed_origins: [embedOrigin()] } : {}),
        custom_metadata: { order_id: order.id, market: order.market },
        ...(order.tracking?.ip ? { customer_ip: order.tracking.ip } : {}),
      }),
    });
    const d = r.data;
    if (d.step === "already_purchased") {
      throw new CheckoutRefusedError(
        d.message ?? "Cette adresse email a déjà acheté ce guide. Retrouvez-le dans l'email de confirmation Chariow.",
      );
    }
    const url = d.payment?.checkout_url;
    if (!url) throw new Error(`Chariow n'a pas renvoyé de checkout_url (étape ${d.step})`);
    return { url, sessionId: d.purchase?.id ?? null, embeddable: Boolean(embedOrigin()) };
  },

  async parseWebhook(rawBody, headers) {
    const secret = config.chariow.pulseSecret;
    if (!secret || !verifyPulseSignature(rawBody, headers.get("x-chariow-signature"), secret)) {
      throw new WebhookSignatureError("Signature Chariow invalide");
    }
    const body = JSON.parse(rawBody) as { event?: string; sale?: ChariowSale; data?: { sale?: ChariowSale } };
    const event = headers.get("x-pulse-event") ?? body.event ?? "inconnu";
    const sale = body.sale ?? body.data?.sale;
    if (!sale?.id || !event.endsWith(".sale")) {
      return {
        eventId: `chariow-${headers.get("x-pulse-delivery-id") ?? Date.now()}`,
        kind: "ignored",
        type: event,
        orderId: null,
        sessionId: null,
        providerRef: null,
        amountMinor: null,
        currency: null,
        raw: body,
      };
    }
    const meta = sale.custom_metadata?.order_id;
    // Relecture authentifiée : le contenu du Pulse ne suffit pas à livrer.
    const fresh = await getSale(sale.id);
    return saleToEvent(fresh, "webhook", typeof meta === "string" ? meta : null);
  },

  async checkStatus(order: Order) {
    if (!order.provider_session_id) return null;
    return saleToEvent(await getSale(order.provider_session_id), "verify", order.id);
  },
};
