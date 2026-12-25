import Image from "next/image";
import { Icon } from "@/components/Icon";
import { BookMockup } from "@/components/landing/BookMockup";
import { Checkout } from "@/components/landing/Checkout";
import { Gallery } from "@/components/landing/Gallery";
import { MarketProvider, MarketPrice, type PublicMarket } from "@/components/landing/MarketContext";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { StickyCta } from "@/components/landing/StickyCta";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import { ViewContent } from "@/components/landing/ViewContent";
import { BONUSES, CHAPTER_STRUCTURE, CHAPTERS, FAQ, PREVIEWS, PRODUCT } from "@/lib/catalog";
import { config, isDirectChariow, isSupabaseConfigured } from "@/lib/config";
import { formatPrice, toMajor } from "@/lib/money";
import { listMarkets } from "@/lib/store";

// Les prix viennent de la base : la page est régénérée au plus toutes les 60 s,
// et immédiatement quand l'admin modifie un prix.
export const revalidate = 60;

const AUTHOR_STATS: [string, string][] = [
  ["+5 ans", "en e-commerce"],
  ["+1 500", "commandes traitées"],
  ["2 pays", "où nous vendons"],
];

const STATS = [
  { value: "97", label: "pages", icon: "book" },
  { value: "15", label: "chapitres", icon: "layers" },
  { value: "100", label: "prompts IA", icon: "sparkles" },
  { value: "30", label: "jours d'action", icon: "calendar" },
];

const FOR_WHO = [
  "Vous partez de zéro et voulez comprendre comment on gagne réellement de l'argent en ligne.",
  "Vous hésitez entre e-commerce, freelancing, produits digitaux, affiliation ou création de contenu.",
  "Vous voulez utiliser l'IA (ChatGPT, Claude) pour produire plus vite et mieux.",
  "Vous préférez tester petit, mesurer vos coûts et éviter les fausses promesses.",
];

