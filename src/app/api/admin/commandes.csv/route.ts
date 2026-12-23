import { NextResponse, type NextRequest } from "next/server";
import { getAdminEmail } from "@/lib/admin-auth";
import { ordersQuery } from "@/lib/admin-orders";
import { toCsv } from "@/lib/csv";
import { toMajor } from "@/lib/money";
import type { Order } from "@/lib/store";

export async function GET(req: NextRequest) {
  if (!(await getAdminEmail())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const sp = Object.fromEntries(req.nextUrl.searchParams);
  const rows: Order[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await ordersQuery(sp).range(from, from + 999);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    rows.push(...((data ?? []) as Order[]));
    if (!data || data.length < 1000) break;
  }
  const csv = toCsv(
    ["commande", "date", "statut", "test", "nom", "email", "marche", "devise", "prix_base", "remise", "montant", "code_promo", "prestataire", "reference_prestataire", "paye_le", "email_envoye_le", "telechargements", "utm_source", "utm_medium", "utm_campaign", "utm_content"],
    rows.map((o) => [
      o.id, o.created_at, o.status, o.is_test ? "oui" : "non", o.customer_name, o.customer_email, o.market, o.currency,
      toMajor(o.base_amount_minor, o.currency), toMajor(o.discount_minor, o.currency), toMajor(o.amount_minor, o.currency),
      o.promo_code ?? "", o.provider, o.provider_ref ?? "", o.paid_at ?? "", o.email_sent_at ?? "", o.download_count,
      o.utm?.utm_source ?? "", o.utm?.utm_medium ?? "", o.utm?.utm_campaign ?? "", o.utm?.utm_content ?? "",
    ]),
  );
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="commandes-digital-cash-${date}.csv"`,
    },
  });
}
