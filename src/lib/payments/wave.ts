// Wave (Sénégal, Côte d'Ivoire…) — API Checkout + webhooks signés (HMAC-SHA256).
// Doc : https://docs.wave.com/checkout et https://docs.wave.com/webhook
import { config } from "@/lib/config";
import { toMajor, toMinor } from "@/lib/money";
import { hmacHex, safeEqual } from "@/lib/tokens";
import { WebhookSignatureError, type PaymentProvider } from "./types";

const API = "https://api.wave.com/v1";

export const waveProvider: PaymentProvider = {
  id: "wave",
  label: "Wave",
  currencies: ["XOF"],
  isConfigured: () => Boolean(config.wave.apiKey && config.wave.webhookSecret),

  async createCheckout({ order, successUrl, cancelUrl }) {
    const res = await fetch(`${API}/checkout/sessions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.wave.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: String(toMajor(order.amount_minor, order.currency)),
        currency: order.currency,
        success_url: successUrl,
        error_url: cancelUrl,
        client_reference: order.id,
      }),
    });
    if (!res.ok) throw new Error(`Wave a refusé la session (${res.status}) : ${await res.text()}`);
    const s = (await res.json()) as { id: string; wave_launch_url: string };
    return { url: s.wave_launch_url, sessionId: s.id };
  },

  async parseWebhook(rawBody, headers) {
    const header = headers.get("wave-signature") ?? "";
    const parts = header.split(",");
    const ts = parts.find((p) => p.startsWith("t="))?.slice(2) ?? "";
    const sigs = parts.filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
    if (!ts || Math.abs(Date.now() / 1000 - Number(ts)) > 300) throw new WebhookSignatureError("horodatage invalide");
    const expected = hmacHex(config.wave.webhookSecret!, ts + rawBody);
    if (!sigs.some((s) => safeEqual(s, expected))) throw new WebhookSignatureError("signature invalide");

    const evt = JSON.parse(rawBody) as {
      id: string;
      type: string;
      data: { id: string; amount: string; currency: string; payment_status?: string; client_reference?: string | null; transaction_id?: string };
    };
    const d = evt.data;
    const paid = evt.type === "checkout.session.completed" && d.payment_status === "succeeded";
    const failed = evt.type === "checkout.session.payment_failed";
    return {
      eventId: evt.id,
      kind: paid ? "paid" : failed ? "failed" : "ignored",
      type: evt.type,
      orderId: d.client_reference ?? null,
      sessionId: d.id,
      providerRef: d.transaction_id ?? d.id,
      amountMinor: d.amount ? toMinor(Number(d.amount), d.currency) : null,
      currency: d.currency ?? null,
      raw: evt,
    };
  },
};