export default async function Home() {
  const markets = await listMarkets().catch(() => []);
  const publicMarkets: PublicMarket[] = markets.map((m) => ({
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
    name: PRODUCT.name,
    description: PRODUCT.description,
    image: `${config.siteUrl}/couverture.webp`,
    brand: { "@type": "Brand", name: PRODUCT.brand },
    offers: markets.map((m) => ({
      "@type": "Offer",
      price: toMajor(m.amount_minor, m.currency).toFixed(2),
      priceCurrency: m.currency,
      availability: "https://schema.org/InStock",
      url: `${config.siteUrl}/?marche=${m.code}#commander`,
    })),
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  if (publicMarkets.length === 0) {
    return (
      <main className="grid min-h-screen place-items-center p-8 text-center">
        <p>La boutique est momentanément indisponible. Revenez dans quelques minutes.</p>
      </main>
    );
  }

  return (
    <MarketProvider markets={publicMarkets}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <ViewContent />
      <SiteHeader />

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="grid-bg absolute inset-0" />
          <div aria-hidden className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-violet/25 blur-[120px]" />
          <div aria-hidden className="absolute -left-40 top-60 h-[380px] w-[380px] rounded-full bg-mint/10 blur-[120px]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 md:gap-12 pb-16 pt-6 md:grid-cols-[1.15fr_0.85fr] md:pb-28 md:pt-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-mint/30 bg-mint/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-mint">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" /> Nouvelle édition 2027
              </p>
              <h1 className="mt-4 text-[2.25rem] font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
                Transformez Internet en <span className="text-gradient">opportunité.</span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed sm:text-lg text-white/75">
                Découvrez les méthodes, compétences et outils pour apprendre à générer des revenus sur Internet en 2027, même en
                partant de zéro.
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
                  Obtenir mon guide <Icon name="arrow" />
                </a>
                <p className="text-sm text-white/65">
                  Prix de lancement <MarketPrice className="font-semibold text-white" />
                  <br />
                  Ebook PDF · envoi immédiat par email
                </p>
              </div>
            </div>
            <BookMockup className="order-first mx-auto w-[30%] max-w-[340px] md:order-none md:w-full" />
          </div>
        </section>

        {/* POUR QUI */}
        <section className="border-y border-white/5 bg-navy-900/60">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[0.8fr_1.2fr] md:py-20">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">Pour qui ?</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Un guide pour passer de l&apos;idée au premier test réel</h2>
              <p className="mt-4 text-white/70">
                Pensé pour le Sénégal, l&apos;Afrique francophone et la diaspora en Europe, avec une règle simple :
                valider avant d&apos;investir.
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
          </div>
        </section>

        {/* PROGRAMME */}
        <section id="programme" className="mx-auto max-w-6xl px-4 py-20 md:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-mint">Le programme</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">15 chapitres, de la première idée au plan d&apos;action</h2>
            <p className="mt-4 text-white/70">Chaque chapitre suit la même progression en 4 pages :</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {CHAPTER_STRUCTURE.map((s, i) => (
                <span key={s} className="rounded-full border border-white/15 px-3 py-1 text-sm text-white/80">
                  <span className="mr-1.5 text-mint">{i + 1}.</span>
                  {s}
                </span>
              ))}
            </div>
          </div>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CHAPTERS.map((c) => (
              <li
                key={c.n}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-navy-800/70 to-navy-900 p-6 transition hover:border-violet/50"
              >
                <span aria-hidden className="absolute -right-3 -top-6 font-display text-8xl font-bold text-white/[0.04] transition group-hover:text-violet/10">
                  {c.n}
                </span>
                <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-violet/20 font-display font-bold text-violet-400">{c.n}</span>
                <h3 className="mt-4 text-lg font-bold leading-snug">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{c.subtitle}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* APERÇU */}
        <section id="apercu" className="border-y border-white/5 bg-navy-900/60">
          <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-widest text-mint">Aperçu</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Feuilletez quelques pages</h2>
              <p className="mt-4 text-white/70">Des pages réelles du guide. Touchez une page pour l&apos;agrandir.</p>
            </div>
            <div className="mt-12">
              <Gallery pages={PREVIEWS} />
            </div>
          </div>
        </section>

        {/* BONUS */}
        <section id="bonus" className="mx-auto max-w-6xl px-4 py-20 md:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-mint">Inclus dans le guide</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">8 ressources prêtes à l&apos;emploi</h2>
            <p className="mt-4 text-white/70">Pas seulement de la lecture : des outils à copier, remplir et utiliser dès aujourd&apos;hui.</p>
          </div>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BONUSES.map((b) => (
              <li key={b.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet to-violet-600 text-white shadow-lg shadow-violet/30">
                  <Icon name={b.icon} />
                </span>
                <h3 className="mt-4 font-bold leading-snug">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{b.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* AUTEUR */}
        <section id="auteur" className="border-y border-white/5 bg-navy-900/60">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-[0.75fr_1.25fr] md:py-24">
            <div className="relative mx-auto w-full max-w-[340px]">
              <div aria-hidden className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-violet/40 to-mint/20 blur-2xl" />
              <Image
                src="/formation/mbagnick-seck.jpg"
                alt="Mbagnick Seck, fondateur de Blinky Academy"
                width={500}
                height={888}
                sizes="(min-width: 768px) 340px, 80vw"
                className="relative aspect-[4/5] w-full rounded-[1.75rem] border border-white/10 object-cover object-top"
              />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-mint">Qui est derrière ce guide</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Mbagnick Seck</h2>
              <p className="mt-1 font-medium text-violet-400">Fondateur de Blinky Academy · E-commerçant et entrepreneur digital</p>
              <div className="mt-6 space-y-4 text-white/75">
                <p>
                  Je vends en ligne depuis plusieurs années avec mon équipe : publicité, confirmation des commandes, suivi client et
                  livraison. Avant le e-commerce, j&apos;ai connu l&apos;échec dans le commerce physique. C&apos;est en changeant de modèle
                  que tout a changé.
                </p>
                <p>
                  DIGITAL CASH 2027 rassemble ce que j&apos;applique sur le terrain : choisir une activité réaliste, la tester avec un petit
                  budget, trouver ses premiers clients et utiliser l&apos;IA pour avancer plus vite. Sans promesse de revenus, avec une méthode.
                </p>
              </div>
              <ul className="mt-8 grid grid-cols-3 gap-3 text-center">
                {AUTHOR_STATS.map(([k, v]) => (
                  <li key={v} className="rounded-2xl border border-white/10 bg-navy-950/60 px-3 py-4">
                    <p className="font-display text-2xl font-bold text-white sm:text-3xl">{k}</p>
                    <p className="mt-1 text-xs leading-snug text-white/60 sm:text-sm">{v}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* TARIFS + COMMANDE */}
        <section id="commander" className="relative overflow-hidden border-y border-white/5 bg-navy-900">
          <div aria-hidden className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-violet/20 blur-[120px]" />
          <div className="relative mx-auto max-w-6xl px-4 py-20 md:py-28">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-widest text-mint">Commander</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Obtenez DIGITAL CASH 2027</h2>
              <p className="mt-4 text-white/70">Choisissez votre marché, indiquez votre email, puis réglez sur la page sécurisée de notre prestataire.</p>
            </div>
            <div className="mt-12">
              <Checkout storeReady={isSupabaseConfigured() || isDirectChariow()} promos={isSupabaseConfigured()} testMode={config.paymentMode === "test"} />
            </div>
          </div>
        </section>

        {/* NOUVEAU GUIDE : L'IA DU COMMERÇANT */}
        <section id="guide-ia" className="mx-auto max-w-6xl px-4 pt-20 md:pt-28">
          <div className="grid items-center gap-8 overflow-hidden rounded-3xl border border-mint/25 bg-gradient-to-br from-navy-800 to-navy-950 p-6 sm:p-10 md:grid-cols-[0.55fr_1.45fr]">
            <Image
              src="/ia-commercant/couverture.webp"
              alt="Couverture du guide L'IA du commerçant"
              width={700}
              height={991}
              sizes="(min-width: 768px) 260px, 50vw"
              className="mx-auto w-1/2 max-w-[260px] -rotate-2 rounded-xl border border-white/10 shadow-2xl shadow-black/60 md:w-full"
            />
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-mint/30 bg-mint/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-mint">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" /> Nouveau · Pour ceux qui vendent déjà
              </p>
              <h2 className="mt-4 text-3xl font-bold sm:text-4xl">L&apos;IA du commerçant</h2>
              <p className="mt-3 text-white/75">
                100 instructions prêtes à copier pour vos photos produits, vos pubs, vos vidéos et vos réponses WhatsApp. Différent des
                prompts de DIGITAL CASH 2027 : ici, tout est pensé pour faire tourner une boutique en ligne au quotidien.
              </p>
              <ul className="mt-5 grid gap-2 text-sm text-white/80 sm:grid-cols-2">
                {["Photos de téléphone → photos de boutique", "Réponses WhatsApp qui font avancer la vente", "Textes de pub et scripts vidéo", "Clients difficiles et promos des fêtes"].map((t) => (
                  <li key={t} className="flex gap-2">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                    {t}
                  </li>
                ))}
              </ul>
              <a
                href="/ia-commercant"
                className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-mint px-7 py-3.5 font-bold text-navy shadow-xl shadow-mint/20 transition hover:-translate-y-0.5"
              >
                Découvrir le guide <Icon name="arrow" />
              </a>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-4 py-20 md:py-28">
          <p className="text-center text-sm font-semibold uppercase tracking-widest text-mint">FAQ</p>
          <h2 className="mt-3 text-center text-3xl font-bold sm:text-4xl">Vos questions</h2>
          <div className="mt-10 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.02]">
            {FAQ.map((f) => (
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

        {/* CTA FINAL */}
        <section className="mx-auto max-w-6xl px-4 pb-24">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet to-violet-600 px-6 py-14 text-center sm:px-12">
            <div aria-hidden className="grid-bg absolute inset-0 opacity-40" />
            <h2 className="relative text-3xl font-bold sm:text-4xl">Apprends. Applique. Évolue.</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-white/85">
              97 pages de méthode, d&apos;exemples et d&apos;outils pour lancer votre premier test en ligne, avec un plan d&apos;action jour par
              jour.
            </p>
            <a
              href="#commander"
              className="relative mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-lg font-bold text-navy shadow-xl transition hover:-translate-y-0.5"
            >
              Obtenir mon guide · <MarketPrice />
            </a>
          </div>
        </section>
      </main>
      <StickyCta />
      <WhatsAppButton />
    </MarketProvider>
  );
}
