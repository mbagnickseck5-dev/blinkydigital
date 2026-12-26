import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { PlatformFooter } from "@/components/PlatformFooter";
import {
  BuyButton,
  CuisineViewContent,
  LaunchBanner,
  StickyBuy,
  WA_ORDER,
} from "@/components/cuisine/BuyButton";
import { Countdown } from "@/components/ia/Countdown";
import { OrderProvider } from "@/components/ia/Order";
import {
  MarketProvider,
  type PublicMarket,
} from "@/components/landing/MarketContext";
import {
  CUISINE_LAUNCH_END,
  CUISINE_MARKETS,
  CUISINE_PRODUCT,
} from "@/lib/catalog";
import { isDirectChariow } from "@/lib/config";
import { Reveal } from "@/components/ia/Reveal";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    absolute:
      "Cuisine Business 2027 — 30 petits business de cuisine avec les chiffres en FCFA | Blinky Academy",
  },
  description:
    "30 petits business de cuisine à lancer depuis chez toi : la recette, ce qu'il faut acheter, le coût de revient et le prix de vente en FCFA. Guide PDF + calculateur Excel, 2 500 FCFA.",
  alternates: { canonical: "/cuisine-business-2027" },
  openGraph: {
    title: "Cuisine Business 2027 — 30 business de cuisine avec les chiffres",
    description:
      "Recettes, coûts de revient et prix de vente en FCFA. Guide PDF + Excel, 2 500 FCFA.",
    images: [
      {
        url: "/cuisine-business-2027/og.jpg",
        width: 1200,
        height: 630,
        alt: "Cuisine Business 2027 — Blinky Academy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/cuisine-business-2027/og.jpg"],
  },
};

const GOLD = "text-[#D4AF37]";
const it = "font-[family-name:var(--font-serif)] font-normal italic";

const PARTS = [
  {
    emoji: "🍹",
    title: "Boissons fraîches",
    items: [
      "Bissap glacé",
      "Jus de gingembre-ananas",
      "Jus de baobab crémeux",
      "Jus de fruit de la passion",
      "Jus de tamarin (tomi)",
      "Citronnade menthe-gingembre",
      "Dêguê",
      "Yaourt maison sucré",
    ],
  },
  {
    emoji: "🍌",
    title: "Snacks à grignoter",
    items: [
      "Chips de banane plantain",
      "Chips de patate douce épicées",
      "Arachides caramélisées",
      "Pop-corn sucré coloré",
      "Box de gbofloto",
      "Cookies à la noix de coco",
      "Cake moelleux en tranches",
      "Crêpes au chocolat",
    ],
  },
  {
    emoji: "🌶️",
    title: "Épices, sauces et conserves",
    items: [
      "Piment à l'huile",
      "Épices naturelles maison",
      "Pâte d'arachide maison",
      "Sauce tomate pimentée",
      "Confiture ananas-papaye",
      "Sirop de bissap-gingembre",
    ],
  },
  {
    emoji: "🍱",
    title: "Repas, traiteur et événements",
    items: [
      "Samoussas à la viande",
      "Brochettes de bœuf",
      "Lunch box bureau",
      "Sauce graine en pots",
      "Bouillie de mil du matin",
      "Sandwichs poulet-crudités",
      "Plateau de petits fours salés",
      "Cupcakes décorés",
    ],
  },
];

const INCLUDED = [
  [
    "30 fiches business",
    "Recette pas à pas, liste des achats avec les prix, coût par unité, prix de vente conseillé, bénéfice du lot.",
  ],
  [
    "La méthode de calcul",
    "Comment calculer ton prix sans oublier le gaz, les sachets, les pertes et le transport.",
  ],
  [
    "Hygiène et emballage",
    "Les règles de base pour inspirer confiance et vendre plus cher.",
  ],
  [
    "5 messages WhatsApp prêts",
    "Pour lancer ton produit, faire goûter, prendre les commandes et démarcher les bureaux.",
  ],
  [
    "Un plan de 7 jours",
    "Pour lancer ton premier produit en une semaine, avec un seul petit lot.",
  ],
  [
    "Bonus : calculateur Excel",
    "Tu entres tes prix, il calcule ton coût, ton prix minimum et ton bénéfice. Avec un suivi des ventes.",
  ],
];

