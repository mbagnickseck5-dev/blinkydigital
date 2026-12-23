"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email, password });
    if (error) {
      setError("Identifiants incorrects.");
      setBusy(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  const input = "mt-1.5 w-full rounded-xl border border-white/15 bg-navy-950 px-4 py-3 outline-none focus:border-violet";
  return (
    <form onSubmit={submit} className="mt-6">
      <label className="text-sm font-semibold" htmlFor="email">Email</label>
      <input id="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      <label className="mt-4 block text-sm font-semibold" htmlFor="password">Mot de passe</label>
      <input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
      {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      <button disabled={busy} className="mt-6 w-full rounded-xl bg-violet py-3 font-bold disabled:opacity-60">
        {busy ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
