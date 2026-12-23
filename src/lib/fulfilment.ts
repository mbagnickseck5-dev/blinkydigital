// Cœur du traitement d'un paiement confirmé : idempotent et sûr en cas de webhooks en double.
import "server-only";
import { config } from "@/lib/config";
import { sendMetaPurchase } from "@/lib/capi";
import { downloadEmail, sendEmail } from "@/lib/email";
import { getProvider } from "@/lib/payments";
import type { PaymentEvent } from "@/lib/payments/types";
import {
  findOrderBySession,
  getOrder,
  incrementPromoUse,
  recordPaymentEvent,
  transitionToFailed,
  transitionToPaid,
  updateOrder,
  type Order,
} from "@/lib/store";
import { newToken, sha256 } from "@/lib/tokens";

export type ProcessResult =
  | { status: "paid"; order: Order; firstTime: boolean }
  | { status: "failed" | "ignored" | "duplicate" | "unknown_order" | "mismatch"; order?: Order };

export async function processPaymentEvent(providerId: string, evt: PaymentEvent): Promise<ProcessResult> {
  let order: Order | null = evt.orderId ? await getOrder(evt.orderId) : null;
  if (!order && evt.sessionId) order = await findOrderBySession(providerId, evt.sessionId);

  const fresh = await recordPaymentEvent({
    provider: providerId,
    event_id: evt.eventId,
    order_id: order?.id ?? null,
    type: evt.type,
    payload: evt.raw,
  });

  if (!order) return { status: "unknown_order" };
  if (order.provider !== providerId) return { status: "mismatch", order };

  if (evt.kind === "ignored") return { status: "ignored", order };

  if (evt.kind === "failed") {
    if (fresh) await transitionToFailed(order.id);
    return { status: "failed", order };
  }

  // Prix fixé chez le prestataire (ex. Chariow) : on enregistre le montant réellement payé, lu sur son API.
  if (getProvider(providerId)?.pricedByProvider && evt.amountMinor !== null && evt.currency !== null && order.status !== "paid") {
    if (evt.amountMinor !== order.amount_minor || evt.currency.toUpperCase() !== order.currency) {
      order = await updateOrder(order.id, { amount_minor: evt.amountMinor, currency: evt.currency.toUpperCase() });
    }
  }

  // Le montant et la devise payés doivent correspondre à la commande.
  if (
    (evt.amountMinor !== null && evt.amountMinor !== order.amount_minor) ||
    (evt.currency !== null && evt.currency.toUpperCase() !== order.currency)
  ) {
    console.error("Paiement incohérent", { order: order.id, attendu: [order.amount_minor, order.currency], recu: [evt.amountMinor, evt.currency] });
    return { status: "mismatch", order };
  }

  const paid = await transitionToPaid(order.id, evt.providerRef);
  if (paid) {
    // Première confirmation : livraison + compteurs + conversions serveur.
    if (paid.promo_code) await incrementPromoUse(paid.promo_code).catch((e) => console.error(e));
    const delivered = await deliverDownloadLink(paid);
    if (!paid.is_test) {
      const ok = await sendMetaPurchase(delivered).catch(() => false);
      if (ok) await updateOrder(paid.id, { capi_sent_at: new Date().toISOString() });
    }
    return { status: "paid", order: delivered, firstTime: true };
  }

  // Doublon : la commande est déjà payée. On relivre seulement si l'email n'était pas parti.
  const current = (await getOrder(order.id))!;
  if (current.status === "paid" && !current.email_sent_at) {
    return { status: "paid", order: await deliverDownloadLink(current), firstTime: false };
  }
  return { status: "duplicate", order: current };
}

/** Génère un nouveau lien de téléchargement (l'ancien devient invalide) et l'envoie par email. */
export async function deliverDownloadLink(order: Order): Promise<Order> {
  const token = newToken();
  const expires = new Date(Date.now() + config.download.validDays * 86400_000).toISOString();
  let updated = await updateOrder(order.id, {
    download_token_hash: sha256(token),
    download_expires_at: expires,
    download_count: 0,
  });
  const link = `${config.siteUrl}/api/telecharger?t=${token}`;
  try {
    await sendEmail(order.customer_email, downloadEmail(order.customer_name, link, config.download.validDays, config.download.maxDownloads));
    updated = await updateOrder(order.id, { email_sent_at: new Date().toISOString(), email_error: null });
  } catch (e) {
    updated = await updateOrder(order.id, { email_error: (e as Error).message.slice(0, 500) });
    console.error("Envoi email", order.id, e);
  }
  return updated;
}
