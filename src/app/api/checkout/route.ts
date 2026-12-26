import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { config, isDirectChariow, isEcaReady, isIaReady, isSupabaseConfigured } from "@/lib/config";
import { createDirectCheckout } from "@/lib/direct-chariow";
import { CUISINE_MARKETS, CUISINE_PRODUCT, ECA_MARKETS, ECA_PRODUCT, IA_MARKETS, IA_PRODUCT, PRODUCT } from "@/lib/catalog";
import { providerForMarket } from "@/lib/payments";
import { CheckoutRefusedError } from "@/lib/payments/types";
import { normalizePromo, PromoError, quote } from "@/lib/pricing";
import { getMarket, getPromo, insertOrder, updateOrder } from "@/lib/store";
import { newToken, sha256 } from "@/lib/tokens";

const str = (max: number) => z.string().trim().max(max);

const Body = z.object({
  market: str(8),
  product: z.enum(["digital-cash", "ia-commercant", "cuisine-business-2027", "ecommerce-africa-2027"]).optional(),
  name: str(80).min(2, "Indiquez votre nom."),
  email: z.string().trim().toLowerCase().email("Adresse email invalide.").max(160),
  phone: z
    .object({
      country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Pays invalide."),
      number: z.string().trim().max(30),
    })
    .optional()
    .nullable(),
  promo: str(32).optional().nullable(),
  website: z.string().max(0).optional(), // champ piège anti-robots (doit rester vide)
  utm: z.record(z.string(), str(200)).optional(),
  fbp: str(200).optional().nullable(),
  fbc: str(300).optional().nullable(),
  ttclid: str(300).optional().nullable(),
  url: str(500).optional().nullable(),
  consent: z.enum(["granted", "denied"]).optional(),
});

/** Indicatifs des pays proposés : retirés s'ils ont été saisis avec le numéro. */
const DIAL: Record<string, string> = {
  SN: "221", CI: "225", ML: "223", BF: "226", GN: "224", NE: "227", TG: "228", BJ: "229", CM: "237",
  GA: "241", CG: "242", CD: "243", MR: "222", MA: "212", DZ: "213", TN: "216",
  FR: "33", BE: "32", CH: "41", LU: "352", CA: "1", US: "1", ES: "34", IT: "39", DE: "49", GB: "44",
};

