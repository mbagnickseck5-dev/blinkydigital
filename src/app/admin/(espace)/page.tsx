import Link from "next/link";
import { Card, PageTitle, StatusBadge } from "@/components/admin/ui";
import { config } from "@/lib/config";
import { formatPrice } from "@/lib/money";
import { providerForMarket, PROVIDERS } from "@/lib/payments";
import { EBOOK_SETTING, getSetting, listMarkets, type EbookFile, type Order } from "@/lib/store";
import { supabaseAdmin } from "@/lib/supabase/admin";

export default async function Dashboard() {
  const db = supabaseAdmin();
  const [revenue, counts, recent, ebook, markets] = await Promise.all([
    db.from("revenue_by_currency").select("*"),
    db.from("order_status_counts").select("*"),
    db.from("orders").select("*").order("created_at", { ascending: false }).limit(8),
    getSetting<EbookFile>(EBOOK_SETTING),
    listMarkets({ includeInactive: true }),
  ]);
  const rev = (revenue.data ?? []) as { currency: string; orders: number; total_minor: number }[];
  const cnt = (counts.data ?? []) as { status: string; is_test: boolean; orders: number }[];
  const real = (s: string) => cnt.filter((c) => c.status === s && !c.is_test).reduce((a, c) => a + c.orders, 0);
  const tests = cnt.filter((c) => c.is_test).reduce((a, c) => a + c.orders, 0);

  const warnings: string[] = [];
  if (config.paymentMode === "test") warnings.push("Le site est en mode test : aucune vente réelle n'est possible.");
  if (!ebook) warnings.push("Aucun PDF n'a encore été déposé : les clients ne pourront pas télécharger l'ebook.");
  if (!config.email.resendApiKey) warnings.push("RESEND_API_KEY manquante : les emails de livraison ne partent pas.");
  if (config.paymentMode === "live")
    for (const m of markets.filter((m) => m.active))
      if (!providerForMarket(m)) warnings.push(`Marché ${m.label} : aucun prestataire configuré pour ${m.currency}.`);

  return (
    <>
      <PageTitle title="Tableau de bord" />
      {warnings.length > 0 && (
        <div className="mb-6 space-y-2">
          {warnings.map((w) => (
            <p key={w} className="rounded-xl bg-amber-300/10 px-4 py-3 text-sm text-amber-200">⚠ {w}</p>
          ))}
        </div>
      )}

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-white/50">Chiffre d&apos;affaires encaissé</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {rev.length === 0 && <Card className="text-white/60">Aucune vente payée pour l&apos;instant.</Card>}
        {rev.map((r) => (
          <Card key={r.currency}>
            <p className="text-sm text-white/60">{r.currency}</p>
            <p className="mt-1 font-display text-3xl font-bold">{formatPrice(Number(r.total_minor), r.currency)}</p>
            <p className="mt-1 text-sm text-white/50">{r.orders} commande{r.orders > 1 ? "s" : ""} payée{r.orders > 1 ? "s" : ""}</p>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-widest text-white/50">Paiements</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          ["Réussis", real("paid"), "paid"],
          ["En attente", real("pending"), "pending"],
          ["Échoués", real("failed"), "failed"],
          ["Tests", tests, ""],
        ].map(([label, n, s]) => (
          <Link key={label as string} href={`/admin/commandes${s ? `?statut=${s}` : "?test=1"}`}>
            <Card className="transition hover:border-violet/50">
              <p className="text-sm text-white/60">{label}</p>
              <p className="mt-1 font-display text-3xl font-bold">{n}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Dernières commandes</h2>
            <Link href="/admin/commandes" className="text-sm text-mint">Tout voir</Link>
          </div>
          <ul className="divide-y divide-white/5">
            {((recent.data ?? []) as Order[]).map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate">{o.customer_name}</p>
                  <p className="truncate text-xs text-white/50">{o.customer_email}</p>
                </div>
                <div className="text-right">
                  <p>{formatPrice(o.amount_minor, o.currency)}</p>
                  <StatusBadge status={o.status} test={o.is_test} />
                </div>
              </li>
            ))}
            {(recent.data ?? []).length === 0 && <li className="py-3 text-sm text-white/50">Aucune commande.</li>}
          </ul>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Configuration</h2>
          <dl className="space-y-2 text-sm">
            <Row k="Mode de paiement" v={config.paymentMode === "live" ? "Réel (live)" : "Test"} />
            <Row k="Prestataire par défaut" v={config.defaultProvider} />
            {Object.values(PROVIDERS)
              .filter((p) => p.id !== "test")
              .map((p) => (
                <Row key={p.id} k={p.label} v={p.isConfigured() ? "Configuré" : "Non configuré"} />
              ))}
            <Row k="PDF actif" v={ebook ? ebook.name : "Aucun"} />
            <Row k="Email (Resend)" v={config.email.resendApiKey ? "Configuré" : "Non configuré"} />
            <Row k="Meta Conversions API" v={config.meta.pixelId && config.meta.capiToken ? "Configurée" : "Non configurée"} />
          </dl>
        </Card>
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-white/60">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}
