import Link from "next/link";
import { Flash, PageTitle, StatusBadge, btnCls, inputCls } from "@/components/admin/ui";
import { ordersQuery, type OrderFilters } from "@/lib/admin-orders";
import { formatPrice } from "@/lib/money";
import type { Order } from "@/lib/store";
import { resendLink } from "../../actions";

const PER_PAGE = 50;
const fmtDate = (s: string | null) =>
  s ? new Date(s).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Dakar" }) : "—";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<OrderFilters & { ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  const { data, count, error } = await ordersQuery(sp).range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  const orders = (data ?? []) as Order[];
  const qs = new URLSearchParams(Object.entries({ statut: sp.statut, q: sp.q, test: sp.test }).filter(([, v]) => v) as [string, string][]);
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));

  return (
    <>
      <PageTitle title="Commandes">
        <a href={`/api/admin/commandes.csv?${qs}`} className={btnCls}>Exporter en CSV</a>
      </PageTitle>
      <Flash ok={sp.ok} err={sp.err ?? error?.message} />

      <form className="mb-5 grid gap-2 sm:grid-cols-[1fr_170px_150px_auto]">
        <input name="q" defaultValue={sp.q} placeholder="Rechercher un email, un nom, un n° de commande" className={inputCls} />
        <select name="statut" defaultValue={sp.statut ?? ""} className={inputCls}>
          <option value="">Tous les statuts</option>
          <option value="paid">Payées</option>
          <option value="pending">En attente</option>
          <option value="failed">Échouées</option>
          <option value="refunded">Remboursées</option>
        </select>
        <select name="test" defaultValue={sp.test ?? ""} className={inputCls}>
          <option value="">Réelles + tests</option>
          <option value="0">Réelles uniquement</option>
          <option value="1">Tests uniquement</option>
        </select>
        <button className={btnCls}>Filtrer</button>
      </form>

      <p className="mb-3 text-sm text-white/50">{count ?? 0} commande(s)</p>
      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-navy-900 text-xs uppercase tracking-wider text-white/50">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Marché</th>
              <th className="px-4 py-3">Montant</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Livraison</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {orders.map((o) => (
              <tr key={o.id} className="align-top">
                <td className="px-4 py-3 whitespace-nowrap text-white/70">{fmtDate(o.created_at)}</td>
                <td className="px-4 py-3">
                  <p className="font-medium">{o.customer_name}</p>
                  <p className="text-xs text-white/50">{o.customer_email}</p>
                  <p className="mt-1 font-mono text-[10px] text-white/30">{o.id}</p>
                </td>
                <td className="px-4 py-3">
                  {o.market}
                  {o.utm?.utm_source && <p className="text-xs text-white/40">{o.utm.utm_source}{o.utm.utm_campaign ? ` · ${o.utm.utm_campaign}` : ""}</p>}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatPrice(o.amount_minor, o.currency)}
                  {o.promo_code && <p className="text-xs text-mint">{o.promo_code} (−{formatPrice(o.discount_minor, o.currency)})</p>}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={o.status} test={o.is_test} />
                  <p className="mt-1 text-xs text-white/40">{o.provider}</p>
                </td>
                <td className="px-4 py-3 text-xs text-white/60">
                  {o.status === "paid" ? (
                    <>
                      {o.email_sent_at ? `Email envoyé ${fmtDate(o.email_sent_at)}` : <span className="text-red-300">Email non envoyé</span>}
                      {o.email_error && <p className="text-red-300" title={o.email_error}>Erreur : {o.email_error.slice(0, 60)}</p>}
                      <p>{o.download_count} téléchargement(s)</p>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-3">
                  {o.status === "paid" && (
                    <form action={resendLink}>
                      <input type="hidden" name="id" value={o.id} />
                      <button className="whitespace-nowrap rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/5">
                        Renvoyer le lien
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-white/50">Aucune commande.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={`?${qs}&page=${page - 1}`} className="text-mint">← Précédent</Link>}
          <span className="text-white/50">Page {page} / {pages}</span>
          {page < pages && <Link href={`?${qs}&page=${page + 1}`} className="text-mint">Suivant →</Link>}
        </div>
      )}
    </>
  );
}
