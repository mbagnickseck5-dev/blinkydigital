import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { saleToEvent, splitName, verifyPulseSignature } from "@/lib/payments/chariow";

describe("Chariow", () => {
  it("vérifie la signature du Pulse (HMAC-SHA256 du corps brut)", () => {
    const body = '{"event":"successful.sale","sale":{"id":"sal_1"}}';
    const sig = "sha256=" + createHmac("sha256", "whsec_x").update(body).digest("hex");
    expect(verifyPulseSignature(body, sig, "whsec_x")).toBe(true);
    expect(verifyPulseSignature(body + " ", sig, "whsec_x")).toBe(false);
    expect(verifyPulseSignature(body, sig, "whsec_autre")).toBe(false);
    expect(verifyPulseSignature(body, null, "whsec_x")).toBe(false);
  });
  it("découpe le nom en prénom / nom", () => {
    expect(splitName("Awa Diop Ndiaye")).toEqual({ first_name: "Awa", last_name: "Diop Ndiaye" });
    expect(splitName("Awa")).toEqual({ first_name: "Awa", last_name: "Awa" });
  });
  it("traduit la vente lue sur l'API (source de vérité)", () => {
    const paid = saleToEvent(
      { id: "sal_1", status: "completed", amount: { value: 5000, currency: "XOF" }, payment: { transaction_id: "txn_9" } },
      "webhook",
      "ord-1",
    );
    expect(paid).toMatchObject({ kind: "paid", orderId: "ord-1", sessionId: "sal_1", amountMinor: 5000, currency: "XOF", providerRef: "txn_9" });
    expect(saleToEvent({ id: "sal_1", status: "settled", amount: { value: 9.9, currency: "EUR" } }, "verify", null)).toMatchObject({
      kind: "paid",
      amountMinor: 990,
    });
    expect(saleToEvent({ id: "sal_1", status: "awaiting_payment" }, "verify", null).kind).toBe("ignored");
    expect(saleToEvent({ id: "sal_1", status: "abandoned" }, "verify", null).kind).toBe("failed");
    expect(saleToEvent({ id: "sal_1", status: "completed", custom_metadata: { order_id: "ord-2" } }, "verify", "ord-1").orderId).toBe("ord-2");
  });
});
