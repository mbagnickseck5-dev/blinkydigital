// SasPay (https://saspay.me) — mobile money, cartes, paiements internationaux.
// API : https://docs.saspay.me (OpenAPI : https://docs.saspay.me/api-reference/openapi.json)
//
// Sécurité : on ne fait JAMAIS confiance au contenu d'un webhook. Chaque notification
// déclenche une relecture de la session de paiement via l'API SasPay authentifiée
// (clé secrète), et seuls le statut, le montant, la devise et la référence renvoyés
// par SasPay font foi. La même vérification sert à la page /merci si le webhook tarde.
import { config } from "@/lib/config";
import { toMajor, toMinor } from "@/lib/money";
import { hmacHex, safeEqual } from "@/lib/tokens";
import type { Order } from "@/lib/store";
import type { PaymentEvent, PaymentProvider } from "./types";

type Session = {
  id: string;
  checkout_url: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED" | string;
  amount: string;
  currency: string;
  metadata?: Record<string, unknown> | null;
  transaction?: string | { id?: string; reference?: string } | null;
};

function baseUrl(): string {
  if (config.saspay.baseUrl) return config.saspay.baseUrl.replace(/\/$/, "");
  return config.saspay.secretKey?.startsWith("sk_test_")
    ? "https://sandbox-api.saspay.me/api/v1"
    : "https://api.saspay.me/api/v1";
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${config.saspay.secretKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`SasPay ${init.method ?? "GET"} ${path} → ${res.status} : ${(await res.text()).slice(0, 300)}`);
  return (await res.json()) as T;
}

/** Traduit une session lue sur l'API SasPay (source de vérité) en événement. */
export function sessionToEvent(s: Session, source: string): PaymentEvent {
  const orderId = typeof s.metadata?.order_id === "string" ? s.metadata.order_id : null;
  const tx = typeof s.transaction === "string" ? s.transaction : s.transaction?.id ?? s.transaction?.reference ?? null;
  const kind = s.status === "PAID" ? "paid" : s.status === "EXPIRED" || s.status === "CANCELLED" ? "failed" : "ignored";
  return {
    // Identifiant stable par session et statut : un même statut n'est traité qu'une fois.
    eventId: `${s.id}:${s.status}:${source}`,
    kind,
    type: `checkout_session.${String(s.status).toLowerCase()}`,
    orderId,
    sessionId: s.id,
    providerRef: tx ?? s.id,
    amountMinor: toMinor(Number(s.amount), s.currency),
    currency: s.currency?.toUpperCase() ?? null,
    raw: { session: s, source },
  };
}

/** Cherche un identifiant de session de paiement dans une notification, quelle que soit sa forme. */
export function findSessionId(body: unknown): string | null {
  const b = body as Record<string, unknown>;
  const d = (b?.data ?? {}) as Record<string, unknown>;
  const cs = (d.checkout_session ?? b.checkout_session) as unknown;
  const candidates = [
    typeof cs === "string" ? cs : (cs as { id?: string } | undefined)?.id,
    d.checkout_session_id,
    b.checkout_session_id,
    (d.metadata as Record<string, unknown> | undefined)?.checkout_session_id,
    typeof d.object === "string" && d.object === "checkout_session" ? d.id : undefined,
  ];
  const id = candidates.find((c) => typeof c === "string" && c.length > 0);
  return (id as string) ?? null;
}

/** Signature HMAC-SHA256 : contrôlée si l'en-tête est présent (journalisée en cas d'écart). */
function signatureLooksValid(rawBody: string, headers: Headers): boolean | null {
  const secret = config.saspay.webhookSecret;
  const header =
    headers.get("x-saspay-signature") ?? headers.get("saspay-signature") ?? headers.get("x-webhook-signature") ?? headers.get("x-signature");
  if (!secret || !header) return null;
  const ts = headers.get("x-saspay-timestamp") ?? headers.get("x-webhook-timestamp") ?? headers.get("x-timestamp");
  const parts = Object.fromEntries(header.split(",").map((p) => p.trim().split("=") as [string, string]));
  const sig = (parts.v1 ?? parts.sha256 ?? header.replace(/^sha256=/, "")).trim();
  const t = parts.t ?? ts;
  const candidates = [hmacHex(secret, rawBody)];
  if (t) candidates.push(hmacHex(secret, `${t}.${rawBody}`), hmacHex(secret, `${t}${rawBody}`));
  return candidates.some((c) => safeEqual(c, sig));
}

export const saspayProvider: PaymentProvider = {
  id: "saspay",
  label: "SasPay",
  currencies: null, // devises acceptées selon le compte marchand SasPay
  isConfigured: () => Boolean(config.saspay.secretKey),

  async createCheckout({ order, successUrl, productName }) {
    const s = await api<Session>("/checkout-sessions/", {
      method: "POST",
      headers: { "Idempotency-Key": `checkout-${order.id}` },
      body: JSON.stringify({
        amount: toMajor(order.amount_minor, order.currency).toFixed(2),
        currency: order.currency,
        customer_name: order.customer_name,
        customer_email: order.customer_email,
        description: productName,
        return_url: successUrl,
        metadata: { order_id: order.id, market: order.market, product: "digital-cash-2027" },
        expires_at: new Date(Date.now() + 2 * 3600_000).toISOString(),
      }),
    });
    if (!s.checkout_url) throw new Error("SasPay n'a pas renvoyé de checkout_url");
    return { url: s.checkout_url, sessionId: s.id };
  },

  async parseWebhook(rawBody, headers) {
    const sig = signatureLooksValid(rawBody, headers);
    if (sig === false) console.warn("SasPay : signature de webhook non reconnue, vérification par l'API.");
    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      body = {};
    }
    const sessionId = findSessionId(body);
    const evtName = String((body as { event?: string })?.event ?? "inconnu");
    if (!sessionId) {
      // Sans identifiant de session, on ne peut rien confirmer : la page /merci
      // vérifiera directement la session auprès de SasPay.
      return {
        eventId: `saspay-unlinked-${Date.now()}`,
        kind: "ignored",
        type: evtName,
        orderId: null,
        sessionId: null,
        providerRef: null,
        amountMinor: null,
        currency: null,
        raw: body,
      };
    }
    const s = await api<Session>(`/checkout-sessions/${encodeURIComponent(sessionId)}/`);
    return sessionToEvent(s, "webhook");
  },

  async checkStatus(order: Order) {
    if (!order.provider_session_id) return null;
    const s = await api<Session>(`/checkout-sessions/${encodeURIComponent(order.provider_session_id)}/`);
    return sessionToEvent(s, "verify");
  },
};
