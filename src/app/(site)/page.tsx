import type { Metadata } from "next";
import Image from "next/image";
import { Icon } from "@/components/Icon";
import { BeforeAfter } from "@/components/ia/BeforeAfter";
import { Reveal } from "@/components/ia/Reveal";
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
  alternates: { canonical: "/" },
  openGraph: {
    title: "L'IA du commerçant — 100 instructions prêtes à copier",
    description: "Photos produits, pubs, vidéos et réponses WhatsApp avec l'IA, pour les commerçants en ligne.",
    images: [{ url: "/ia-commercant/og.jpg", width: 1200, height: 630, alt: "L'IA du commerçant — Blinky Academy" }],
  },
  twitter: { card: "summary_large_image", images: ["/ia-commercant/og.jpg"] },
};

const WA_TEXT = "Bonjour, je veux le guide « L'IA du commerçant ».";

const BENEFITS = [
  { icon: "zoom", title: "Des photos qui donnent envie", text: "Fond propre, mise en scène, photo portée : à partir d'une simple photo de téléphone." },
  { icon: "megaphone", title: "Des pubs qui accrochent", text: "Accroches et textes Facebook, Instagram, TikTok adaptés à vos clients." },
  { icon: "layers", title: "Des vidéos sans y passer la nuit", text: "30 idées par mois et des scripts de 15 et 30 secondes prêts à tourner." },
  { icon: "message", title: "Des réponses WhatsApp qui concluent", text: "« C'est combien ? », relances, « c'est cher » : la bonne réponse en 10 secondes." },
];

const STEPS = [
  { n: "1", title: "Copiez l'instruction", text: "Choisissez celle qui correspond à votre besoin du jour." },
  { n: "2", title: "Remplacez les [crochets]", text: "Votre produit, votre prix, votre quartier." },
  { n: "3", title: "Collez dans ChatGPT ou Gemini", text: "Versions gratuites, depuis votre téléphone." },
];

