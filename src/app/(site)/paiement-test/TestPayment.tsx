"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

/** Page de paiement FACTICE du mode test. Aucune transaction réelle n'est effectuée. */
export function TestPayment() {
  const sp = useSearchParams();
  const router = useRouter();
  const id = sp.get("commande") ?? "";
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function key(): string | null {
    try {
      const last = JSON.parse(sessionStorage.getItem("dc_last_order") ?? "null");
      return last?.id === id ? last.key : null;
    } catch {
      return null;
    }
  }

  async function simulate(outcome: "paid" | "failed") {
    setBusy(true);
    setErr(null);
    const k = key();
    const res = await fetch("/api/paiement-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commande: id, cle: k, outcome }),
    });
    if (!res.ok) {
      setErr((await res.json()).error ?? "Erreur");
      setBusy(false);
      return;
    }
    router.push(`/merci?commande=${id}&cle=${encodeURIComponent(k ?? "")}`);
  }

  return (
    <div className="rounded-3xl border-2 border-dashed border-amber-300/60 bg-amber-300/5 p-8 text-center">
      <p className="inline-block rounded-full bg-amber-300 px-3 py-1 text-xs font-bold tracking-widest text-navy">MODE TEST</p>
      <h1 className="mt-5 text-2xl font-bold">Simulateur de paiement</h1>
      <p className="mt-3 text-white/75">
        Aucun prestataire de paiement n&apos;est encore branché. Cette page remplace la page de paiement pour tester le parcours :
        <strong className="text-white"> aucun argent n&apos;est débité</strong>, la commande est marquée « test » et n&apos;entre pas dans
        le chiffre d&apos;affaires ni dans les conversions publicitaires.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <button disabled={busy} onClick={() => simulate("paid")} className="rounded-2xl bg-mint px-5 py-4 font-bold text-navy disabled:opacity-60">
          Simuler un paiement réussi
        </button>
        <button disabled={busy} onClick={() => simulate("failed")} className="rounded-2xl border border-white/20 px-5 py-4 font-bold disabled:opacity-60">
          Simuler un échec
        </button>
      </div>
      {err && <p className="mt-4 text-sm text-red-300">{err}</p>}
    </div>
  );
}
