import type { Metadata } from "next";
import Image from "next/image";
import { Icon } from "@/components/Icon";
import { Checkout } from "@/components/landing/Checkout";
import { MarketProvider, MarketPrice, type PublicMarket } from "@/components/landing/MarketContext";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { StickyCta } from "@/components/landing/StickyCta";
import { NUMBER, WhatsAppButton } from "@/components/landing/WhatsAppButton";
import { ViewContent } from "@/components/landing/ViewContent";
import { IA_CHAPTERS, IA_EXAMPLES, IA_FAQ, IA_INCLUDED, IA_MARKETS, IA_PRODUCT } from "@/lib/catalog";
import { config, isIaReady } from "@/lib/config";
import { formatPrice, toMajor } from "@/lib/money";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: "L'IA du commerçant — 100 instructions pour vendre avec l'IA | Blinky Academy" },
  description: IA_PRODUCT.description,
  alternates: { canonical: "/ia-commercant" },
  openGraph: {
    title: "L'IA du commerçant — 100 instructions prêtes à copier",
    description: "Photos produits, pubs, vidéos et réponses WhatsApp avec l'IA, pour les commerçants en ligne.",
    images: [{ url: "/ia-commercant/og.jpg", width: 1200, height: 630, alt: "L'IA du commerçant — Blinky Academy" }],
  },
  twitter: { card: "summary_large_image", images: ["/ia-commercant/og.jpg"] },
};

const STATS = [
  { value: "100", label: "instructions", icon: "sparkles" },
  { value: "44", label: "pages", icon: "book" },
  { value: "8", label: "domaines", icon: "layers" },
  { value: "7", label: "jours de plan", icon: "calendar" },
];

const FOR_WHO = [
  "Vous vendez déjà sur WhatsApp, Facebook, Instagram ou TikTok : vêtements, cosmétiques, accessoires, maison…",
  "Vos photos sont prises au téléphone, dans le stock ou sur le lit, et ne mettent pas vos produits en valeur.",
  "Vous passez des heures à répondre aux mêmes questions : « c'est combien ? », « vous livrez où ? ».",
  "Vous avez essayé l'IA mais les textes ne ressemblent ni à votre boutique ni à vos clients.",
];

const WA_TEXT = "Bonjour, je veux le guide « L'IA du commerçant ».";