function BuyButton({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  return (
    <a
      href="#commander"
      className={`group inline-flex items-center justify-center gap-2 rounded-2xl bg-mint px-6 py-4 text-lg font-bold text-navy shadow-xl shadow-mint/20 transition hover:-translate-y-0.5 hover:bg-mint-600 active:translate-y-0 ${className}`}
    >
      {children ?? (
        <>
          Je veux le guide · <MarketPrice />
        </>
      )}
      <Icon name="arrow" className="h-5 w-5 transition group-hover:translate-x-1" />
    </a>
  );
}

export default function Home() {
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
      url: `${config.siteUrl}/?marche=${m.code}#commander`,
    })),
  };
  const [hero, ...others] = [IA_EXAMPLES.find((e) => e.slug === "sac") ?? IA_EXAMPLES[0], ...IA_EXAMPLES.filter((e) => e.slug !== "sac")];

  return (
    <MarketProvider markets={markets}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ViewContent />
      <SiteHeader />

      <main>
        {/* HERO : promesse + preuve (avant/après à glisser) + prix, tout dans le premier écran */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="grid-bg absolute inset-0" />
          <div aria-hidden className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-mint/15 blur-[120px]" />
          <div aria-hidden className="absolute -left-40 top-80 h-[380px] w-[380px] rounded-full bg-violet/25 blur-[120px]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 pb-12 pt-5 md:grid-cols-2 md:gap-14 md:pb-24 md:pt-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-mint/30 bg-mint/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-mint sm:text-xs">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" /> Guide PDF · L&apos;IA du commerçant
              </p>
              <h1 className="mt-3 text-[1.85rem] font-bold leading-[1.05] sm:text-5xl lg:text-[3.6rem]">
                Vos photos de téléphone deviennent des <span className="text-gradient">visuels qui vendent.</span>
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/75 sm:text-lg">
                Et aussi vos pubs, vos vidéos et vos réponses WhatsApp. <strong className="text-white">100 instructions IA prêtes à copier</strong>,
                avec des outils gratuits.
              </p>
              <div id="hero-cta" className="mt-5 md:mt-8">
                <BuyButton className="w-full sm:w-auto" />
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] sm:text-sm text-white/65">
                  <li className="flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-mint" /> Reçu par email</li>
                  <li className="flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-mint" /> Mobile money ou carte</li>
                  <li className="flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-mint" /> Sans abonnement IA</li>
                </ul>
              </div>
            </div>

            <div>
              <BeforeAfter before={`/ia-commercant/${hero.slug}-avant.webp`} after={`/ia-commercant/${hero.slug}-apres.webp`} alt={hero.title} priority />
              <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-white/55">
                <Icon name="arrow" className="h-3.5 w-3.5 rotate-180" /> Glissez pour comparer <Icon name="arrow" className="h-3.5 w-3.5" />
              </p>
            </div>

          </div>
        </section>

        {/* AUTRES AVANT / APRÈS */}
        <section id="exemples" className="border-y border-white/5 bg-navy-900/60 py-14 md:py-20">
          <Reveal className="mx-auto max-w-6xl px-4">
            <h2 className="text-3xl font-bold sm:text-4xl">De vrais produits. Une seule instruction.</h2>
            <p className="mt-3 max-w-2xl text-white/70">
              Ces photos viennent de vraies boutiques. L&apos;IA change le décor et la lumière, jamais le produit.
            </p>
          </Reveal>
          <ul className="mx-auto mt-8 flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] md:grid md:grid-cols-3 md:overflow-visible">
            {others.map((e, i) => (
              <li key={e.slug} className="w-[82%] shrink-0 snap-center md:w-auto">
                <Reveal delay={i * 120}>
                  <BeforeAfter before={`/ia-commercant/${e.slug}-avant.webp`} after={`/ia-commercant/${e.slug}-apres.webp`} alt={e.title} sizes="(min-width: 768px) 360px, 82vw" />
                  <p className="mt-3 text-sm text-white/70">
                    <span className="font-semibold text-white">{e.title}.</span> {e.caption}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-center text-xs text-white/45 md:hidden">Faites défiler →</p>
        </section>

        {/* BÉNÉFICES */}
        <section className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <Reveal>
            <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">Tout ce qui vous prend du temps chaque jour, l&apos;IA le fait en 2 minutes</h2>
          </Reveal>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {BENEFITS.map((b, i) => (
              <li key={b.title}>
                <Reveal delay={i * 90} className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet/20 text-violet-400">
                    <Icon name={b.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3 text-[15px] font-bold leading-snug sm:text-lg">{b.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-white/65 sm:text-sm">{b.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        {/* COMMENT ÇA MARCHE + EXEMPLE */}
        <section id="programme" className="border-y border-white/5 bg-navy-900/60">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
            <Reveal>
              <h2 className="text-3xl font-bold sm:text-4xl">Aussi simple qu&apos;un copier-coller</h2>
              <ol className="mt-6 space-y-4">
                {STEPS.map((s) => (
                  <li key={s.n} className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mint font-display font-bold text-navy">{s.n}</span>
                    <p>
                      <span className="block font-semibold">{s.title}</span>
                      <span className="text-sm text-white/65">{s.text}</span>
                    </p>
                  </li>
                ))}
              </ol>
              <details className="group mt-8 rounded-2xl border border-white/10 bg-navy-950/60">
                <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 font-semibold">
                  Voir les 10 chapitres du guide
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/5 text-mint transition group-open:rotate-45">
                    <Icon name="plus" className="h-4 w-4" />
                  </span>
                </summary>
                <ol className="space-y-2.5 px-5 pb-5 text-sm">
                  {IA_CHAPTERS.map((c) => (
                    <li key={c.n} className="flex gap-3">
                      <span className="font-display font-bold text-violet-400">{c.n}</span>
                      <span>
                        <span className="font-semibold">{c.title}</span> <span className="text-white/45">· {c.range}</span>
                        <span className="block text-white/60">{c.detail}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </details>
            </Reveal>

            <Reveal delay={120}>
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
                <p className="flex items-center gap-3">
                  <span className="rounded-lg bg-mint px-2.5 py-1 font-display text-sm font-bold text-navy">N°56</span>
                  <span className="font-bold">Répondre à « C&apos;est combien ? »</span>
                </p>
                <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-navy-950 p-4 font-sans text-sm leading-relaxed text-white/85">
                  Tu es vendeur dans ma boutique en ligne au <b className="text-mint">[PAYS]</b>. Un client m&apos;écrit sur WhatsApp : «{" "}
                  <b className="text-mint">[MESSAGE DU CLIENT]</b> ».{"\n"}Mon produit : <b className="text-mint">[PRODUIT]</b>, prix{" "}
                  <b className="text-mint">[PRIX]</b> FCFA, livraison : <b className="text-mint">[ZONE, DÉLAI, PRIX]</b>…{"\n"}Écris une réponse
                  courte et chaleureuse qui donne le prix, rappelle 1 avantage du produit et termine par UNE question simple qui pousse le
                  client à choisir.
                </pre>
                <p className="mt-3 text-sm text-white/55">Une instruction sur 100, prise dans le guide.</p>
              </div>
              <div className="mt-6 flex items-center gap-5">
                <Image
                  src="/ia-commercant/couverture.webp"
                  alt="Couverture du guide L'IA du commerçant"
                  width={700}
                  height={991}
                  sizes="96px"
                  className="w-24 shrink-0 rotate-[-3deg] rounded-md border border-white/10 shadow-xl shadow-black/50"
                />
                <p className="text-sm text-white/70">
                  <span className="block font-display text-2xl font-bold text-white">100 instructions · 44 pages</span>
                  Photos, fiches, pubs, vidéos, WhatsApp, clients difficiles, fêtes et promos, plan de 7 jours.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* POUR QUI (court) */}
        <section className="mx-auto max-w-3xl px-4 py-14 text-center md:py-16">
          <Reveal>
            <h2 className="text-2xl font-bold sm:text-3xl">Fait pour ceux qui vendent déjà sur WhatsApp, Facebook, Instagram ou TikTok</h2>
            <p className="mt-3 text-white/65">
              Vêtements, cosmétiques, accessoires, maison… Avec des exemples pensés pour l&apos;Afrique francophone : FCFA, Wave, Orange Money,
              paiement à la livraison, Korité et Tabaski.
            </p>
            <BuyButton className="mt-7" />
          </Reveal>
        </section>

        {/* COMMANDE */}
        <section id="commander" className="relative overflow-hidden border-y border-white/5 bg-navy-900">
          <div aria-hidden className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-violet/20 blur-[120px]" />
          <div className="relative mx-auto max-w-6xl px-4 py-14 md:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold sm:text-4xl">Recevez le guide maintenant</h2>
              <p className="mt-3 text-white/70">Votre email, votre numéro, puis le paiement sécurisé. Le PDF arrive dans votre boîte mail.</p>
            </div>
            <div className="mt-10">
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
        <section id="faq" className="mx-auto max-w-3xl px-4 py-14 md:py-20">
          <h2 className="text-center text-3xl font-bold sm:text-4xl">Questions fréquentes</h2>
          <div className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.02]">
            {IA_FAQ.map((f) => (
              <details key={f.q} className="group px-5 py-4 sm:px-6">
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
          <div className="mt-10 text-center">
            <BuyButton />
          </div>
        </section>
      </main>
      <StickyCta label={IA_PRODUCT.name} />
      <WhatsAppButton text={WA_TEXT} />
    </MarketProvider>
  );
}