const FAQ = [
  [
    "Comment je reçois le guide ?",
    "Juste après le paiement, tu reçois le guide PDF et le fichier Excel par e-mail. Tu peux les lire sur ton téléphone.",
  ],
  [
    "Comment je paie ?",
    "Par Mobile Money (Wave, Orange Money…) ou carte bancaire, selon ton pays.",
  ],
  [
    "Les prix sont-ils exacts ?",
    "Ce sont des estimations relevées pour Abidjan, fin 2026. Ils changent selon le marché et la saison. Le guide t'apprend à refaire le calcul avec tes propres prix, et le fichier Excel le fait pour toi.",
  ],
  [
    "Je n'ai jamais cuisiné pour vendre, c'est pour moi ?",
    "Oui. Les fiches sont expliquées simplement, et plusieurs business demandent très peu de matériel : bissap, pop-corn, arachides caramélisées…",
  ],
  [
    "Est-ce que je vais forcément gagner de l'argent ?",
    "Non, personne ne peut te le promettre. Le guide te donne les recettes et les chiffres pour démarrer sans vendre à perte. Le résultat dépend de ta qualité, de ton prix et de ton travail de vente.",
  ],
];

/** Page régénérée chaque minute : le bandeau de lancement disparaît après la date de fin. */
export const revalidate = 60;

/** Prix de lancement encore en cours ? */
function launchRunning() {
  return Date.now() < new Date(CUISINE_LAUNCH_END).getTime();
}

