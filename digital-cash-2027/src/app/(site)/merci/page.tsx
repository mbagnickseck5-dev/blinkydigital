import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { OrderStatus } from "./OrderStatus";

export const metadata: Metadata = { title: "Merci pour votre commande", robots: { index: false } };

export default function MerciPage() {
  return (
    <>
      <SiteHeader cta={false} />
      <main className="mx-auto max-w-xl px-4 py-16 md:py-24">
        <Suspense fallback={<p className="text-center text-white/70">Chargement…</p>}>
          <OrderStatus />
        </Suspense>
      </main>
    </>
  );
}
