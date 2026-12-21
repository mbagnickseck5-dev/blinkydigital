import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/config";
import { getOrder } from "@/lib/store";
import { safeEqual, sha256 } from "@/lib/tokens";

/** Statut d'une commande pour la page /merci. Protégé par la clé d'accès remise au client. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const key = req.nextUrl.searchParams.get("cle") ?? "";
  if (!isSupabaseConfigured() || !key) return NextResponse.json({ error: "not found" }, { status: 404 });
  const order = await getOrder(id);
  if (!order || !safeEqual(order.access_key_hash, sha256(key))) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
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
