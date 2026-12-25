import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { BeforeAfter } from "@/components/ia/BeforeAfter";
import { Countdown } from "@/components/ia/Countdown";
import { OrderButton, OrderProvider, StickyOrderBar } from "@/components/ia/Order";
import { Reveal } from "@/components/ia/Reveal";
import { MarketProvider, type PublicMarket } from "@/components/landing/MarketContext";
import { NUMBER, WhatsAppButton } from "@/components/landing/WhatsAppButton";
import { ViewContent } from "@/components/landing/ViewContent";
import { IA_CHAPTERS, IA_EXAMPLES, IA_FAQ, IA_INCLUDED, IA_LAUNCH_END, IA_MARKETS, IA_PRODUCT } from "@/lib/catalog";
import { config, isIaReady } from "@/lib/config";
import { formatPrice, toMajor } from "@/lib/money";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-jakarta", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic"], variable: "--font-serif", display: "swap" });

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

const TOPICS = ["Photos produits", "Fiches produits", "Pubs Facebook & TikTok", "Vidéos courtes", "Réponses WhatsApp", "Clients difficiles", "Promos & fêtes", "Prix & stock"];

const BENEFITS = [
  { icon: "zoom", title: "Des photos qui donnent envie", text: "Fond propre, mise en scène, photo portée, à partir d'une simple photo de téléphone." },
  { icon: "megaphone", title: "Des pubs qui arrêtent le pouce", text: "Accroches et textes Facebook, Instagram et TikTok, écrits pour vos clients." },
  { icon: "layers", title: "Des vidéos sans y passer la nuit", text: "30 idées par mois et des scripts de 15 et 30 secondes prêts à tourner." },
  { icon: "message", title: "Des réponses WhatsApp qui concluent", text: "« C'est combien ? », « c'est cher », relances : la bonne réponse en 10 secondes." },
];

const STEPS = [
  { n: "01", title: "Copiez l'instruction", text: "Celle qui correspond à votre besoin du jour." },
  { n: "02", title: "Remplacez les [crochets]", text: "Votre produit, votre prix, votre quartier." },
  { n: "03", title: "Collez dans ChatGPT ou Gemini", text: "Versions gratuites, depuis votre téléphone." },
];

/** Prix de lancement encore en cours ? (page régénérée chaque minute) */
function launchRunning() {
  return Date.now() < new Date(IA_LAUNCH_END).getTime();
}

