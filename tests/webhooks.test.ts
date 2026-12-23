import { createHmac } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";

beforeAll(() => {
  process.env.WAVE_API_KEY = "k";
  process.env.WAVE_WEBHOOK_SECRET = "wave_secret";
  process.env.STRIPE_SECRET_KEY = "sk";
  process.env.STRIPE_WEBHOOK_SECRET = "whsec";
  process.env.TEST_PAYMENT_SECRET = "test_secret";
});

const now = () => Math.floor(Date.now() / 1000);
const hmac = (s: string, p: string) => createHmac("sha256", s).update(p).digest("hex");

describe("Wave", () => {
  const body = JSON.stringify({
    id: "EV_1",
    type: "checkout.session.completed",
    data: { id: "cos-1", amount: "5000", currency: "XOF", payment_status: "succeeded", client_reference: "ord-1", transaction_id: "T_1" },
  });
  it("accepte une signature valide", async () => {
    const { waveProvider } = await import("@/lib/payments/wave");
    const t = now();
    const evt = await waveProvider.parseWebhook(body, new Headers({ "wave-signature": `t=${t},v1=${hmac("wave_secret", t + body)}` }));
    expect(evt).toMatchObject({ kind: "paid", orderId: "ord-1", amountMinor: 5000, currency: "XOF", eventId: "EV_1" });
  });
  it("rejette une signature falsifiée ou trop ancienne", async () => {
    const { waveProvider } = await import("@/lib/payments/wave");
    const t = now();
    await expect(waveProvider.parseWebhook(body, new Headers({ "wave-signature": `t=${t},v1=${hmac("autre", t + body)}` }))).rejects.toThrow();
    const old = t - 3600;
    await expect(waveProvider.parseWebhook(body, new Headers({ "wave-signature": `t=${old},v1=${hmac("wave_secret", old + body)}` }))).rejects.toThrow();
  });
});

describe("Stripe", () => {
  it("vérifie la signature et lit le montant", async () => {
    const { stripeProvider } = await import("@/lib/payments/stripe");
    const body = JSON.stringify({
      id: "evt_1",
      type: "checkout.session.completed",
      data: { object: { id: "cs_1", client_reference_id: "ord-2", payment_status: "paid", amount_total: 990, currency: "eur", payment_intent: "pi_1" } },
    });
    const t = now();
    const evt = await stripeProvider.parseWebhook(body, new Headers({ "stripe-signature": `t=${t},v1=${hmac("whsec", `${t}.${body}`)}` }));
    expect(evt).toMatchObject({ kind: "paid", orderId: "ord-2", amountMinor: 990, currency: "EUR" });
    await expect(stripeProvider.parseWebhook(body + " ", new Headers({ "stripe-signature": `t=${t},v1=${hmac("whsec", `${t}.${body}`)}` }))).rejects.toThrow();
  });
});

describe("Mode test", () => {
  it("signe et vérifie ses propres événements", async () => {
    const { signTestEvent, testProvider } = await import("@/lib/payments/test");
    const raw = JSON.stringify({ id: "evt_t", outcome: "paid", order_id: "ord-3" });
    const evt = await testProvider.parseWebhook(raw, new Headers({ "x-test-signature": signTestEvent(raw, now()) }));
    expect(evt.kind).toBe("paid");
    await expect(testProvider.parseWebhook(raw, new Headers({ "x-test-signature": "t=1,v1=00" }))).rejects.toThrow();
  });
});
