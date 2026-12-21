import { NextResponse, type NextRequest } from "next/server";
import { config, isSupabaseConfigured } from "@/lib/config";
import { processPaymentEvent } from "@/lib/fulfilment";
import { signTestEvent, testProvider } from "@/lib/payments/test";
import { getOrder } from "@/lib/store";
import { newToken, safeEqual, sha256 } from "@/lib/tokens";

/**
 * MODE TEST UNIQUEMENT. Simule la réponse d'un prestataire en passant par la même
 * vérification de signature et le même traitement que les vrais webhooks.
 * Les commandes concernées sont marquées « test » : aucun encaissement, exclues du CA.
 */
export async function POST(req: NextRequest) {
  if (config.paymentMode !== "test" || !isSupabaseConfigured()) {
    return NextResponse.json({ error: "Mode test désactivé." }, { status: 404 });
  }
  const b = (await req.json().catch(() => ({}))) as { commande?: string; cle?: string; outcome?: string };
  const order = b.commande ? await getOrder(b.commande) : null;
  if (!order || !b.cle || !safeEqual(order.access_key_hash, sha256(b.cle)) || order.provider !== "test" || !order.is_test) {
    return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  }
  const outcome = b.outcome === "failed" ? "failed" : "paid";
  const raw = JSON.stringify({ id: `evt_test_${newToken().slice(0, 16)}`, outcome, order_id: order.id });
  const headers = new Headers({ "x-test-signature": signTestEvent(raw, Math.floor(Date.now() / 1000)) });
  const evt = await testProvider.parseWebhook(raw, headers);
  const result = await processPaymentEvent("test", evt);
  return NextResponse.json({ result: result.status });
}
