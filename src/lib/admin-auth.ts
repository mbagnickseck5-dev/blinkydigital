import "server-only";
import { redirect } from "next/navigation";
import { config, isSupabaseConfigured } from "@/lib/config";
import { supabaseSession } from "@/lib/supabase/server";

/** Renvoie l'email de l'admin connecté, ou null. La liste blanche vient de ADMIN_EMAILS. */
export async function getAdminEmail(): Promise<string | null> {
  if (!isSupabaseConfigured() || !config.supabase.anonKey) return null;
  const supabase = await supabaseSession();
  const { data } = await supabase.auth.getUser(); // vérifie le jeton auprès de Supabase
  const email = data.user?.email?.toLowerCase();
  if (!email || !config.adminEmails.includes(email)) return null;
  return email;
}

export async function requireAdmin(): Promise<string> {
  const email = await getAdminEmail();
  if (!email) redirect("/admin/connexion");
  return email;
}
