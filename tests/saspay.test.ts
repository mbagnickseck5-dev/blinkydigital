import { describe, expect, it } from "vitest";
import { findSessionId, sessionToEvent } from "@/lib/payments/saspay";

describe("SasPay", () => {
  it("retrouve l'identifiant de session quelle que soit la forme du webhook", () => {
    expect(findSessionId({ event: "transaction.success", data: { checkout_session: "cs_1" } })).toBe("cs_1");
    expect(findSessionId({ data: { checkout_session: { id: "cs_2" } } })).toBe("cs_2");
    expect(findSessionId({ data: { checkout_session_id: "cs_3" } })).toBe("cs_3");
    expect(findSessionId({ event: "webhook.test", data: {} })).toBeNull();
  });
  it("traduit la session lue sur l'API (source de vérité)", () => {
    const e = sessionToEvent(
      { id: "cs_1", checkout_url: "", status: "PAID", amount: "5000.00", currency: "XOF", metadata: { order_id: "ord-1" }, transaction: "tx_9" },
      "webhook",
    );
    expect(e).toMatchObject({ kind: "paid", orderId: "ord-1", amountMinor: 5000, currency: "XOF", providerRef: "tx_9" });
    expect(sessionToEvent({ id: "cs_1", checkout_url: "", status: "PENDING", amount: "9.90", currency: "EUR" }, "verify")).toMatchObject({
      kind: "ignored",
      amountMinor: 990,
    });
    expect(sessionToEvent({ id: "cs_1", checkout_url: "", status: "EXPIRED", amount: "99.00", currency: "MAD" }, "verify").kind).toBe("failed");
  });
});
