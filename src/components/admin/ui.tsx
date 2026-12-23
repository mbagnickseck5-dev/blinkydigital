export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      {children}
    </div>
  );
}

export function Flash({ ok, err }: { ok?: string; err?: string }) {
  if (!ok && !err) return null;
  return (
    <p role="status" className={`mb-6 rounded-xl px-4 py-3 text-sm ${ok ? "bg-mint/15 text-mint" : "bg-red-500/15 text-red-200"}`}>
      {ok ?? err}
    </p>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-white/10 bg-navy-900 p-5 ${className}`}>{children}</div>;
}

const STATUS: Record<string, [string, string]> = {
  paid: ["Payée", "bg-mint/15 text-mint"],
  pending: ["En attente", "bg-amber-300/15 text-amber-200"],
  failed: ["Échouée", "bg-red-500/15 text-red-200"],
  cancelled: ["Annulée", "bg-white/10 text-white/60"],
  refunded: ["Remboursée", "bg-white/10 text-white/60"],
};

export function StatusBadge({ status, test }: { status: string; test?: boolean }) {
  const [label, cls] = STATUS[status] ?? [status, "bg-white/10"];
  return (
    <span className="inline-flex items-center gap-1">
      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>
      {test && <span className="rounded-full bg-amber-300 px-1.5 py-0.5 text-[10px] font-bold text-navy">TEST</span>}
    </span>
  );
}

export const inputCls = "w-full rounded-lg border border-white/15 bg-navy-950 px-3 py-2 text-sm outline-none focus:border-violet";
export const btnCls = "rounded-lg bg-violet px-4 py-2 text-sm font-semibold text-white hover:bg-violet-400";
