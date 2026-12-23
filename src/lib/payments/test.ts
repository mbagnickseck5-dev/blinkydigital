// Mode test : aucune transaction réelle. La « page de paiement » est /paiement-test,
// clairement identifiée, et les commandes sont marquées is_test (exclues du chiffre d'affaires
// et des événements Purchase).
import { config } from "@/lib/config";
import { hmacHex, safeEqual } from "@/lib/tokens";
import { WebhookSignatureError, type PaymentProvider } from "./types";

export function signTestEvent(body: string, timestamp: number): string {
  return `t=${timestamp},v1=${hmacHex(config.testSecret, `${timestamp}.${body}`)}`;
}

export const testProvider: PaymentProvider = {
  id: "test",
  label: "Mode test",
  currencies: null,
  isConfigured: () => true,
  async createCheckout({ order }) {
    return { url: `${config.siteUrl}/paiement-test?commande=${order.id}`, sessionId: `test_${order.id}` };
  },
  async parseWebhook(rawBody, headers) {
    const sig = headers.get("x-test-signature") ?? "";
    const parts = Object.fromEntries(sig.split(",").map((p) => p.split("=") as [string, string]));
    const ts = Number(parts.t);
    if (!ts || Math.abs(Date.now() / 1000 - ts) > 300) throw new WebhookSignatureError("horodatage invalide");
    const expected = hmacHex(config.testSecret, `${ts}.${rawBody}`);
    if (!parts.v1 || !safeEqual(parts.v1, expected)) throw new WebhookSignatureError("signature invalide");
    const body = JSON.parse(rawBody) as { id: string; outcome: "paid" | "failed"; order_id: string };
    return {
      eventId: body.id,
      kind: body.outcome,
      type: `test.${body.outcome}`,
      orderId: body.order_id,
      sessionId: `test_${body.order_id}`,
      providerRef: `test_${body.order_id}`,
      amountMinor: null,
      currency: null,
      raw: body,
    };
  },
};
