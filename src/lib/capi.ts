// Meta Conversions API : envoie l'événement Purchase côté serveur, UNIQUEMENT après
// confirmation du paiement par webhook. event_id = id de commande, identique à celui du
// Pixel navigateur, pour que Meta dédoublonne.
import "server-only";
import { config } from "@/lib/config";
import { toMajor } from "@/lib/money";
import { sha256 } from "@/lib/tokens";
import type { Order } from "@/lib/store";

export async function sendMetaPurchase(order: Order): Promise<boolean> {
  if (!config.meta.pixelId || !config.meta.capiToken || order.is_test) return false;
  const t = order.tracking ?? {};
  const consentRequired = (process.env.NEXT_PUBLIC_CONSENT_REQUIRED ?? "true") !== "false";
  if (consentRequired && t.consent !== "granted") return false;
  const user_data: Record<string, unknown> = {
    em: [sha256(order.customer_email.trim().toLowerCase())],
    fn: [sha256(order.customer_name.trim().split(" ")[0].toLowerCase())],
  };
  if (t.fbp) user_data.fbp = t.fbp;
  if (t.fbc) user_data.fbc = t.fbc;
  if (t.ip) user_data.client_ip_address = t.ip;
  if (t.ua) user_data.client_user_agent = t.ua;

  const body: Record<string, unknown> = {
    data: [
      {
        event_name: "Purchase",
        event_time: Math.floor(new Date(order.paid_at ?? Date.now()).getTime() / 1000),
        event_id: order.id,
        action_source: "website",
        event_source_url: t.url || config.siteUrl,
        user_data,
        custom_data: {
          currency: order.currency,
          value: toMajor(order.amount_minor, order.currency),
          content_ids: ["digital-cash-2027"],
          content_type: "product",
          order_id: order.id,
        },
      },
    ],
  };
  if (config.meta.testEventCode) body.test_event_code = config.meta.testEventCode;

  const url = `https://graph.facebook.com/${config.meta.apiVersion}/${config.meta.pixelId}/events?access_token=${encodeURIComponent(config.meta.capiToken)}`;
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) {
    console.error("Meta CAPI", res.status, (await res.text()).slice(0, 300));
    return false;
  }
  return true;
}
