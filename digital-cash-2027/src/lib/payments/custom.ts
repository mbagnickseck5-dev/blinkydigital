// GABARIT pour brancher un autre prestataire (SasPay, PayDunya, CinetPay, PayTech…).
// Les deux fonctions à compléter sont signalées par « À ADAPTER ». Voir docs/PAIEMENT.md.
import { config } from "@/lib/config";
import { toMajor, toMinor } from "@/lib/money";
import { hmacHex, safeEqual } from "@/lib/tokens";
import { WebhookSignatureError, type PaymentProvider } from "./types";

export const customProvider: PaymentProvider = {
  id: "custom",
  label: "Prestataire personnalisé",
  currencies: null,
  isConfigured: () => Boolean(config.custom.apiKey && config.custom.apiUrl && config.custom.webhookSecret),

  async createCheckout({ order, successUrl, cancelUrl, productName }) {
    // À ADAPTER : endpoint, en-têtes et noms des champs selon la doc du prestataire.
    const res = await fetch(`${config.custom.apiUrl}/checkout/sessions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.custom.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: toMajor(order.amount_minor, order.currency),
        currency: order.currency,
        description: productName,
        customer: { name: order.customer_name, email: order.customer_email },
        reference: order.id, // indispensable : le webhook doit renvoyer cette référence
        success_url: successUrl,
        cancel_url: cancelUrl,
      }),
    });
    if (!res.ok) throw new Error(`Le prestataire a refusé la session (${res.status}) : ${await res.text()}`);
    const s = (await res.json()) as { id: string; url: string };
    return { url: s.url, sessionId: s.id };
  },

  async parseWebhook(rawBody, headers) {
    // À ADAPTER : nom de l'en-tête de signature et façon de calculer la signature.
    const signature = headers.get("x-signature") ?? "";
    const expected = hmacHex(config.custom.webhookSecret!, rawBody);
    if (!signature || !safeEqual(signature, expected)) throw new WebhookSignatureError("signature invalide");

    // À ADAPTER : structure de l'événement envoyé par le prestataire.
    const evt = JSON.parse(rawBody) as {
      id: string;
      type: string;
      data: { id: string; status: string; reference: string; amount: number; currency: string; transaction_id?: string };
    };
    const d = evt.data;
    return {
      eventId: evt.id,
      kind: d.status === "succeeded" || d.status === "paid" ? "paid" : d.status === "failed" ? "failed" : "ignored",
      type: evt.type,
      orderId: d.reference,
      sessionId: d.id,
      providerRef: d.transaction_id ?? d.id,
      amountMinor: toMinor(d.amount, d.currency),
      currency: d.currency,
      raw: evt,
    };
  },
};
