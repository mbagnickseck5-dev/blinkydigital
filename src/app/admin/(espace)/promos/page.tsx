import { Card, Flash, PageTitle, btnCls, inputCls } from "@/components/admin/ui";
import { formatPrice } from "@/lib/money";
import type { PromoCode } from "@/lib/pricing";
import { listMarkets } from "@/lib/store";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createPromo, deletePromo, togglePromo } from "../../actions";

export default async function PromosPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const [{ data }, markets] = await Promise.all([
    supabaseAdmin().from("promo_codes").select("*").order("created_at", { ascending: false }),
    listMarkets({ includeInactive: true }),
  ]);
  const promos = (data ?? []) as PromoCode[];
  const currencies = [...new Set(markets.map((m) => m.currency))];

  return (
    <>
      <PageTitle title="Codes promo" />
      <Flash ok={sp.ok} err={sp.err} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-navy-900 text-xs uppercase tracking-wider text-white/50">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Remise</th>
                <th className="px-4 py-3">Marchés</th>
                <th className="px-4 py-3">Utilisations</th>
                <th className="px-4 py-3">Expire</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {promos.map((p) => (
                <tr key={p.id} className={p.active ? "" : "opacity-50"}>
                  <td className="px-4 py-3 font-mono font-semibold">{p.code}</td>
                  <td className="px-4 py-3">{p.kind === "percent" ? `−${p.value} %` : `−${formatPrice(p.value, p.currency!)}`}</td>
                  <td className="px-4 py-3">{p.markets?.join(", ") || "Tous"}</td>
                  <td className="px-4 py-3">
                    {p.uses}
                    {p.max_uses ? ` / ${p.max_uses}` : ""}
                  </td>
                  <td className="px-4 py-3">{p.expires_at ? new Date(p.expires_at).toLocaleDateString("fr-FR") : "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <form action={togglePromo}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="active" value={String(p.active)} />
                        <button className="rounded-lg border border-white/15 px-2.5 py-1 text-xs">{p.active ? "Désactiver" : "Activer"}</button>
                      </form>
                      <form action={deletePromo}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="rounded-lg border border-red-400/30 px-2.5 py-1 text-xs text-red-300">Supprimer</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {promos.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-white/50">Aucun code promo.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Card>
          <h2 className="mb-4 font-bold">Nouveau code</h2>
          <form action={createPromo} className="space-y-3 text-sm">
            <input name="code" placeholder="LANCEMENT" required className={`${inputCls} uppercase`} />
            <div className="grid grid-cols-2 gap-2">
              <select name="kind" className={inputCls} defaultValue="percent">
                <option value="percent">Pourcentage</option>
                <option value="fixed">Montant fixe</option>
              </select>
              <input name="value" placeholder="Valeur (ex. 20)" required inputMode="decimal" className={inputCls} />
            </div>
            <label className="block">
              <span className="mb-1 block text-xs text-white/60">Devise (montant fixe uniquement)</span>
              <select name="currency" className={inputCls}>
                {currencies.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <fieldset>
              <legend className="mb-1 text-xs text-white/60">Marchés (aucun coché = tous)</legend>
              <div className="flex flex-wrap gap-3">
                {markets.map((m) => (
                  <label key={m.code} className="flex items-center gap-1.5">
                    <input type="checkbox" name="markets" value={m.code} /> {m.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid grid-cols-2 gap-2">
              <input name="max_uses" type="number" min={1} placeholder="Limite d'utilisations" className={inputCls} />
              <input name="expires_at" type="datetime-local" className={inputCls} />
            </div>
            <button className={`${btnCls} w-full`}>Créer le code</button>
          </form>
        </Card>
      </div>
    </>
  );
}
