"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { config } from "@/lib/config";
import { deliverDownloadLink } from "@/lib/fulfilment";
import { toMinor } from "@/lib/money";
import { EBOOK_SETTING, getOrder, setSetting } from "@/lib/store";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseSession } from "@/lib/supabase/server";

function back(path: string, msg: string, kind: "ok" | "err" = "ok"): never {
  redirect(`${path}?${kind}=${encodeURIComponent(msg)}`);
}

export async function signOut() {
  const s = await supabaseSession();
  await s.auth.signOut();
  redirect("/admin/connexion");
}

// --- Prix / marchés -------------------------------------------------------------

export async function saveMarket(form: FormData) {
  await requireAdmin();
  const code = String(form.get("code") ?? "").trim().toUpperCase();
  const currency = String(form.get("currency") ?? "").trim().toUpperCase();
  const amount = Number(String(form.get("amount") ?? "").replace(",", "."));
  const compareRaw = String(form.get("compare_at") ?? "").replace(",", ".").trim();
  const compare = compareRaw ? Number(compareRaw) : null;
  if (!/^[A-Z]{2,8}$/.test(code) || !/^[A-Z]{3}$/.test(currency)) back("/admin/prix", "Code marché ou devise invalide.", "err");
  if (!(amount > 0)) back("/admin/prix", "Le prix doit être supérieur à 0.", "err");
  if (compare !== null && !(compare > amount)) back("/admin/prix", "Le prix barré doit être supérieur au prix.", "err");

  const row = {
    code,
    label: String(form.get("label") ?? code).trim().slice(0, 40) || code,
    flag: String(form.get("flag") ?? "").trim().slice(0, 8),
    currency,
    amount_minor: toMinor(amount, currency),
    compare_at_minor: compare ? toMinor(compare, currency) : null,
    provider: String(form.get("provider") ?? "default"),
    active: form.get("active") === "on",
    sort: Number(form.get("sort") ?? 0) || 0,
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabaseAdmin().from("markets").upsert(row);
  if (error) back("/admin/prix", error.message, "err");
  revalidatePath("/");
  back("/admin/prix", `Marché ${code} enregistré. La page de vente est à jour.`);
}

// --- Codes promo ------------------------------------------------------------------

export async function createPromo(form: FormData) {
  await requireAdmin();
  const code = String(form.get("code") ?? "").trim().toUpperCase();
  const kind = form.get("kind") === "fixed" ? "fixed" : "percent";
  const currency = kind === "fixed" ? String(form.get("currency") ?? "").toUpperCase() : null;
  const rawValue = Number(String(form.get("value") ?? "").replace(",", "."));
  const value = kind === "fixed" ? toMinor(rawValue, currency ?? "XOF") : Math.round(rawValue);
  const markets = form.getAll("markets").map(String).filter(Boolean);
  const maxUses = Number(form.get("max_uses") ?? "") || null;
  const expires = String(form.get("expires_at") ?? "");
  if (!/^[A-Z0-9_-]{3,32}$/.test(code)) back("/admin/promos", "Code : 3 à 32 caractères (lettres, chiffres, - ou _).", "err");
  if (!(value > 0) || (kind === "percent" && value > 90)) back("/admin/promos", "Valeur invalide (pourcentage entre 1 et 90).", "err");

  const { error } = await supabaseAdmin()
    .from("promo_codes")
    .insert({
      code,
      kind,
      value,
      currency,
      markets: markets.length ? markets : null,
      max_uses: maxUses,
      expires_at: expires ? new Date(expires).toISOString() : null,
    });
  if (error) back("/admin/promos", error.code === "23505" ? "Ce code existe déjà." : error.message, "err");
  back("/admin/promos", `Code ${code} créé.`);
}

export async function togglePromo(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const active = form.get("active") === "true";
  await supabaseAdmin().from("promo_codes").update({ active: !active }).eq("id", id);
  back("/admin/promos", active ? "Code désactivé." : "Code réactivé.");
}

export async function deletePromo(form: FormData) {
  await requireAdmin();
  await supabaseAdmin().from("promo_codes").delete().eq("id", String(form.get("id")));
  back("/admin/promos", "Code supprimé.");
}

// --- Commandes --------------------------------------------------------------------

export async function resendLink(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const order = await getOrder(id);
  if (!order || order.status !== "paid") back("/admin/commandes", "Seule une commande payée peut recevoir un lien.", "err");
  const updated = await deliverDownloadLink(order!);
  if (updated.email_error) back("/admin/commandes", `Lien régénéré, mais l'email a échoué : ${updated.email_error}`, "err");
  back("/admin/commandes", `Nouveau lien envoyé à ${order!.customer_email}.`);
}

// --- Ebook (PDF) --------------------------------------------------------------------

/** Prépare un envoi direct navigateur → stockage privé (évite la limite de taille des requêtes serveur). */
export async function prepareEbookUpload(fileName: string): Promise<{ path: string; token: string } | { error: string }> {
  await requireAdmin();
  if (!/\.pdf$/i.test(fileName)) return { error: "Le fichier doit être un PDF." };
  const path = `digital-cash-2027/${Date.now()}.pdf`;
  const { data, error } = await supabaseAdmin().storage.from(config.supabase.bucket).createSignedUploadUrl(path);
  if (error || !data) return { error: error?.message ?? "Envoi impossible." };
  return { path, token: data.token };
}

export async function confirmEbookUpload(path: string, name: string): Promise<{ ok: true } | { error: string }> {
  await requireAdmin();
  const dir = path.split("/").slice(0, -1).join("/");
  const file = path.split("/").pop();
  const { data, error } = await supabaseAdmin().storage.from(config.supabase.bucket).list(dir, { search: file });
  const found = data?.find((f) => f.name === file);
  if (error || !found) return { error: "Le fichier n'a pas été trouvé dans le stockage." };
  await setSetting(EBOOK_SETTING, {
    path,
    name: name.slice(0, 120),
    size: (found.metadata as { size?: number } | null)?.size ?? 0,
    uploaded_at: new Date().toISOString(),
  });
  revalidatePath("/admin/ebook");
  return { ok: true };
}
