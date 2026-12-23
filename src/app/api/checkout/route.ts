import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { config, isSupabaseConfigured } from "@/lib/config";
import { PRODUCT } from "@/lib/catalog";
import { providerForMarket } from "@/lib/payments";
import { normalizePromo, PromoError, quote } from "@/lib/pricing";
import { getMarket, getPromo, insertOrder, updateOrder } from "@/lib/store";
import { newToken, sha256 } from "@/lib/tokens";

const str = (max: number) => z.string().trim().max(max);

const Body = z.object({
  market: str(8),
  name: str(80).min(2, "Indiquez votre nom."),
  email: z.string().trim().toLowerCase().email("Adresse email invalide.").max(160),
  promo: str(32).optional().nullable(),
  website: z.string().max(0).optional(), // champ piège anti-robots (doit rester vide)
  utm: z.record(z.string(), str(200)).optional(),
  fbp: str(200).optional().nullable(),
  fbc: str(300).optional().nullable(),
  ttclid: str(300).optional().nullable(),
  url: str(500).optional().nullable(),
  consent: z.enum(["granted", "denied"]).optional(),
});

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) return fail("La boutique n'est pas encore configurée. Réessayez bientôt.", 503);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Formulaire invalide.");
  const b = parsed.data;

  const market = await getMarket(b.market);
  if (!market) return fail("Marché indisponible.");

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
    });
    if (session.sessionId) await updateOrder(order.id, { provider_session_id: session.sessionId });
    return NextResponse.json({
      orderId: order.id,
      accessKey,
      checkoutUrl: session.url,
      test: provider.id === "test",
      value: q.amount_minor,
      currency: q.currency,
    });
  } catch (e) {
    console.error("Création de session de paiement", e);
    await updateOrder(order.id, { status: "failed" });
    return fail("Le prestataire de paiement ne répond pas. Réessayez dans un instant.", 502);
  }
}
