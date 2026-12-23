import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/config";
import { processPaymentEvent } from "@/lib/fulfilment";
import { getProvider } from "@/lib/payments";
import { WebhookSignatureError } from "@/lib/payments/types";

/**
 * Point d'entrée des webhooks : /api/webhooks/wave, /api/webhooks/stripe, /api/webhooks/custom.
 * La signature est vérifiée sur le corps BRUT avant toute lecture.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: id } = await params;
  const provider = getProvider(id);
  // Le mode test n'accepte pas d'appels externes : il passe par /api/paiement-test.
  if (!provider || id === "test" || !provider.isConfigured() || !isSupabaseConfigured()) {
    return NextResponse.json({ error: "unknown provider" }, { status: 404 });
  }

  const raw = await req.text();
  let evt;
  try {
    evt = await provider.parseWebhook(raw, req.headers);
  } catch (e) {
    if (e instanceof WebhookSignatureError) {
      console.warn(`Webhook ${id} rejeté : ${e.message}`);
      return NextResponse.json({ error: "invalid signature" }, { status: 401 });
    }
    return NextResponse.json({ error: "bad payload" }, { status: 400 });
  }

  try {
    const result = await processPaymentEvent(id, evt);
    return NextResponse.json({ received: true, result: result.status });
  } catch (e) {
    console.error(`Webhook ${id}`, e);
    // 500 : le prestataire réessaiera ; le traitement est idempotent.
    return NextResponse.json({ error: "processing error" }, { status: 500 });
  }
}
