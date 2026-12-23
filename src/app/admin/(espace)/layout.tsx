import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { config } from "@/lib/config";
import { signOut } from "../actions";

export const metadata: Metadata = { title: "Administration", robots: { index: false } };
export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/commandes", label: "Commandes" },
  { href: "/admin/prix", label: "Prix" },
  { href: "/admin/promos", label: "Codes promo" },
  { href: "/admin/ebook", label: "Ebook (PDF)" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  return (
    <div className="min-h-screen bg-navy-950 md:grid md:grid-cols-[230px_1fr]">
      <aside className="border-b border-white/10 bg-navy-900 p-4 md:min-h-screen md:border-b-0 md:border-r">
        <div className="flex items-center gap-2">
          <Image src="/logo-blinky-academy.webp" alt="" width={32} height={32} className="rounded-full" />
          <span className="font-display text-sm font-bold">DIGITAL CASH 2027</span>
        </div>
        <nav className="mt-5 flex gap-1 overflow-x-auto md:flex-col">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-white/75 hover:bg-white/5 hover:text-white">
              {n.label}
            </Link>
          ))}
          <a href="/" target="_blank" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-white/50 hover:text-white">
            Voir le site ↗
          </a>
        </nav>
        <div className="mt-6 hidden text-xs text-white/40 md:block">
          <p className="truncate">{email}</p>
          <form action={signOut}>
            <button className="mt-2 text-white/60 underline hover:text-white">Se déconnecter</button>
          </form>
        </div>
      </aside>
      <div className="min-w-0">
        {config.paymentMode === "test" && (
          <div className="bg-amber-300 px-4 py-2 text-center text-sm font-semibold text-navy">
            MODE TEST : aucun paiement réel. Passez PAYMENT_MODE=live quand le prestataire est configuré.
          </div>
        )}
        <main className="mx-auto max-w-6xl p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
