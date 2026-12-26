// Vente directe Chariow (sans base de données) : voir isDirectChariow() dans config.ts.
// Le navigateur reçoit l'identifiant de la vente Chariow et une clé HMAC qui le protège ;
// le statut est toujours relu sur l'API Chariow authentifiée, jamais déduit du navigateur.
import "server-only";
import { randomUUID } from "node:crypto";
import { chariowProductIds, config } from "@/lib/config";
import type { Market } from "@/lib/catalog";
import { toMinor } from "@/lib/money";
import { chariowProvider, getSale } from "@/lib/payments/chariow";
import type { Order } from "@/lib/store";
import { hmacHex, safeEqual } from "@/lib/tokens";

export function directKey(saleId: string): string {
  return hmacHex(config.chariow.apiKey ?? "", `digital-cash:${saleId}`).slice(0, 40);
}

export function checkDirectKey(saleId: string, key: string): boolean {
  return /^[A-Za-z0-9_-]{6,64}$/.test(saleId) && safeEqual(directKey(saleId), key);
}

export async function createDirectCheckout(input: {
  market: Market;
  name: string;
  email: string;
  phone: { country: string; number: string } | null;
  ip: string;
  /** Produit Chariow à vendre (par défaut : DIGITAL CASH 2027). */
  productId?: string;
  productName?: string;
}) {
  const now = new Date().toISOString();
  // Commande « virtuelle » : uniquement ce dont Chariow a besoin, rien n'est enregistré chez nous.
  const order = {
    id: randomUUID(),
    created_at: now,
    updated_at: now,
    status: "pending",
    is_test: false,
    market: input.market.code,
    currency: input.market.currency,
    base_amount_minor: input.market.amount_minor,
    discount_minor: 0,
    amount_minor: input.market.amount_minor,
    promo_code: null,
    customer_name: input.name,
    customer_email: input.email,
    customer_phone: null,
    provider: "chariow",
    tracking: input.ip ? { ip: input.ip } : {},
  } as unknown as Order;
  const session = await chariowProvider.createCheckout({
    order,
    successUrl: `${config.siteUrl}/merci`,
    cancelUrl: `${config.siteUrl}/merci?annule=1`,
    productName: input.productName ?? "DIGITAL CASH 2027",
    productId: input.productId,
    phone: input.phone,
  });
  if (!session.sessionId) throw new Error("Chariow n'a pas renvoyé d'identifiant de vente");
  return { saleId: session.sessionId, key: directKey(session.sessionId), url: session.url, embeddable: session.embeddable === true };
}

export async function directStatus(saleId: string) {
  const s = await getSale(saleId);
  const paid = s.status === "completed" || s.status === "settled";
  const ids = chariowProductIds();
  const productOk = !s.product || ids.some((p) => s.product?.id === p || s.product?.slug === p);
  const status = paid && productOk ? "paid" : s.status === "failed" || s.status === "abandoned" ? "failed" : "pending";
  const currency = s.amount?.currency?.toUpperCase() ?? "XOF";
  const dl = typeof s.download === "string" ? s.download : s.download?.url ?? null;
  const email = s.customer?.email ?? "";
  return {
    status,
    test: false,
    direct: true,
    value: s.amount ? toMinor(Number(s.amount.value), currency) : 0,
    currency,
    emailSent: true,
    email: email.replace(/^(.{2}).*(@.*)$/, "$1•••$2"),
    downloadUrl: status === "paid" && dl && /^https:\/\//.test(dl) ? dl : null,
  };
}
