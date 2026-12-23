import { NextResponse, type NextRequest } from "next/server";
import { isDirectChariow, isSupabaseConfigured } from "@/lib/config";
import { checkDirectKey, directStatus } from "@/lib/direct-chariow";
import { processPaymentEvent } from "@/lib/fulfilment";
import { getProvider } from "@/lib/payments";
import { getOrder } from "@/lib/store";
import { safeEqual, sha256 } from "@/lib/tokens";

/** Statut d'une commande pour la page /merci. Protégé par la clé d'accès remise au client. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const key = req.nextUrl.searchParams.get("cle") ?? "";
  if (key && isDirectChariow() && checkDirectKey(id, key)) {
    try {
      return NextResponse.json(await directStatus(id));
    } catch (e) {
      console.error("Statut Chariow", id, e);
      return NextResponse.json({ status: "pending", test: false, direct: true, value: 0, currency: "XOF", emailSent: true, email: "" });
    }
  }
  if (!isSupabaseConfigured() || !key) return NextResponse.json({ error: "not found" }, { status: 404 });
  let order = await getOrder(id);
  if (!order || !safeEqual(order.access_key_hash, sha256(key))) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  // Si le webhook n'est pas encore arrivé, on interroge directement le prestataire
  // (API authentifiée) : c'est lui qui fait foi, jamais le navigateur.
  const provider = getProvider(order.provider);
  const ageMs = Date.now() - new Date(order.created_at).getTime();
  if (order.status === "pending" && provider?.checkStatus && ageMs < 86400_000) {
    try {
      const evt = await provider.checkStatus(order);
      if (evt && evt.kind !== "ignored") {
        await processPaymentEvent(provider.id, { ...evt, orderId: evt.orderId ?? order.id });
        order = (await getOrder(id))!;
      }
    } catch (e) {
      console.error("Vérification du paiement", order.id, e);
    }
  }
  return NextResponse.json({
    status: order.status,
    test: order.is_test,
    value: order.amount_minor,
    currency: order.currency,
    emailSent: Boolean(order.email_sent_at),
    email: order.customer_email.replace(/^(.{2}).*(@.*)$/, "$1•••$2"),
  });
}
