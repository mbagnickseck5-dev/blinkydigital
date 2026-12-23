// Stripe Checkout (cartes bancaires — utile pour l'Europe et le Maroc).
// Appels REST directs, sans SDK. Doc : https://docs.stripe.com/api/checkout/sessions
import { config } from "@/lib/config";
import { hmacHex, safeEqual } from "@/lib/tokens";
import { WebhookSignatureError, type PaymentProvider } from "./types";

export const stripeProvider: PaymentProvider = {
  id: "stripe",
  label: "Stripe",
  currencies: ["EUR", "MAD", "USD", "CAD", "CHF", "GBP"],
  isConfigured: () => Boolean(config.stripe.secretKey && config.stripe.webhookSecret),

  async createCheckout({ order, successUrl, cancelUrl, productName }) {
    const form = new URLSearchParams({
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: order.id,
      customer_email: order.customer_email,
      "metadata[order_id]": order.id,
      "payment_intent_data[metadata][order_id]": order.id,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": order.currency.toLowerCase(),
      "line_items[0][price_data][unit_amount]": String(order.amount_minor),
      "line_items[0][price_data][product_data][name]": productName,
    });
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.stripe.secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": `checkout-${order.id}`,
      },
      body: form,
    });
    if (!res.ok) throw new Error(`Stripe a refusé la session (${res.status}) : ${await res.text()}`);
    const s = (await res.json()) as { id: string; url: string };
    return { url: s.url, sessionId: s.id };
  },

  async parseWebhook(rawBody, headers) {
    const header = headers.get("stripe-signature") ?? "";
    const parts = header.split(",");
    const ts = parts.find((p) => p.startsWith("t="))?.slice(2) ?? "";
    const sigs = parts.filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
    if (!ts || Math.abs(Date.now() / 1000 - Number(ts)) > 300) throw new WebhookSignatureError("horodatage invalide");
    const expected = hmacHex(config.stripe.webhookSecret!, `${ts}.${rawBody}`);
    if (!sigs.some((s) => safeEqual(s, expected))) throw new WebhookSignatureError("signature invalide");

    const evt = JSON.parse(rawBody) as {
      id: string;
      type: string;
      data: { object: { id: string; client_reference_id?: string; payment_status?: string; amount_total?: number; currency?: string; payment_intent?: string } };
    };
    const s = evt.data.object;
    const paid =
      (evt.type === "checkout.session.completed" || evt.type === "checkout.session.async_payment_succeeded") &&
      s.payment_status === "paid";
    const failed = evt.type === "checkout.session.async_payment_failed" || evt.type === "checkout.session.expired";
    return {
      eventId: evt.id,
      kind: paid ? "paid" : failed ? "failed" : "ignored",
      type: evt.type,
      orderId: s.client_reference_id ?? null,
      sessionId: s.id,
      providerRef: s.payment_intent ?? s.id,
      amountMinor: s.amount_total ?? null,
      currency: s.currency ? s.currency.toUpperCase() : null,
      raw: evt,
    };
  },
};
