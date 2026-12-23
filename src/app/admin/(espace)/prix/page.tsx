import { Card, Flash, PageTitle, btnCls, inputCls } from "@/components/admin/ui";
import type { Market } from "@/lib/catalog";
import { formatPrice, toMajor } from "@/lib/money";
import { PROVIDERS } from "@/lib/payments";
import { listMarkets } from "@/lib/store";
import { saveMarket } from "../../actions";

export default async function PricesPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const markets = await listMarkets({ includeInactive: true });
  return (
    <>
      <PageTitle title="Prix par marché" />
      <Flash ok={sp.ok} err={sp.err} />
      <p className="mb-6 max-w-2xl text-sm text-white/60">
        Les prix sont saisis en unités normales (5000 pour 5 000 FCFA, 9.90 pour 9,90 €). La page de vente se met à jour dès
        l&apos;enregistrement. Le « prix barré » est facultatif : ne l&apos;utilisez que s&apos;il correspond à un prix réellement pratiqué.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {markets.map((m) => (
          <MarketForm key={m.code} m={m} />
        ))}
        <MarketForm />
      </div>
    </>
  );
}

function MarketForm({ m }: { m?: Market }) {
  return (
    <Card>
      <form action={saveMarket} className="grid grid-cols-2 gap-3 text-sm">
        <div className="col-span-2 flex items-center justify-between">
          <h2 className="font-bold">{m ? `${m.flag} ${m.label} — ${formatPrice(m.amount_minor, m.currency)}` : "Ajouter un marché"}</h2>
          {m && (
            <label className="flex items-center gap-2 text-white/70">
              <input type="checkbox" name="active" defaultChecked={m.active} /> Actif
            </label>
          )}
        </div>
        {!m && <input type="hidden" name="active" value="on" />}
        <Field label="Code (ex. CI)">
          <input name="code" defaultValue={m?.code} readOnly={!!m} required className={inputCls} />
        </Field>
        <Field label="Nom affiché">
          <input name="label" defaultValue={m?.label} required className={inputCls} />
        </Field>
        <Field label="Drapeau (emoji)">
          <input name="flag" defaultValue={m?.flag} className={inputCls} />
        </Field>
        <Field label="Devise (ISO)">
          <input name="currency" defaultValue={m?.currency} required maxLength={3} className={inputCls} />
        </Field>
        <Field label="Prix">
          <input name="amount" defaultValue={m ? toMajor(m.amount_minor, m.currency) : ""} required inputMode="decimal" className={inputCls} />
        </Field>
        <Field label="Prix barré (facultatif)">
          <input name="compare_at" defaultValue={m?.compare_at_minor ? toMajor(m.compare_at_minor, m.currency) : ""} inputMode="decimal" className={inputCls} />
        </Field>
        <Field label="Prestataire de paiement">
          <select name="provider" defaultValue={m?.provider ?? "default"} className={inputCls}>
            <option value="default">Par défaut (PAYMENT_PROVIDER)</option>
            {Object.values(PROVIDERS)
              .filter((p) => p.id !== "test")
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                  {p.isConfigured() ? "" : " (non configuré)"}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Ordre d'affichage">
          <input name="sort" type="number" defaultValue={m?.sort ?? 10} className={inputCls} />
        </Field>
        <div className="col-span-2">
          <button className={btnCls}>{m ? "Enregistrer" : "Ajouter"}</button>
        </div>
      </form>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-white/60">{label}</span>
      {children}
    </label>
  );
}
