// Accès aux données (Supabase). Toutes ces fonctions s'exécutent côté serveur avec la clé service_role.
import "server-only";
import { config, isSupabaseConfigured } from "@/lib/config";
import { DEFAULT_MARKETS, type Market } from "@/lib/catalog";
import type { PromoCode } from "@/lib/pricing";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type OrderStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";

export type Order = {
  id: string;
  created_at: string;
  updated_at: string;
  status: OrderStatus;
  is_test: boolean;
  market: string;
  currency: string;
  base_amount_minor: number;
  discount_minor: number;
  amount_minor: number;
  promo_code: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  provider: string;
  provider_session_id: string | null;
  provider_ref: string | null;
  access_key_hash: string;
  download_token_hash: string | null;
  download_expires_at: string | null;
  download_count: number;
  paid_at: string | null;
  email_sent_at: string | null;
  email_error: string | null;
  capi_sent_at: string | null;
  utm: Record<string, string>;
  tracking: Record<string, string>;
};

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

// --- Marchés ----------------------------------------------------------------

export async function listMarkets(opts: { includeInactive?: boolean } = {}): Promise<Market[]> {
  if (!isSupabaseConfigured()) return DEFAULT_MARKETS.filter((m) => opts.includeInactive || m.active);
  let q = supabaseAdmin().from("markets").select("*").order("sort", { ascending: true });
  if (!opts.includeInactive) q = q.eq("active", true);
  return check(await q) as Market[];
}

export async function getMarket(code: string): Promise<Market | null> {
  const markets = await listMarkets();
  return markets.find((m) => m.code === code) ?? null;
}

// --- Codes promo --------------------------------------------------------------

export async function getPromo(code: string): Promise<PromoCode | null> {
  const res = await supabaseAdmin().from("promo_codes").select("*").eq("code", code.toUpperCase()).maybeSingle();
  return check(res) as PromoCode | null;
}

// --- Commandes ----------------------------------------------------------------

export async function insertOrder(row: Partial<Order>): Promise<Order> {
  const res = await supabaseAdmin().from("orders").insert(row).select("*").single();
  return check(res) as Order;
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const res = await supabaseAdmin().from("orders").select("*").eq("id", id).maybeSingle();
  return check(res) as Order | null;
}

export async function findOrderBySession(provider: string, sessionId: string): Promise<Order | null> {
  const res = await supabaseAdmin()
    .from("orders")
    .select("*")
    .eq("provider", provider)
    .eq("provider_session_id", sessionId)
    .maybeSingle();
  return check(res) as Order | null;
}

export async function findOrderByDownloadHash(hash: string): Promise<Order | null> {
  const res = await supabaseAdmin().from("orders").select("*").eq("download_token_hash", hash).maybeSingle();
  return check(res) as Order | null;
}

export async function updateOrder(id: string, patch: Partial<Order>): Promise<Order> {
  const res = await supabaseAdmin()
    .from("orders")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();
  return check(res) as Order;
}

/**
 * Passe une commande à « payée » de façon atomique : une seule requête UPDATE
 * conditionnée par le statut. Si deux webhooks arrivent en même temps, un seul
 * obtient la ligne en retour ; l'autre reçoit null et ne relivre pas.
 */
export async function transitionToPaid(id: string, providerRef: string | null): Promise<Order | null> {
  const now = new Date().toISOString();
  const res = await supabaseAdmin()
    .from("orders")
    .update({ status: "paid", paid_at: now, updated_at: now, provider_ref: providerRef })
    .eq("id", id)
    .in("status", ["pending", "failed", "cancelled"])
    .select("*");
  const rows = check(res) as Order[];
  return rows[0] ?? null;
}

export async function transitionToFailed(id: string): Promise<void> {
  check(
    await supabaseAdmin()
      .from("orders")
      .update({ status: "failed", updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("status", "pending"),
  );
}

/** Enregistre un événement de webhook. Renvoie false s'il a déjà été reçu (doublon). */
export async function recordPaymentEvent(e: {
  provider: string;
  event_id: string;
  order_id: string | null;
  type: string;
  payload: unknown;
}): Promise<boolean> {
  const res = await supabaseAdmin().from("payment_events").insert(e);
  if (res.error) {
    if ((res.error as { code?: string }).code === "23505") return false;
    throw new Error(res.error.message);
  }
  return true;
}

export async function incrementPromoUse(code: string): Promise<void> {
  check(await supabaseAdmin().rpc("increment_promo_use", { p_code: code }));
}

export async function consumeDownload(orderId: string): Promise<boolean> {
  const res = await supabaseAdmin().rpc("consume_download", { p_order_id: orderId, p_max: config.download.maxDownloads });
  return check(res) === true;
}

// --- Réglages -------------------------------------------------------------------

export async function getSetting<T>(key: string): Promise<T | null> {
  const res = await supabaseAdmin().from("settings").select("value").eq("key", key).maybeSingle();
  const row = check(res) as { value: T } | null;
  return row ? row.value : null;
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  check(await supabaseAdmin().from("settings").upsert({ key, value, updated_at: new Date().toISOString() }));
}

export type EbookFile = { path: string; name: string; size: number; uploaded_at: string };
export const EBOOK_SETTING = "ebook_file";
