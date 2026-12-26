import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { PlatformFooter } from "@/components/PlatformFooter";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import { visibleProducts } from "@/lib/products";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  title: { absolute: "Blinky Digital — guides pratiques pour lancer et développer ton business | Blinky Academy" },
  description:
    "Les produits digitaux de Blinky Academy : des guides pratiques et pas chers pour lancer un business, vendre en ligne et gagner du temps avec l'IA.",
  alternates: { canonical: "/" },
};

export default function Catalogue() {
  const products = visibleProducts();
  return (
    <div className={`${serif.variable} min-h-screen bg-cream text-ink`}>
      <header className="sticky top-0 z-40 border-b border-ink/[0.06] bg-cream/95 md:bg-cream/85 md:backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Blinky Digital — accueil">
            <Image src="/logo-blinky-academy.webp" alt="" width={34} height={34} className="rounded-full" priority />
            <span className="text-sm font-extrabold tracking-tight">Blinky Digital</span>
          </Link>
          <a href="#produits" className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-ink/85">
            Voir les produits
          </a>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(60%_50%_at_100%_0%,rgba(255,91,20,0.14),transparent_70%),radial-gradient(50%_45%_at_0%_100%,rgba(255,200,158,0.4),transparent_70%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-12 md:pb-14 md:pt-20">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-flame">Blinky Academy · Produits digitaux</p>
            <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.03] sm:text-6xl">
              Des guides pratiques pour{" "}
              <span className="font-[family-name:var(--font-serif)] font-normal italic text-flame">passer à l&apos;action.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink/65">
              Lancer un petit business, vendre en ligne, gagner du temps avec l&apos;IA. Des méthodes concrètes, pensées pour l&apos;Afrique
              francophone, à petit prix. Paiement Wave, Orange Money ou carte.
            </p>
          </div>
        </section>

        <section id="produits" className="mx-auto max-w-6xl px-4 pb-16">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <Link
                key={p.slug}
                href={p.href}
                className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/[0.06] transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-square overflow-hidden bg-ink">
                  <Image src={p.image} alt={p.imageAlt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  {p.tag && (
                    <span className="absolute left-4 top-4 rounded-full bg-flame px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">{p.tag}</span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="text-xl font-extrabold">{p.name}</h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/65">{p.tagline}</p>
                  <p className="mt-3 text-xs font-semibold text-ink/45">{p.format}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-lg font-extrabold">{p.price}</span>
                    <span className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-white transition group-hover:bg-flame">Découvrir →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <PlatformFooter />
      <WhatsAppButton text="Bonjour, j'ai une question sur vos produits Blinky Academy." />
    </div>
  );
}
