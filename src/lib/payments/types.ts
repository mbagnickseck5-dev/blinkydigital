import type { Order } from "@/lib/store";

export type CheckoutInput = {
  order: Order;
  /** Page de retour après paiement (la confirmation réelle vient du webhook, pas de cette URL). */
  successUrl: string;
  cancelUrl: string;
  productName: string;
};

export type CheckoutResult = {
  /** URL de la page de paiement hébergée par le prestataire. */
  url: string;
  /** Identifiant de session chez le prestataire (stocké pour relier le webhook). */
  sessionId: string | null;
};

export type PaymentEvent = {
  /** Identifiant unique de l'événement chez le prestataire (anti-doublon). */
  eventId: string;
  kind: "paid" | "failed" | "ignored";
  type: string;
  orderId: string | null;
  sessionId: string | null;
  providerRef: string | null;
  amountMinor: number | null;
  currency: string | null;
  raw: unknown;
};

export class WebhookSignatureError extends Error {}

export interface PaymentProvider {
  id: string;
  label: string;
  /** Les clés nécessaires sont-elles présentes ? */
  isConfigured(): boolean;
  /** Devises acceptées (null = toutes). */
  currencies: string[] | null;
  createCheckout(input: CheckoutInput): Promise<CheckoutResult>;
  /** Vérifie la signature et traduit le corps brut en événement. Lève WebhookSignatureError si invalide. */
  parseWebhook(rawBody: string, headers: Headers): Promise<PaymentEvent>;
  /** Facultatif : interroge l'API du prestataire pour connaître l'état réel d'une commande. */
  checkStatus?(order: Order): Promise<PaymentEvent | null>;
}