export default function CuisineBusinessPage() {
  const launch = launchRunning();
  const markets: PublicMarket[] = CUISINE_MARKETS.map((m) => ({
    code: m.code,
    label: m.label,
    flag: m.flag,
    currency: m.currency,
    price: "2 500 FCFA",
    compareAt: null,
    value: m.amount_minor,
  }));
  return (
    <div className="accent-gold">
      <MarketProvider markets={markets}>
        <OrderProvider
          ready={isDirectChariow()}
          productName={CUISINE_PRODUCT.name}
          product="cuisine-business-2027"
          closedHint={{ label: "Commander sur WhatsApp", href: WA_ORDER }}
        >
          <div
            className={`${serif.variable} min-h-screen bg-[#0B0B0B] text-white`}
          >
            <CuisineViewContent />
            {launch && <LaunchBanner end={CUISINE_LAUNCH_END} />}

            <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0B]/90 backdrop-blur-lg">
              <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                <Link
                  href="/"
                  className="flex items-center gap-2.5"
                  aria-label="Blinky Digital — tous nos produits"
                >
                  <Image
                    src="/logo-blinky-academy.webp"
                    alt=""
                    width={34}
                    height={34}
                    className="rounded-full"
                    priority
                  />
                  <span className="hidden text-sm font-extrabold tracking-tight min-[380px]:inline">
                    Blinky Academy
                  </span>
                </Link>
                <BuyButton className="!px-5 !py-2.5 !text-sm">
                  Acheter
                </BuyButton>
              </div>
            </header>

            <main>
              {/* HERO */}
              <section className="relative overflow-hidden">
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[radial-gradient(55%_50%_at_90%_10%,rgba(212,175,55,0.22),transparent_70%),radial-gradient(45%_45%_at_0%_100%,rgba(212,175,55,0.12),transparent_70%)]"
                />
                <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-14 pt-8 md:grid-cols-[1.05fr_0.95fr] md:pb-24 md:pt-16">
                  <div>
                    <p
                      className={`text-xs font-extrabold uppercase tracking-[0.2em] ${GOLD}`}
                    >
                      Guide PDF + Excel · Édition 2027
                    </p>
                    <h1 className="mt-3 text-[2.2rem] font-extrabold leading-[1.02] sm:text-6xl">
                      30 petits business de cuisine{" "}
                      <span className={`${it} ${GOLD}`}>
                        avec les chiffres.
                      </span>
                    </h1>
                    <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/70">
                      Pour chaque business :{" "}
                      <strong className="text-white">
                        la recette, ce qu&apos;il faut acheter, le coût de
                        revient et le prix de vente en FCFA
                      </strong>
                      . Tu sais combien ça coûte et combien ça peut rapporter
                      avant de te lancer.
                    </p>
                    <div
                      id="commander"
                      className="mt-7 scroll-mt-24 rounded-3xl bg-white p-4 text-[#0B0B0B] shadow-[0_30px_80px_-30px_rgba(212,175,55,0.6)] sm:max-w-md"
                    >
                      <div className="flex items-baseline justify-between px-1 pb-1">
                        <p className="font-extrabold">Guide PDF + Excel</p>
                        <p className="text-xl font-extrabold">
                          {launch && (
                            <span className="mr-2 text-sm font-semibold text-[#0B0B0B]/40 line-through">
                              3 500
                            </span>
                          )}
                          2 500 FCFA
                        </p>
                      </div>
                      {launch && (
                        <div className="mb-3 mt-2 rounded-2xl bg-[#0B0B0B] px-3 py-2.5 text-white">
                          <p className="text-center text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
                            Le prix passe à 3 500 FCFA dans
                          </p>
                          <Countdown
                            end={CUISINE_LAUNCH_END}
                            className="mt-2 justify-center [&>div]:min-w-[56px] [&>div]:py-1.5"
                          />
                        </div>
                      )}
                      <BuyButton className="w-full">
                        Acheter maintenant
                      </BuyButton>
                      <p className="px-1 pt-3 text-xs text-[#0B0B0B]/55">
                        ⚡ Accès immédiat : le guide et l&apos;Excel arrivent
                        par e-mail juste après le paiement (Mobile Money ou
                        carte). Un souci ?{" "}
                        <a
                          href={WA_ORDER}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold underline"
                        >
                          Commande sur WhatsApp
                        </a>
                        .
                      </p>
                    </div>
                    <a
                      href="/cuisine-business-2027/extrait-gratuit-cuisine-business-2027.pdf"
                      className="mt-4 inline-block text-sm font-semibold text-white/70 underline-offset-4 hover:text-white hover:underline"
                    >
                      Lire l&apos;extrait gratuit (3 fiches)
                    </a>
                  </div>
                  <div className="relative mx-auto w-full max-w-md">
                    <Image
                      src="/cuisine-business-2027/vignette.webp"
                      alt="Couverture et fiche du guide Cuisine Business 2027"
                      width={800}
                      height={800}
                      priority
                      className="rounded-3xl shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
                    />
                  </div>
                </div>
              </section>

              {/* EXEMPLE DE FICHE */}
              <section className="border-y border-white/10 bg-[#121110]">
                <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
                  <Reveal>
                    <p
                      className={`text-xs font-extrabold uppercase tracking-[0.2em] ${GOLD}`}
                    >
                      Exemple : la fiche n°1
                    </p>
                    <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                      Le bissap glacé,{" "}
                      <span className={`${it} ${GOLD}`}>en chiffres</span>
                    </h2>
                    <div className="mt-6 grid grid-cols-2 gap-3">
                      {[
                        ["5 650 F", "budget pour 30 bouteilles"],
                        ["190 F", "coût par bouteille"],
                        ["300 F", "prix de vente conseillé"],
                        ["3 350 F", "bénéfice si tout est vendu"],
                      ].map(([v, l], i) => (
                        <div
                          key={l}
                          className={`rounded-2xl p-4 ${i === 3 ? "bg-[#D4AF37] text-[#0B0B0B]" : "bg-white/[0.06] ring-1 ring-white/10"}`}
                        >
                          <p className="text-2xl font-extrabold">{v}</p>
                          <p
                            className={`text-xs ${i === 3 ? "text-[#0B0B0B]/70" : "text-white/55"}`}
                          >
                            {l}
                          </p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 text-xs text-white/45">
                      Prix estimés à Abidjan, fin 2026, avant ton temps de
                      travail et ton transport. À vérifier dans ton marché.
                    </p>
                  </Reveal>
                  <Reveal delay={100}>
                    <Image
                      src="/cuisine-business-2027/page-07.webp"
                      alt="Page du guide : la fiche du bissap glacé"
                      width={760}
                      height={1075}
                      className="mx-auto w-full max-w-sm rounded-xl shadow-2xl ring-1 ring-white/10"
                    />
                  </Reveal>
                </div>
              </section>

              {/* LES 30 BUSINESS */}
              <section className="mx-auto max-w-6xl px-4 py-16">
                <Reveal>
                  <h2 className="text-3xl font-extrabold sm:text-4xl">
                    Les <span className={`${it} ${GOLD}`}>30 business</span> du
                    guide
                  </h2>
                  <p className="mt-2 text-white/60">
                    Budgets de départ à partir de 4 400 FCFA.
                  </p>
                </Reveal>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {PARTS.map((p, i) => (
                    <Reveal key={p.title} delay={i * 60}>
                      <div className="h-full rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10">
                        <p className="text-lg font-extrabold">
                          <span className="mr-2">{p.emoji}</span>
                          {p.title}
                        </p>
                        <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1.5 text-sm text-white/70 min-[420px]:grid-cols-2">
                          {p.items.map((x) => (
                            <li key={x}>• {x}</li>
                          ))}
                        </ul>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </section>

              {/* CE QUE TU REÇOIS */}
              <section className="border-y border-white/10 bg-[#121110]">
                <div className="mx-auto max-w-6xl px-4 py-16">
                  <Reveal>
                    <h2 className="text-3xl font-extrabold sm:text-4xl">
                      Ce que tu <span className={`${it} ${GOLD}`}>reçois</span>
                    </h2>
                  </Reveal>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {INCLUDED.map(([t, d], i) => (
                      <Reveal key={t} delay={i * 50}>
                        <div className="h-full rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
                          <p className={`font-extrabold ${GOLD}`}>{t}</p>
                          <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                            {d}
                          </p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </section>

              {/* FAQ */}
              <section className="mx-auto max-w-3xl px-4 py-16">
                <h2 className="text-3xl font-extrabold sm:text-4xl">
                  Questions fréquentes
                </h2>
                <div className="mt-6 divide-y divide-white/10">
                  {FAQ.map(([q, a]) => (
                    <details key={q} className="group py-4">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                        {q}
                        <span
                          className={`${GOLD} transition group-open:rotate-45`}
                        >
                          +
                        </span>
                      </summary>
                      <p className="mt-2 text-sm leading-relaxed text-white/65">
                        {a}
                      </p>
                    </details>
                  ))}
                </div>
              </section>

              {/* CTA FINAL */}
              <section className="px-4 pb-20">
                <div className="mx-auto max-w-4xl rounded-[2rem] bg-[#D4AF37] px-6 py-12 text-center text-[#0B0B0B]">
                  <h2 className="text-3xl font-extrabold sm:text-5xl">
                    Choisis ton business{" "}
                    <span className={it}>cette semaine.</span>
                  </h2>
                  <p className="mx-auto mt-3 max-w-xl text-[#0B0B0B]/75">
                    30 fiches, 42 pages et le calculateur Excel, pour 2 500
                    FCFA.
                  </p>
                  <p className="mx-auto mt-3 max-w-xl text-sm font-semibold text-[#0B0B0B]/80">
                    Ramadan commence début février 2027 : jus, bouillies et
                    beignets s&apos;y vendent bien. C&apos;est maintenant
                    qu&apos;il faut tester tes recettes et tes prix.
                  </p>
                  {launch && (
                    <p className="mt-4 text-sm font-extrabold">
                      Prix de lancement : fin dans{" "}
                      <Countdown end={CUISINE_LAUNCH_END} compact />, ensuite 3
                      500 FCFA.
                    </p>
                  )}
                  <BuyButton dark className="mt-6">
                    Acheter maintenant · 2 500 FCFA
                  </BuyButton>
                </div>
              </section>
            </main>

            <PlatformFooter
              dark
              note="Cuisine Business 2027 est un guide pédagogique. Les prix et bénéfices sont des estimations et ne garantissent aucun revenu. Respecte les règles d'hygiène et les règles locales sur la vente d'aliments."
            />
            <StickyBuy end={CUISINE_LAUNCH_END} />
            <WhatsAppButton text="Bonjour, j'ai une question sur le guide « Cuisine Business 2027 »." />
          </div>
        </OrderProvider>
      </MarketProvider>
    </div>
  );
}
