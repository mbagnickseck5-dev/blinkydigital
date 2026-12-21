import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type OrderFilters = { statut?: string; q?: string; test?: string; page?: string };

export function ordersQuery(f: OrderFilters) {
  let q = supabaseAdmin().from("orders").select("*", { count: "exact" }).order("created_at", { ascending: false });
  if (f.statut && ["pending", "paid", "failed", "cancelled", "refunded"].includes(f.statut)) q = q.eq("status", f.statut);
  if (f.test === "1") q = q.eq("is_test", true);
  if (f.test === "0") q = q.eq("is_test", false);
  if (f.q) {
    const s = f.q.replace(/[%,()]/g, "").slice(0, 80);
    if (s) q = q.or(`customer_email.ilike.%${s}%,customer_name.ilike.%${s}%,id.eq.${/^[0-9a-f-]{36}$/i.test(s) ? s : "00000000-0000-0000-0000-000000000000"}`);
  }
  return q;
}
