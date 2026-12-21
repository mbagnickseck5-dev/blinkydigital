import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/config";
import { formatPrice } from "@/lib/money";
import { normalizePromo, PromoError, quote } from "@/lib/pricing";
import { getMarket, getPromo } from "@/lib/store";

/** Aperçu du prix avec un code promo. Le montant réel est recalculé à la commande. */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { market?: string; promo?: string };
  const code = normalizePromo(body.promo);
  if (!code || !body.market) return NextResponse.json({ error: "Code manquant." }, { status: 400 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Codes promo indisponibles." }, { status: 503 });
  const market = await getMarket(body.market);
  if (!market) return NextResponse.json({ error: "Marché indisponible." }, { status: 400 });
  try {
    const promo = await getPromo(code);
    if (!promo) throw new PromoError("Ce code promo n'existe pas ou n'est plus actif.");
    const q = quote(market, promo);
    return NextResponse.json({
      code,
      amount: formatPrice(q.amount_minor, q.currency),
      discount: formatPrice(q.discount_minor, q.currency),
    });
  } catch (e) {
    if (e instanceof PromoError) return NextResponse.json({ error: e.message }, { status: 400 });
    throw e;
  }
}