export default function Home() {
  const ready = isIaReady();
  const launch = launchRunning();
  const markets: PublicMarket[] = IA_MARKETS.filter((m) => m.active).map((m) => ({
    code: m.code,
    label: m.label,
    flag: m.flag,
    currency: m.currency,
    price: formatPrice(m.amount_minor, m.currency),
    compareAt: launch && m.compare_at_minor ? formatPrice(m.compare_at_minor, m.currency) : null,
    value: toMajor(m.amount_minor, m.currency),
  }));
  const pct = launch && IA_MARKETS[0].compare_at_minor ? Math.round((1 - IA_MARKETS[0].amount_minor / IA_MARKETS[0].compare_at_minor) * 100) : 0;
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
      url: `${config.siteUrl}/?marche=${m.code}`,
    })),
  };
  const order = ["vitfe", "sac", "brosse", "art"];
  const examples = [...IA_EXAMPLES].sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
  const [hero, ...others] = examples;
  const closedHint = NUMBER ? { label: "Commander sur WhatsApp", href: `https://wa.me/${NUMBER}?text=${encodeURIComponent(WA_TEXT)}` } : undefined;

  return (
    <div
      className={`${jakarta.variable} ${serif.variable} min-h-screen bg-cream text-ink [--font-display:var(--font-jakarta)] [--font-sans:var(--font-jakarta)] [font-family:var(--font-jakarta)] [&_h1]:tracking-[-0.035em] [&_h2]:tracking-[-0.03em]`}
    >
      <MarketProvider markets={markets}>
        <OrderProvider ready={ready} productName={IA_PRODUCT.name} closedHint={closedHint}>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
          <ViewContent />

          {/* BANDEAU URGENCE */}
          {launch && (
            <div className="bg-ink px-4 py-2.5 text-center text-[13px] font-semibold text-white sm:text-sm">
              <span className="mr-1.5 inline-block rounded-full bg-flame px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">-{pct}%</span>
              <span className="hidden sm:inline">Prix de lancement · se termine dans </span>
              <span className="sm:hidden">Fin du prix de lancement : </span>
              <Countdown end={IA_LAUNCH_END} compact className="text-flame" />
            </div>
          )}

          {/* EN-TÊTE */}
          <header className="sticky top-0 z-40 border-b border-ink/[0.06] bg-cream/85 backdrop-blur-lg">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
              <Link href="/" className="flex items-center gap-2.5" aria-label="Blinky Academy — accueil">
                <Image src="/logo-blinky-academy.webp" alt="" width={34} height={34} className="rounded-full" priority />
                <span className="hidden text-sm font-extrabold tracking-tight min-[380px]:inline">Blinky Academy</span>
              </Link>
              <nav className="hidden items-center gap-8 text-sm font-semibold text-ink/60 md:flex">
                <a href="#exemples" className="hover:text-ink">Exemples</a>
                <a href="#contenu" className="hover:text-ink">Le guide</a>
                <a href="#faq" className="hover:text-ink">FAQ</a>
              </nav>
              <OrderButton size="md">Je veux le guide</OrderButton>
            </div>
          </header>

          <main>
            {/* HERO */}
            <section className="relative overflow-hidden">
              <div aria-hidden className="absolute -right-32 -top-32 h-[460px] w-[460px] rounded-full bg-flame/15 blur-[110px]" />
              <div aria-hidden className="absolute -left-40 bottom-0 h-[360px] w-[360px] rounded-full bg-[#ffc89e]/40 blur-[110px]" />
              <div className="relative mx-auto grid max-w-6xl gap-5 px-4 pb-12 pt-5 md:grid-cols-[1.05fr_0.95fr] md:gap-x-14 md:gap-y-0 md:pb-24 md:pt-16">
                <div className="md:self-end">
                  <p className="hidden items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink/70 shadow-sm ring-1 ring-ink/5 sm:inline-flex">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-leaf" /> Pour ceux qui vendent sur WhatsApp, Facebook et TikTok
                  </p>
                  <h1 className="text-[1.95rem] font-extrabold leading-[1.02] sm:mt-4 sm:text-6xl lg:text-[4.1rem]">
                    Des photos de pro pour vos produits,{" "}
                    <span className="font-[family-name:var(--font-serif)] font-normal italic text-flame">avec votre téléphone.</span>
                  </h1>
                  <p className="mt-4 hidden max-w-xl text-lg leading-relaxed text-ink/65 sm:block">
                    Le guide qui vous donne <strong className="text-ink">100 instructions IA prêtes à copier</strong> pour vos photos, vos pubs, vos
                    vidéos et vos réponses WhatsApp. Avec ChatGPT ou Gemini gratuits.
                  </p>
                </div>

                <div className="relative md:col-start-2 md:row-span-2 md:row-start-1 md:self-center">
                  <div className="rounded-[28px] bg-white p-2 shadow-[0_30px_80px_-30px_rgba(18,18,18,0.35)] ring-1 ring-ink/5 md:rounded-[32px] md:p-2.5">
                    <BeforeAfter
                      before={`/ia-commercant/${hero.slug}-avant.webp`}
                      after={`/ia-commercant/${hero.slug}-apres.webp`}
                      alt={hero.title}
                      priority
                      className="aspect-[4/3] md:aspect-square"
                      sizes="(min-width: 768px) 520px, 92vw"
                    />
                  </div>
                  <p className="absolute -bottom-3.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-4 py-1.5 text-xs font-bold text-white shadow-lg md:-bottom-4 md:py-2">
                    <Icon name="arrow" className="h-3.5 w-3.5 rotate-180" /> Glissez pour voir l&apos;après <Icon name="arrow" className="h-3.5 w-3.5" />
                  </p>
                </div>

                <div id="hero-cta" className="pt-3 md:pt-7">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    <OrderButton className="w-full sm:w-auto" />
                    {launch && (
                      <p className="w-full text-center text-sm text-ink/55 sm:w-auto sm:text-left">
                        au lieu de <span className="font-semibold line-through">{markets[0].compareAt}</span>
                        <br className="hidden sm:block" /> <span className="font-semibold text-flame">· Prix de lancement</span>
                      </p>
                    )}
                  </div>
                  <p className="mt-4 text-center text-[15px] leading-relaxed text-ink/65 sm:hidden">
                    <strong className="text-ink">100 instructions IA prêtes à copier</strong> : photos, pubs, vidéos, réponses WhatsApp.
                  </p>
                  <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[13px] font-semibold text-ink/60 sm:justify-start">
                    <li className="flex items-center gap-1.5"><Icon name="download" className="h-4 w-4 text-leaf" /> PDF par email</li>
                    <li className="flex items-center gap-1.5"><Icon name="lock" className="h-4 w-4 text-leaf" /> Mobile money ou carte</li>
                    <li className="flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-leaf" /> Sans abonnement</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* BANDE DÉFILANTE */}
            <div className="overflow-hidden border-y border-ink/[0.07] bg-white py-4" aria-label="Ce que couvre le guide">
              <div className="marquee flex w-max gap-10 pr-10">
                {[...TOPICS, ...TOPICS].map((t, i) => (
                  <span key={i} className="flex items-center gap-10 whitespace-nowrap text-sm font-bold uppercase tracking-[0.12em] text-ink/45" aria-hidden={i >= TOPICS.length}>
                    {t} <span className="text-flame">✦</span>
                  </span>
                ))}
              </div>
            </div>

            {/* AVANT / APRÈS */}
            <section id="exemples" className="py-16 md:py-24">
              <Reveal className="mx-auto max-w-6xl px-4">
                <p className="text-sm font-bold uppercase tracking-[0.14em] text-flame">Avant / après</p>
                <h2 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight sm:text-[2.75rem]">
                  De vrais produits. <span className="font-[family-name:var(--font-serif)] font-normal italic">Une seule instruction.</span>
                </h2>
                <p className="mt-3 max-w-2xl text-ink/60">Photos de vraies boutiques. L&apos;IA change le décor et la lumière, jamais le produit.</p>
              </Reveal>
              <ul className="mx-auto mt-9 flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] md:grid md:grid-cols-3 md:overflow-visible">
                {others.map((e, i) => (
                  <li key={e.slug} className="w-[80%] shrink-0 snap-center md:w-auto">
                    <Reveal delay={i * 110} className="rounded-[28px] bg-white p-2.5 shadow-[0_20px_50px_-30px_rgba(18,18,18,0.35)] ring-1 ring-ink/5">
                      <BeforeAfter before={`/ia-commercant/${e.slug}-avant.webp`} after={`/ia-commercant/${e.slug}-apres.webp`} alt={e.title} sizes="(min-width: 768px) 360px, 80vw" />
                      <p className="px-2 pb-2 pt-3 text-sm text-ink/60">
                        <span className="font-bold text-ink">{e.title}.</span> {e.caption}
                      </p>
                    </Reveal>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-center text-xs font-semibold text-ink/40 md:hidden">Faites défiler →</p>
              <div className="mt-10 text-center">
                <OrderButton />
              </div>
            </section>

            {/* BÉNÉFICES */}
            <section className="bg-sand py-16 md:py-24">
              <div className="mx-auto max-w-6xl px-4">
                <Reveal>
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-flame">Ce que vous allez faire</p>
                  <h2 className="mt-2 max-w-3xl text-3xl font-extrabold leading-tight sm:text-[2.75rem]">
                    Ce qui vous prend des heures chaque jour, <span className="font-[family-name:var(--font-serif)] font-normal italic">en 2 minutes.</span>
                  </h2>
                </Reveal>
                <ul className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  {BENEFITS.map((b, i) => (
                    <li key={b.title}>
                      <Reveal delay={i * 90} className="h-full rounded-3xl bg-white p-4 ring-1 ring-ink/5 sm:p-6">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-flame/10 text-flame">
                          <Icon name={b.icon} className="h-5 w-5" />
                        </span>
                        <h3 className="mt-4 text-[15px] font-extrabold leading-snug sm:text-lg">{b.title}</h3>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-ink/60 sm:text-sm">{b.text}</p>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* COMMENT ÇA MARCHE + EXEMPLE */}
            <section id="contenu" className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
              <Reveal>
                <p className="text-sm font-bold uppercase tracking-[0.14em] text-flame">Comment ça marche</p>
                <h2 className="mt-2 text-3xl font-extrabold leading-tight sm:text-[2.75rem]">
                  Aussi simple <span className="font-[family-name:var(--font-serif)] font-normal italic">qu&apos;un copier-coller.</span>
                </h2>
                <ol className="mt-8 space-y-5">
                  {STEPS.map((s) => (
                    <li key={s.n} className="flex gap-4">
                      <span className="text-2xl font-extrabold text-flame">{s.n}</span>
                      <p>
                        <span className="block text-lg font-bold">{s.title}</span>
                        <span className="text-ink/60">{s.text}</span>
                      </p>
                    </li>
                  ))}
                </ol>
                <details className="group mt-8 rounded-3xl bg-white ring-1 ring-ink/5">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 font-bold">
                    Voir les 10 chapitres
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink/5 transition group-open:rotate-45">
                      <Icon name="plus" className="h-4 w-4" />
                    </span>
                  </summary>
                  <ol className="space-y-3 px-5 pb-5 text-sm">
                    {IA_CHAPTERS.map((c) => (
                      <li key={c.n} className="flex gap-3">
                        <span className="font-extrabold text-flame">{c.n}</span>
                        <span>
                          <span className="font-bold">{c.title}</span> <span className="text-ink/40">· {c.range}</span>
                          <span className="block text-ink/55">{c.detail}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </details>
              </Reveal>

              <Reveal delay={120}>
                <div className="rounded-[28px] bg-ink p-5 text-white shadow-[0_30px_80px_-30px_rgba(18,18,18,0.6)] sm:p-7">
                  <div className="flex items-center gap-2" aria-hidden>
                    <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                    <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                    <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                    <span className="ml-auto rounded-full bg-white/10 px-3 py-1 text-xs font-bold">Instruction n°56</span>
                  </div>
                  <p className="mt-5 text-lg font-bold">Répondre à « C&apos;est combien ? »</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/80">
                    Tu es vendeur dans ma boutique en ligne au <b className="text-flame">[PAYS]</b>. Un client m&apos;écrit sur WhatsApp : «{" "}
                    <b className="text-flame">[MESSAGE DU CLIENT]</b> ». Mon produit : <b className="text-flame">[PRODUIT]</b>, prix{" "}
                    <b className="text-flame">[PRIX]</b> FCFA, livraison : <b className="text-flame">[ZONE, DÉLAI, PRIX]</b>… Écris une réponse courte et
                    chaleureuse qui donne le prix, rappelle 1 avantage du produit et termine par UNE question simple qui pousse le client à choisir.
                  </p>
                  <p className="mt-5 border-t border-white/10 pt-4 text-sm text-white/50">1 instruction sur 100, prise dans le guide.</p>
                </div>
              </Reveal>
            </section>

            {/* OFFRE */}
            <section id="offre" className="bg-ink py-16 text-white md:py-24">
              <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
                <Reveal className="mx-auto w-[62%] max-w-[360px] md:w-full">
                  <Image
                    src="/ia-commercant/couverture.webp"
                    alt="Couverture du guide L'IA du commerçant"
                    width={700}
                    height={991}
                    sizes="(min-width: 768px) 360px, 62vw"
                    className="w-full rotate-[-3deg] rounded-xl shadow-[0_40px_80px_-20px_rgba(255,91,20,0.45)]"
                  />
                </Reveal>
                <Reveal delay={100}>
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-flame">Tout ce que vous recevez</p>
                  <h2 className="mt-2 text-3xl font-extrabold leading-tight sm:text-[2.75rem]">{IA_PRODUCT.name}</h2>
                  <ul className="mt-6 space-y-3">
                    {IA_INCLUDED.map((i) => (
                      <li key={i} className="flex gap-3 text-white/85">
                        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-flame text-white">
                          <Icon name="check" className="h-3.5 w-3.5" />
                        </span>
                        {i}
                      </li>
                    ))}
                  </ul>
                  {launch && (
                    <div className="mt-8">
                      <p className="text-sm font-semibold text-white/60">Le prix de lancement se termine dans :</p>
                      <Countdown end={IA_LAUNCH_END} className="mt-3" />
                    </div>
                  )}
                  <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <OrderButton className="w-full sm:w-auto" />
                    <p className="text-sm text-white/55">Paiement unique · sans abonnement</p>
                  </div>
                </Reveal>
              </div>
            </section>

            {/* POUR QUI */}
            <section className="mx-auto max-w-3xl px-4 py-16 text-center md:py-20">
              <Reveal>
                <h2 className=" text-2xl font-extrabold leading-tight sm:text-4xl">
                  Fait pour le commerce en Afrique francophone
                </h2>
                <p className="mt-3 text-ink/60">
                  Vêtements, cosmétiques, accessoires, maison… Exemples en FCFA, avec Wave, Orange Money, paiement à la livraison, Korité et Tabaski.
                </p>
              </Reveal>
            </section>

            {/* FAQ */}
            <section id="faq" className="bg-sand py-16 md:py-24">
              <div className="mx-auto max-w-3xl px-4">
                <h2 className="text-center text-3xl font-extrabold sm:text-[2.75rem]">Questions fréquentes</h2>
                <div className="mt-9 space-y-3">
                  {IA_FAQ.map((f) => (
                    <details key={f.q} className="group rounded-3xl bg-white px-5 py-4 ring-1 ring-ink/5 sm:px-6">
                      <summary className="flex cursor-pointer items-center justify-between gap-4 font-bold">
                        {f.q}
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink/5 transition group-open:rotate-45">
                          <Icon name="plus" className="h-4 w-4" />
                        </span>
                      </summary>
                      <p className="mt-3 leading-relaxed text-ink/65">{f.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>

            {/* CTA FINAL */}
            <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
              <div className="relative overflow-hidden rounded-[36px] bg-flame px-6 py-12 text-center text-white sm:px-12 md:py-16">
                <div aria-hidden className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
                <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">
                  Vos prochaines photos peuvent déjà <span className="font-[family-name:var(--font-serif)] font-normal italic">être les bonnes.</span>
                </h2>
                <p className="relative mx-auto mt-3 max-w-xl text-white/85">100 instructions, 44 pages, un plan de 7 jours. Le PDF arrive dans votre boîte mail.</p>
                <OrderButton className="relative mt-8 !bg-ink shadow-xl hover:!bg-ink/85" />
                {launch && (
                  <p className="relative mt-4 text-sm font-semibold text-white/85">
                    Prix de lancement encore <Countdown end={IA_LAUNCH_END} compact />
                  </p>
                )}
              </div>
            </section>
          </main>

          {/* PIED DE PAGE */}
          <footer className="border-t border-ink/[0.07] pb-28 pt-10 md:pb-10">
            <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="font-extrabold">Blinky Academy</p>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-ink/50">
                  L&apos;IA du commerçant est un guide pédagogique. Aucun revenu, niveau de ventes ou résultat n&apos;est garanti : les résultats dépendent de
                  votre produit, de votre prix et de votre service.
                </p>
              </div>
              <nav className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-ink/60">
                <Link href="/conditions-de-vente" className="hover:text-ink">Conditions de vente</Link>
                <Link href="/remboursement" className="hover:text-ink">Remboursement</Link>
                <Link href="/confidentialite" className="hover:text-ink">Confidentialité</Link>
                <Link href="/mentions-legales" className="hover:text-ink">Mentions légales</Link>
              </nav>
            </div>
            <p className="mx-auto mt-8 max-w-6xl px-4 text-xs text-ink/40">© {new Date().getFullYear()} Blinky Academy. Tous droits réservés.</p>
          </footer>

          <StickyOrderBar label={IA_PRODUCT.name} />
          <WhatsAppButton text={WA_TEXT} />
        </OrderProvider>
      </MarketProvider>
    </div>
  );
}
