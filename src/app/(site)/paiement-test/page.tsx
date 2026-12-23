import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { config } from "@/lib/config";
import { TestPayment } from "./TestPayment";

export const metadata: Metadata = { title: "Paiement — mode test", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function TestPaymentPage() {
  if (config.paymentMode !== "test") {
    return <main className="p-16 text-center">Le mode test est désactivé.</main>;
  }
  return (
    <>
      <SiteHeader cta={false} />
      <main className="mx-auto max-w-xl px-4 py-16">
        <Suspense>
          <TestPayment />
        </Suspense>
      </main>
    </>
  );
}
