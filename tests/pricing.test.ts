import { describe, expect, it } from "vitest";
import { DEFAULT_MARKETS } from "@/lib/catalog";
import { formatPrice, toMinor } from "@/lib/money";
import { PromoError, quote, type PromoCode } from "@/lib/pricing";

const [SN, EU] = DEFAULT_MARKETS;
// Marché hors catalogue, pour tester les montants fixes dans une autre devise.
const MA = { ...SN, code: "MA", label: "Maroc", currency: "MAD", amount_minor: 9900 };
const promo = (p: Partial<PromoCode>): PromoCode => ({
  id: "1", code: "TEST", kind: "percent", value: 20, currency: null, markets: null,
  max_uses: null, uses: 0, expires_at: null, active: true, ...p,
});

describe("formatPrice", () => {
  it("affiche les prix de lancement", () => {
    expect(formatPrice(5000, "XOF")).toBe("5 000 FCFA");
    expect(formatPrice(9900, "MAD")).toBe("99 DH");
    expect(formatPrice(990, "EUR")).toBe("9,90 €");
  });
  it("convertit en unités mineures", () => {
    expect(toMinor(9.9, "EUR")).toBe(990);
    expect(toMinor(5000, "XOF")).toBe(5000);
  });
});

describe("quote", () => {
  it("sans code promo", () => {
    expect(quote(SN, null)).toMatchObject({ amount_minor: 5000, discount_minor: 0, promo_code: null });
  });
  it("pourcentage arrondi à l'unité de la devise", () => {
    expect(quote(SN, promo({ value: 15 })).amount_minor).toBe(4250);
    expect(quote(EU, promo({ value: 15 })).amount_minor).toBe(841); // 9,90 € - 1,49 €
  });
  it("montant fixe dans la bonne devise uniquement", () => {
    expect(quote(MA, promo({ kind: "fixed", value: 2000, currency: "MAD" })).amount_minor).toBe(7900);
    expect(() => quote(SN, promo({ kind: "fixed", value: 1000, currency: "MAD" }))).toThrow(PromoError);
  });
  it("refuse un code expiré, épuisé, inactif ou hors marché", () => {
    expect(() => quote(SN, promo({ expires_at: "2020-01-01T00:00:00Z" }))).toThrow(PromoError);
    expect(() => quote(SN, promo({ max_uses: 3, uses: 3 }))).toThrow(PromoError);
    expect(() => quote(SN, promo({ active: false }))).toThrow(PromoError);
    expect(() => quote(SN, promo({ markets: ["MA"] }))).toThrow(PromoError);
  });
  it("refuse une remise qui rendrait le produit gratuit", () => {
    expect(() => quote(SN, promo({ kind: "fixed", value: 5000, currency: "XOF" }))).toThrow(PromoError);
  });
});
