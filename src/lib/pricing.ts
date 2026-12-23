import type { Market } from "@/lib/catalog";

export type PromoCode = {
  id: string;
  code: string;
  kind: "percent" | "fixed";
  value: number; // pourcentage (1–90) ou montant en unités mineures
  currency: string | null;
  markets: string[] | null;
  max_uses: number | null;
  uses: number;
  expires_at: string | null;
  active: boolean;
};

export type Quote = {
  market: string;
  currency: string;
  base_amount_minor: number;
  discount_minor: number;
  amount_minor: number;
  promo_code: string | null;
};

export class PromoError extends Error {}

export function normalizePromo(code: string | null | undefined): string | null {
  const c = (code ?? "").trim().toUpperCase();
  return c === "" ? null : c;
}

/** Vérifie qu'un code promo s'applique à ce marché ; lève PromoError sinon. */
export function assertPromoApplicable(promo: PromoCode | null, market: Market, now = new Date()): void {
  if (!promo || !promo.active) throw new PromoError("Ce code promo n'existe pas ou n'est plus actif.");
  if (promo.expires_at && new Date(promo.expires_at) <= now) throw new PromoError("Ce code promo a expiré.");
  if (promo.max_uses !== null && promo.uses >= promo.max_uses) throw new PromoError("Ce code promo a atteint sa limite d'utilisation.");
  if (promo.markets && promo.markets.length > 0 && !promo.markets.includes(market.code))
    throw new PromoError("Ce code promo n'est pas valable pour ce marché.");
  if (promo.kind === "fixed" && promo.currency !== market.currency)
    throw new PromoError("Ce code promo n'est pas valable dans cette devise.");
}

/** Calcule le prix final. Le serveur recalcule toujours : le navigateur n'envoie jamais de montant. */
export function quote(market: Market, promo: PromoCode | null, now = new Date()): Quote {
  const base = market.amount_minor;
  let discount = 0;
  if (promo) {
    assertPromoApplicable(promo, market, now);
    if (promo.kind === "percent") {
      // arrondi à la plus petite unité de la devise (1 FCFA, 1 centime)
      discount = Math.round((base * promo.value) / 100);
    } else {
      discount = promo.value;
    }
    if (discount >= base) throw new PromoError("Ce code promo ne peut pas s'appliquer à ce prix.");
  }
  return {
    market: market.code,
    currency: market.currency,
    base_amount_minor: base,
    discount_minor: discount,
    amount_minor: base - discount,
    promo_code: promo ? promo.code : null,
  };
}