export default function IaCommercant() {
  const ready = isIaReady();
  const markets: PublicMarket[] = IA_MARKETS.filter((m) => m.active).map((m) => ({
    code: m.code,
    label: m.label,
    flag: m.flag,
    currency: m.currency,
    price: formatPrice(m.amount_minor, m.currency),
    compareAt: m.compare_at_minor ? formatPrice(m.compare_at_minor, m.currency) : null,
    value: toMajor(m.amount_minor, m.currency),
  }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: IA_PRODUCT.name,
    description: IA_PRODUCT.description,
    image: `${config.siteUrl}/ia-commercant/couverture.webp`,
    brand: { "@type": "Brand", name: "Blinky Academy" },
    offers: IA_MARKETS.map((m) => ({
      "@type": "Offer",
      price: toMajor(m.amount_minor, m.currency).toFixed(2),
      priceCurrency: m.currency,
      availability: ready ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
      url: `${config.siteUrl}/ia-commercant?marche=${m.code}#commander`,
    })),
  };

  return (
    <MarketProvider markets={markets}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ViewContent />
      <SiteHeader ctaHref="/ia-commercant#commander" />

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="grid-bg absolute inset-0" />
          <div aria-hidden className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-mint/15 blur-[120px]" />
          <div aria-hidden className="absolute -left-40 top-60 h-[380px] w-[380px] rounded-full bg-violet/25 blur-[120px]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 pb-16 pt-6 md:grid-cols-[1.15fr_0.85fr] md:gap-12 md:pb-28 md:pt-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-mint/30 bg-mint/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-mint">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" /> Nouveau guide · Pour les commerçants
              </p>
              <h1 className="mt-4 text-[2.25rem] font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
                L&apos;IA du <span className="text-gradient">commerçant.</span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
                100 instructions prêtes à copier pour créer vos photos produits, vos textes de pub, vos vidéos et vos réponses WhatsApp
                avec l&apos;IA. Depuis votre téléphone, avec des outils gratuits.
              </p>

              <dl className="mt-6 grid max-w-xl grid-cols-4 gap-2 sm:gap-3">
                {STATS.map((s) => (
                  <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.03] px-2.5 py-3 sm:px-4">
                    <Icon name={s.icon} className="h-4 w-4 text-mint" />
                    <dt className="sr-only">{s.label}</dt>
                    <dd>
                      <span className="mt-1 block font-display text-xl font-bold sm:text-2xl">{s.value}</span>
                      <span className="block text-[11px] leading-tight text-white/60 sm:text-xs">{s.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              <div id="hero-cta" className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
                <a
                  href="#commander"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-violet px-8 py-4 text-lg font-bold text-white shadow-xl shadow-violet/40 transition hover:-translate-y-0.5 hover:bg-violet-400"
                >
                  Obtenir le guide <Icon name="arrow" />
                </a>
                <p className="text-sm text-white/65">
                  Prix de lancement <MarketPrice className="font-semibold text-white" />
                  <br />
                  Guide PDF · envoi par email
                </p>
              </div>
            </div>
            <div className="order-first mx-auto w-[42%] max-w-[340px] md:order-none md:w-full">
              <Image
                src="/ia-commercant/couverture.webp"
                alt="Couverture du guide L'IA du commerçant"
                width={700}
                height={991}
                priority
                sizes="(min-width: 768px) 340px, 42vw"
                className="w-full rotate-[2deg] rounded-xl border border-white/10 shadow-2xl shadow-black/60"
              />
            </div>
          </div>
        </section>

        {/* AVANT / APRÈS */}
        <section id="exemples" className="border-y border-white/5 bg-navy-900/60">
          <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-widest text-mint">Avant / après</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">De vraies photos de boutique, transformées avec le guide</h2>
              <p className="mt-4 text-white/70">
                Photos de vrais produits, prises au téléphone ou reçues du fournisseur, puis transformées avec une seule instruction du
                guide. L&apos;IA embellit la présentation, jamais le produit.
              </p>
            </div>
            <ul className="mt-10 grid gap-5 md:grid-cols-2">
              {IA_EXAMPLES.map((e) => (
                <li key={e.slug} className="rounded-3xl border border-white/10 bg-navy-950/60 p-3 sm:p-4">
                  <div className="grid grid-cols-2 gap-2 sm:gap-3">
                    {(["avant", "apres"] as const).map((k) => (
                      <figure key={k} className="relative">
                        <Image
                          src={`/ia-commercant/${e.slug}-${k}.webp`}
                          alt={`${e.title}, ${k === "avant" ? "photo d'origine" : "après l'instruction"}`}
                          width={600}
                          height={600}
                          sizes="(min-width: 768px) 260px, 45vw"
                          className="aspect-square w-full rounded-2xl bg-white/5 object-contain"
                        />
                        <figcaption
                          className={`absolute left-2 top-2 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                            k === "avant" ? "bg-navy-950/85 text-white/80" : "bg-mint text-navy"
                          }`}
                        >
                          {k === "avant" ? "Avant" : "Après"}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                  <p className="mt-3 px-1 text-sm text-white/75">
                    <span className="font-semibold text-white">{e.title}.</span> {e.caption}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* POUR QUI */}
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[0.8fr_1.2fr] md:py-20">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">Pour qui ?</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Pour ceux qui vendent déjà en ligne</h2>
            <p className="mt-4 text-white/70">
              Pensé pour le commerce en Afrique francophone : FCFA, Wave, Orange Money, livraison à domicile et paiement à la livraison.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {FOR_WHO.map((t) => (
              <li key={t} className="flex gap-3 rounded-2xl border border-white/10 bg-navy-950/60 p-5 text-white/85">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet/20 text-violet-400">
                  <Icon name="check" className="h-4 w-4" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </section>

        {/* PROGRAMME */}
        <section id="programme" className="border-y border-white/5 bg-navy-900/60">
          <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-widest text-mint">Dans le guide</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">10 chapitres, 100 instructions rangées par besoin</h2>
              <p className="mt-4 text-white/70">
                Chaque instruction dit quand l&apos;utiliser, se copie en un geste, et se termine par une astuce de terrain. Vous remplacez
                seulement ce qui est écrit [entre crochets].
              </p>
            </div>
            <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {IA_CHAPTERS.map((c) => (
                <li
                  key={c.n}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-navy-800/70 to-navy-900 p-6 transition hover:border-violet/50"
                >
                  <span aria-hidden className="absolute -right-3 -top-6 font-display text-8xl font-bold text-white/[0.04] transition group-hover:text-violet/10">
                    {c.n}
                  </span>
                  <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-violet/20 font-display font-bold text-violet-400">{c.n}</span>
                  <h3 className="mt-4 text-lg font-bold leading-snug">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{c.detail}</p>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-mint">{c.range}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* EXEMPLE D'INSTRUCTION */}
        <section className="mx-auto max-w-4xl px-4 py-20 md:py-24">
          <p className="text-center text-sm font-semibold uppercase tracking-widest text-mint">Exemple</p>
          <h2 className="mt-3 text-center text-3xl font-bold sm:text-4xl">Une instruction du guide</h2>
          <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <p className="flex items-center gap-3">
              <span className="rounded-lg bg-mint px-2.5 py-1 font-display text-sm font-bold text-navy">N°56</span>
              <span className="text-lg font-bold">Répondre à « C&apos;est combien ? »</span>
            </p>
            <p className="mt-3 text-sm text-white/65">
              <span className="font-semibold text-white/85">Quand l&apos;utiliser :</span> un client demande juste le prix. Ne répondez
              jamais avec un simple chiffre : transformez la question en conversation.
            </p>
            <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-navy-950 p-5 font-sans text-sm leading-relaxed text-white/85">
              Tu es vendeur dans ma boutique en ligne au <b className="text-mint">[PAYS]</b>. Un client m&apos;écrit sur WhatsApp : «{" "}
              <b className="text-mint">[MESSAGE DU CLIENT]</b> ».{"\n"}Mon produit : <b className="text-mint">[PRODUIT]</b>, prix{" "}
              <b className="text-mint">[PRIX]</b> FCFA, livraison : <b className="text-mint">[ZONE, DÉLAI, PRIX]</b>…{"\n"}Écris une
              réponse courte et chaleureuse qui donne le prix, rappelle 1 avantage du produit et termine par UNE question simple qui pousse
              le client à choisir.
            </pre>
            <p className="mt-4 text-sm text-white/60">… et 99 autres, du chapitre photos jusqu&apos;au bilan du mois.</p>
          </div>
        </section>

        {/* COMMANDE */}
        <section id="commander" className="relative overflow-hidden border-y border-white/5 bg-navy-900">
          <div aria-hidden className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-violet/20 blur-[120px]" />
          <div className="relative mx-auto max-w-6xl px-4 py-20 md:py-28">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-widest text-mint">Commander</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Obtenez L&apos;IA du commerçant</h2>
              <p className="mt-4 text-white/70">Choisissez votre marché, indiquez votre email, puis réglez sur la page sécurisée de notre prestataire.</p>
            </div>
            <div className="mt-12">
              <Checkout
                product="ia-commercant"
                included={IA_INCLUDED}
                storeReady={ready}
                promos={false}
                testMode={config.paymentMode === "test"}
                closedHint={NUMBER ? { label: "Commander sur WhatsApp", href: `https://wa.me/${NUMBER}?text=${encodeURIComponent(WA_TEXT)}` } : undefined}
              />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-4 py-20 md:py-28">
          <p className="text-center text-sm font-semibold uppercase tracking-widest text-mint">FAQ</p>
          <h2 className="mt-3 text-center text-3xl font-bold sm:text-4xl">Vos questions</h2>
          <div className="mt-10 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.02]">
            {IA_FAQ.map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/5 text-mint transition group-open:rotate-45">
                    <Icon name="plus" className="h-4 w-4" />
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-white/70">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <StickyCta label={IA_PRODUCT.name} />
      <WhatsAppButton text={WA_TEXT} />
    </MarketProvider>
  );
}