function nationalNumber(digits: string, country: string): string {
  let d = digits.replace(/^00/, "");
  const dial = DIAL[country];
  if (dial && d.startsWith(dial) && d.length - dial.length >= 6) d = d.slice(dial.length);
  // Préfixe national « 0 » (06…, 07…) : retiré, sauf en Côte d'Ivoire où il fait partie du numéro.
  if (country !== "CI" && d.startsWith("0") && d.length > 8) d = d.slice(1);
  return d;
}

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured() && !isDirectChariow()) return fail("La boutique n'est pas encore configurée. Réessayez bientôt.", 503);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Formulaire invalide.");
  const b = parsed.data;

  const phoneDigits = b.phone ? b.phone.number.replace(/\D/g, "") : "";
  if (b.phone && (phoneDigits.length < 6 || phoneDigits.length > 15)) return fail("Numéro de téléphone invalide.");
  const phone = b.phone && phoneDigits ? { country: b.phone.country, number: nationalNumber(phoneDigits, b.phone.country) } : null;

  if (b.product === "ecommerce-africa-2027") {
    // « E-COMMERCE AFRICA 2027 » : vente directe Chariow (Chariow livre le pack ebook + bonus).
    if (!isEcaReady() || !config.chariow.productIdEca) return fail("Les commandes ouvrent très bientôt. Écrivez-nous sur WhatsApp.", 503);
    const m = ECA_MARKETS.find((x) => x.code === b.market && x.active);
    if (!m) return fail("Marché indisponible.");
    if (!phone) return fail("Indiquez votre numéro de téléphone.");
    try {
      const d = await createDirectCheckout({
        market: m,
        name: b.name,
        email: b.email,
        phone,
        ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim(),
        productId: config.chariow.productIdEca,
        productName: ECA_PRODUCT.name,
      });
      return NextResponse.json({ orderId: d.saleId, accessKey: d.key, checkoutUrl: d.url, test: false, embed: d.embeddable, value: m.amount_minor, currency: m.currency });
    } catch (e) {
      if (e instanceof CheckoutRefusedError) return fail(e.message, 409);
      console.error("Chariow (E-COMMERCE AFRICA 2027)", e);
      return fail("Le prestataire de paiement ne répond pas. Réessayez dans un instant.", 502);
    }
  }

  if (b.product === "cuisine-business-2027") {
    // Guide « Cuisine Business 2027 » : vente directe Chariow (Chariow livre le PDF et l'Excel).
    if (!isDirectChariow()) return fail("Les commandes ouvrent très bientôt. Écrivez-nous sur WhatsApp.", 503);
    const m = CUISINE_MARKETS.find((x) => x.code === b.market && x.active);
    if (!m) return fail("Marché indisponible.");
    if (!phone) return fail("Indiquez votre numéro de téléphone.");
    try {
      const d = await createDirectCheckout({
        market: m,
        name: b.name,
        email: b.email,
        phone,
        ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim(),
        productId: config.chariow.productIdCuisine,
        productName: CUISINE_PRODUCT.name,
      });
      return NextResponse.json({ orderId: d.saleId, accessKey: d.key, checkoutUrl: d.url, test: false, embed: d.embeddable, value: m.amount_minor, currency: m.currency });
    } catch (e) {
      if (e instanceof CheckoutRefusedError) return fail(e.message, 409);
      console.error("Chariow (guide cuisine)", e);
      return fail("Le prestataire de paiement ne répond pas. Réessayez dans un instant.", 502);
    }
  }

  if (b.product === "ia-commercant") {
    // Guide « L'IA du commerçant » : vente directe Chariow uniquement (Chariow livre le PDF).
    if (!isIaReady()) return fail("Les commandes du guide IA ouvrent très bientôt. Écrivez-nous sur WhatsApp.", 503);
    const iaMarket = IA_MARKETS.find((m) => m.code === b.market && m.active);
    if (!iaMarket) return fail("Marché indisponible.");
    if (!phone) return fail("Indiquez votre numéro de téléphone.");
    try {
      const d = await createDirectCheckout({
        market: iaMarket,
        name: b.name,
        email: b.email,
        phone,
        ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim(),
        productId: config.chariow.productIdIA,
        productName: IA_PRODUCT.name,
      });
      return NextResponse.json({
        orderId: d.saleId,
        accessKey: d.key,
        checkoutUrl: d.url,
        test: false,
        embed: d.embeddable,
        value: iaMarket.amount_minor,
        currency: iaMarket.currency,
      });
    } catch (e) {
      if (e instanceof CheckoutRefusedError) return fail(e.message, 409);
      console.error("Chariow (guide IA)", e);
      return fail("Le prestataire de paiement ne répond pas. Réessayez dans un instant.", 502);
    }
  }

  const market = await getMarket(b.market);
  if (!market) return fail("Marché indisponible.");

  if (!isSupabaseConfigured()) {
    // Vente directe Chariow : rien n'est stocké chez nous, Chariow enregistre la vente et livre le PDF.
    if (!phone) return fail("Indiquez votre numéro de téléphone.");
    try {
      const d = await createDirectCheckout({
        market,
        name: b.name,
        email: b.email,
        phone,
        ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim(),
      });
      return NextResponse.json({
        orderId: d.saleId,
        accessKey: d.key,
        checkoutUrl: d.url,
        test: false,
        embed: d.embeddable,
        value: market.amount_minor,
        currency: market.currency,
      });
    } catch (e) {
      if (e instanceof CheckoutRefusedError) return fail(e.message, 409);
      console.error("Chariow (vente directe)", e);
      return fail("Le prestataire de paiement ne répond pas. Réessayez dans un instant.", 502);
    }
  }

  const provider = providerForMarket(market);
  if (!provider) return fail("Le paiement n'est pas encore disponible pour ce marché. Contactez-nous.", 503);

  const promoCode = normalizePromo(b.promo);
  let q;
  try {
    const promo = promoCode ? await getPromo(promoCode) : null;
    if (promoCode && !promo) throw new PromoError("Ce code promo n'existe pas ou n'est plus actif.");
    q = quote(market, promo);
  } catch (e) {
    if (e instanceof PromoError) return fail(e.message);
    throw e;
  }

  const accessKey = newToken();
  const allowedUtm = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "ttclid", "gclid"];
  const utm = Object.fromEntries(Object.entries(b.utm ?? {}).filter(([k]) => allowedUtm.includes(k)));

  const order = await insertOrder({
    ...q,
    status: "pending",
    is_test: provider.id === "test",
    customer_name: b.name,
    customer_email: b.email,
    customer_phone: phone ? `${phone.country} ${phone.number}` : null,
    provider: provider.id,
    access_key_hash: sha256(accessKey),
    utm,
    tracking: {
      ...(b.fbp ? { fbp: b.fbp } : {}),
      ...(b.fbc ? { fbc: b.fbc } : {}),
      ...(b.ttclid ? { ttclid: b.ttclid } : {}),
      ...(b.url ? { url: b.url } : {}),
      consent: b.consent ?? "denied",
      ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim(),
      ua: (req.headers.get("user-agent") ?? "").slice(0, 300),
    },
  });

  const back = `${config.siteUrl}/merci?commande=${order.id}&cle=${accessKey}`;
  try {
    const session = await provider.createCheckout({
      order,
      successUrl: back,
      cancelUrl: `${back}&annule=1`,
      productName: `${PRODUCT.name} — Ebook PDF`,
      phone,
    });
    if (session.sessionId) await updateOrder(order.id, { provider_session_id: session.sessionId });
    return NextResponse.json({
      orderId: order.id,
      accessKey,
      checkoutUrl: session.url,
      test: provider.id === "test",
      embed: session.embeddable === true,
      value: q.amount_minor,
      currency: q.currency,
    });
  } catch (e) {
    await updateOrder(order.id, { status: "failed" });
    if (e instanceof CheckoutRefusedError) return fail(e.message, 409);
    console.error("Création de session de paiement", e);
    return fail("Le prestataire de paiement ne répond pas. Réessayez dans un instant.", 502);
  }
}
