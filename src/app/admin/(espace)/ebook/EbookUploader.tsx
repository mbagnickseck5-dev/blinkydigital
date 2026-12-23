"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { btnCls } from "@/components/admin/ui";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { confirmEbookUpload, prepareEbookUpload } from "../../actions";

const BUCKET = process.env.NEXT_PUBLIC_SUPABASE_EBOOK_BUCKET ?? "ebooks";

export function EbookUploader() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function upload() {
    if (!file) return;
    setBusy(true);
    setMsg(null);
    try {
      if (file.type !== "application/pdf") throw new Error("Le fichier doit être un PDF.");
      if (file.size > 50 * 1024 * 1024) throw new Error("50 Mo maximum.");
      const prep = await prepareEbookUpload(file.name);
      if ("error" in prep) throw new Error(prep.error);
      const { error } = await supabaseBrowser().storage.from(BUCKET).uploadToSignedUrl(prep.path, prep.token, file, { contentType: "application/pdf" });
      if (error) throw new Error(error.message);
      const done = await confirmEbookUpload(prep.path, file.name);
      if ("error" in done) throw new Error(done.error);
      setMsg({ ok: true, text: "PDF remplacé. Les prochains téléchargements livreront ce fichier." });
      setFile(null);
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-3">
      <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full text-sm" />
      <button disabled={!file || busy} onClick={upload} className={`${btnCls} disabled:opacity-50`}>
        {busy ? "Envoi en cours…" : "Envoyer le PDF"}
      </button>
      {msg && <p className={`text-sm ${msg.ok ? "text-mint" : "text-red-300"}`}>{msg.text}</p>}
    </div>
  );
}
