import { NextResponse, type NextRequest } from "next/server";
import { config, isSupabaseConfigured } from "@/lib/config";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { consumeDownload, EBOOK_SETTING, findOrderByDownloadHash, getOrder, getSetting, type EbookFile, type Order } from "@/lib/store";
import { safeEqual, sha256 } from "@/lib/tokens";

/**
 * Téléchargement sécurisé : ?t=<jeton reçu par email> ou ?commande=<id>&cle=<clé de la page merci>.
 * Le PDF reste dans un bucket privé ; on redirige vers une URL signée valable 2 minutes.
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const oops = (raison: string) => NextResponse.redirect(new URL(`/telechargement?erreur=${raison}`, config.siteUrl), 303);
  if (!isSupabaseConfigured()) return oops("indisponible");

  let order: Order | null = null;
  const token = sp.get("t");
  if (token) {
    order = await findOrderByDownloadHash(sha256(token));
    if (order && order.download_expires_at && new Date(order.download_expires_at) < new Date()) return oops("expire");
  } else {
    const id = sp.get("commande") ?? "";
    const key = sp.get("cle") ?? "";
    const o = await getOrder(id);
    if (o && key && safeEqual(o.access_key_hash, sha256(key))) order = o;
  }
  if (!order || order.status !== "paid") return oops("invalide");

  const file = await getSetting<EbookFile>(EBOOK_SETTING);
  if (!file) return oops("indisponible");

  if (!(await consumeDownload(order.id))) return oops("limite");

  const { data, error } = await supabaseAdmin()
    .storage.from(config.supabase.bucket)
    .createSignedUrl(file.path, config.download.signedUrlSeconds, { download: "DIGITAL-CASH-2027-Blinky-Academy.pdf" });
  if (error || !data) {
    console.error("URL signée", error);
    return oops("indisponible");
  }
  return NextResponse.redirect(data.signedUrl, 303);
}
