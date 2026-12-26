"use client";

import { useEffect, useState } from "react";

/** Compte à rebours jusqu'à une date fixe (la même pour tous les visiteurs). Disparaît une fois la date passée. */
export function Countdown({ end, className = "", compact = false }: { end: string; className?: string; compact?: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'heure n'est connue que dans le navigateur
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = now === null ? null : new Date(end).getTime() - now;
  if (left !== null && left <= 0) return null;
  const s = left === null ? null : Math.floor(left / 1000);
  const parts: [string, string][] = [
    [s === null ? "--" : String(Math.floor(s / 86400)), compact ? "j" : "jours"],
    [s === null ? "--" : String(Math.floor((s % 86400) / 3600)).padStart(2, "0"), compact ? "h" : "heures"],
    [s === null ? "--" : String(Math.floor((s % 3600) / 60)).padStart(2, "0"), compact ? "min" : "min"],
    [s === null ? "--" : String(s % 60).padStart(2, "0"), compact ? "s" : "sec"],
  ];
  if (compact) {
    return (
      <span className={`font-bold tabular-nums ${className}`} aria-label="Temps restant">
        {parts.map(([v, u]) => `${v}${u}`).join(" ")}
      </span>
    );
  }
  return (
    <div className={`flex gap-2 ${className}`} aria-label="Temps restant">
      {parts.map(([v, u]) => (
        <div key={u} className="min-w-[64px] rounded-2xl bg-white/10 px-2 py-2.5 text-center ring-1 ring-white/15">
          <span className="block text-2xl font-extrabold tabular-nums leading-none sm:text-3xl">{v}</span>
          <span className="mt-1 block text-[11px] font-semibold uppercase tracking-wider text-white/60">{u}</span>
        </div>
      ))}
    </div>
  );
}
