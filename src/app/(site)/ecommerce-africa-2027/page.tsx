import type { Metadata } from "next";
import { DM_Serif_Display } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { PlatformFooter } from "@/components/PlatformFooter";
import { ECA_PRICE, EcaBuyButton, EcaStickyBuy, EcaViewContent, WA_ECA, WA_ECA_BUSINESS } from "@/components/eca/Buy";
import { OrderProvider } from "@/components/ia/Order";
import { Reveal } from "@/components/ia/Reveal";
import { MarketProvider, type PublicMarket } from "@/components/landing/MarketContext";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import { ECA_MARKETS, ECA_PRODUCT } from "@/lib/catalog";
import { isEcaReady } from "@/lib/config";

const serif = DM_Serif_Display({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  title: { absolute: "E-COMMERCE AFRICA 2027 — La méthode complète du e-commerce africain | Blinky Academy" },
  description:
    "Ebook de 147 pages et 10 bonus pour lancer, gérer et développer une boutique en ligne en Afrique francophone : produit, fournisseurs, marge, Shopify, IA, pubs Meta, confirmation, livraison. 7 900 FCFA.",
  alternates: { canonical: "/ecommerce-africa-2027" },
  openGraph: {
    title: "E-COMMERCE AFRICA 2027 — Blinky Academy",
    description: "15 modules, 147 pages, 10 bonus prêts à l'emploi (Excel, scripts, prompts). 7 900 FCFA.",
    images: [{ url: "/ecommerce-africa-2027/og.jpg", width: 1200, height: 630, alt: "E-COMMERCE AFRICA 2027 — Blinky Academy" }],
  },
  twitter: { card: "summary_large_image", images: ["/ecommerce-africa-2027/og.jpg"] },
};

const GOLD = "text-[#E8C979]";
const sf = "font-[family-name:var(--font-serif)]! font-normal! tracking-normal!";

const PROBLEMS = [
  ["Des commandes… mais pas d'argent", "Tu reçois des commandes, mais entre la pub, la livraison et les colis refusés, il ne reste presque rien à la fin du mois."],
  ["Du stock qui dort", "Tu as acheté un produit « qui marche sur TikTok », et les cartons sont toujours dans ta chambre."],
  ["Des pubs qui brûlent ton budget", "Tu boostes, tu changes tout chaque jour, et tu ne sais jamais si une campagne est rentable."],
  ["Des colis refusés à la porte", "Le client ne répond plus, n'a pas l'argent, ou dit qu'il n'a jamais commandé."],
];

const STEPS = [
  ["Comprendre", "Le marché, la niche, le produit", "Modules 1 à 3"],
  ["Préparer", "Fournisseur, import, prix et marge", "Modules 4 à 6"],
  ["Lancer", "Shopify, IA, pubs Meta, vidéos", "Modules 7 à 10"],
  ["Opérer", "Confirmation, livraison, finances", "Modules 11 à 13"],
  ["Grandir", "Scaling et plan d'action 30 jours", "Modules 14 et 15"],
];

const BENEFITS = [
  ["Choisir un produit avec des données", "Bibliothèque publicitaire Meta, TikTok Creative Center, grille de score et protocole de test avant d'acheter du stock."],
  ["Savoir ce que tu gagnes vraiment", "Marge nette par commande livrée, CPA max, ROAS de seuil : les calculs que 9 débutants sur 10 ne font pas."],
  ["Une boutique pensée pour le COD", "Shopify, formulaire de commande court, mobile d'abord, éléments de confiance, pixel bien installé."],
  ["Des pubs pilotées avec des règles", "Structure de test, lecture des chiffres, quand couper, quand augmenter, sans décider sur un coup de tête."],
  ["Moins de colis refusés", "Scripts d'appel et WhatsApp, relances, acompte pour les régions, réconciliation des livreurs chaque soir."],
  ["L'IA comme équipe marketing", "ChatGPT, Claude, Canva et Higgsfield pour tes fiches produits, tes visuels et tes scripts vidéo."],
];

const MODULES = [
  ["Comprendre le e-commerce en Afrique", "Le chemin d'une commande, les modèles économiques, le vrai coût du paiement à la livraison."],
  ["Choisir sa niche", "Analyse de marché, besoins réels, concurrence, grille de validation, positionnement."],
  ["Recherche de produits", "10 critères, bibliothèque Meta, TikTok Creative Center, tendances, test produit."],
  ["Recherche de fournisseurs", "Local, Alibaba, AliExpress, grossistes, négociation, contrôle qualité, arnaques."],
  ["Importation et approvisionnement", "Aérien ou maritime, coût rendu réel, point de commande, gestion des risques."],
  ["Prix de vente et rentabilité", "Marge nette, CPA max, seuil de rentabilité, ROAS, refus et retours, exemples chiffrés."],
  ["Créer une boutique Shopify", "Nom, configuration, fiches produits, formulaire COD, paiement mobile, suivi des conversions."],
  ["L'IA appliquée au e-commerce", "ChatGPT, Claude, Canva, Higgsfield : visuels, fiches, scripts, automatisation."],
  ["Facebook et Instagram Ads", "Business Manager, pixel, objectifs, ABO et CBO, tests, analyse, scaling."],
  ["Créer des publicités vidéo", "UGC, avatars IA, accroches, storytelling, démonstrations, montage TikTok et Reels."],
  ["Confirmation des commandes", "WhatsApp Business, scripts d'appel, objections, relances, moins d'annulations."],
  ["Livraison et logistique", "Livreurs, zones, livraison nationale, encaissements, retours."],
  ["Gestion financière et opérationnelle", "Stock, suivi quotidien, bénéfice, trésorerie, séparation perso / pro, équipe."],
  ["Développement et scaling", "Budget par paliers, recrutement, automatisation, nouveaux pays, fidélisation."],
  ["Plan d'action sur 30 jours", "Une tâche par jour, des indicateurs, deux points de décision chiffrés."],
];

const BONUSES = [
  ["50 idées de produits à étudier", "PDF"],
  ["100 prompts IA e-commerce", "PDF"],
  ["30 scripts publicitaires vidéo", "PDF"],
  ["Calculateur de rentabilité", "Excel"],
  ["Tableau de gestion du stock", "Excel"],
  ["Suivi des commandes et livraisons", "Excel"],
  ["Suivi des dépenses Meta Ads", "Excel"],
  ["Scripts de confirmation téléphone et WhatsApp", "PDF"],
  ["Checklist de lancement Shopify", "PDF"],
  ["Planificateur e-commerce 30 jours", "Excel + PDF"],
];

const PREVIEWS = [
  ["page-003.webp", "Le sommaire des 15 modules"],
  ["page-060.webp", "Module 6 : le calcul complet d'une commande livrée"],
  ["page-032.webp", "Module 3 : les critères d'un bon produit"],
  ["page-106.webp", "Module 11 : le script de confirmation"],
  ["page-136.webp", "Module 15 : le plan d'action jour par jour"],
];

const FAQ = [
  ["Qu'est-ce que je reçois exactement ?", "Un ebook PDF de 147 pages (15 modules) et 10 bonus : 5 fichiers Excel avec formules automatiques (calculateur de rentabilité, stock, commandes et livraisons, dépenses Meta Ads, planificateur 30 jours) et 5 PDF (50 idées de produits, 100 prompts IA, 30 scripts publicitaires, scripts de confirmation, checklist Shopify)."],
  ["Comment je reçois les fichiers ?", "Juste après la confirmation du paiement, tu reçois un e-mail avec l'accès au pack complet. Pense à vérifier tes spams. Les fichiers se lisent sur téléphone et sur ordinateur ; les fichiers Excel s'ouvrent aussi dans Google Sheets."],
  ["Comment je paie ?", "Sur la page de paiement sécurisée de notre prestataire : Mobile Money (Wave, Orange Money… selon ton pays) ou carte bancaire. Nous ne voyons pas tes données bancaires."],
  ["Je débute complètement, c'est pour moi ?", "Oui. Le guide part de zéro, dans l'ordre où une boutique se construit, avec des exercices et une checklist à chaque module. Si tu as déjà une boutique, les modules 6, 9, 11 et 12 t'aideront à retrouver ta marge."],
  ["Est-ce que je vais forcément gagner de l'argent ?", "Non. Personne ne peut te le garantir. Le e-commerce comporte des risques réels (stock invendu, pubs non rentables, colis refusés). La méthode t'apprend à les réduire en mesurant avant de dépenser. Les études de cas du guide sont des simulations pédagogiques, signalées comme telles."],
  ["C'est adapté à mon pays ?", "Le guide est écrit pour l'Afrique francophone : Sénégal, Côte d'Ivoire, Cameroun, Bénin, Togo, Burkina Faso et pays voisins, avec des exemples en FCFA. Les prix des outils et des transporteurs changent : le guide indique où les vérifier."],
  ["C'est quoi l'offre Business ?", "Une offre avec tutoriels vidéo, groupe privé et accompagnement collectif. Elle n'est pas encore ouverte : nous l'ouvrirons seulement quand ces contenus seront réellement disponibles. Tu peux demander à être prévenu sur WhatsApp."],
  ["Je n'ai pas reçu mon e-mail, je fais comment ?", "Écris-nous sur WhatsApp avec l'adresse e-mail utilisée lors du paiement : nous vérifions et nous te renvoyons l'accès."],
];

export default function EcommerceAfrica2027Page() {
  const markets: PublicMarket[] = ECA_MARKETS.map((m) => ({
    code: m.code,
    label: m.label,
    flag: m.flag,
    currency: m.currency,
    price: ECA_PRICE,
    compareAt: null,
    value: m.amount_minor,
  }));
  return (
    <div className="accent-gold">
      <MarketProvider markets={markets}>
        <OrderProvider
          ready={isEcaReady()}
          productName={ECA_PRODUCT.name}
          product="ecommerce-africa-2027"
          closedHint={{ label: "Commander sur WhatsApp", href: WA_ECA }}
        >
          <div className={`${serif.variable} min-h-screen bg-[#0B0B0C] text-white`}>
            <EcaViewContent />

            <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0C]/90 backdrop-blur-lg">
              <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                <Link href="/" className="flex items-center gap-2.5" aria-label="Blinky Academy — tous nos produits">
                  <Image src="/logo-blinky-academy.webp" alt="" width={34} height={34} className="rounded-full" priority />
                  <span className="hidden text-sm font-extrabold tracking-tight min-[380px]:inline">Blinky Academy</span>
                </Link>
                <EcaBuyButton className="!px-5 !py-2.5 !text-sm">Commander</EcaBuyButton>
              </div>
            </header>

            <main>
              {/* HERO */}
              <section className="relative overflow-hidden">
                <div aria-hidden className="absolute inset-0 bg-[radial-gradient(55%_50%_at_85%_10%,rgba(201,162,75,0.25),transparent_70%),radial-gradient(45%_45%_at_0%_100%,rgba(201,162,75,0.12),transparent_70%)]" />
                <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-14 pt-8 md:grid-cols-[1.05fr_0.95fr] md:pb-24 md:pt-16">
                  <div>
                    <p className={`text-xs font-extrabold uppercase tracking-[0.22em] ${GOLD}`}>Blinky Academy · Ebook + 10 bonus · Édition 2027</p>
                    <h1 className={`${sf} mt-3 text-[2.6rem] leading-[1.02] sm:text-7xl`}>
                      E-COMMERCE <span className={GOLD}>AFRICA</span> 2027
                    </h1>
                    <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/75">
                      La méthode complète pour <strong className="text-white">lancer, gérer et développer une boutique en ligne</strong> adaptée aux réalités africaines : paiement à la livraison, WhatsApp, livreurs, pubs Meta et vraie rentabilité.
                    </p>
                    <div id="commander" className="mt-7 scroll-mt-24 rounded-3xl bg-[#F4EDE1] p-4 text-[#0B0B0C] shadow-[0_30px_80px_-30px_rgba(201,162,75,0.6)] sm:max-w-md">
                      <div className="flex items-baseline justify-between px-1">
                        <p className="font-extrabold">Offre Standard</p>
                        <p className="text-2xl font-extrabold">{ECA_PRICE}</p>
                      </div>
                      <p className="px-1 pb-3 pt-1 text-sm text-[#0B0B0C]/65">Ebook 147 pages · 15 modules · 10 bonus (5 Excel + 5 PDF)</p>
                      <EcaBuyButton className="w-full">Je veux la méthode</EcaBuyButton>
                      <p className="px-1 pt-3 text-xs text-[#0B0B0C]/60">
                        ⚡ Accès immédiat par e-mail après le paiement (Mobile Money ou carte). Une question ?{" "}
                        <a href={WA_ECA} target="_blank" rel="noopener noreferrer" className="font-semibold underline">WhatsApp</a>.
                      </p>
                    </div>
                    <a href="/ecommerce-africa-2027/extrait-gratuit-ecommerce-africa-2027.pdf" className="mt-4 inline-block text-sm font-semibold text-white/70 underline-offset-4 hover:text-white hover:underline">
                      Lire l&apos;extrait gratuit (31 pages, modules 1 et 6)
                    </a>
                  </div>
                  <div className="relative mx-auto w-full max-w-md">
                    <Image src="/ecommerce-africa-2027/vignette.webp" alt="L'ebook E-COMMERCE AFRICA 2027 en 3D" width={800} height={800} priority className="rounded-3xl shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10" />
                  </div>
                </div>
              </section>

              {/* PROBLÈME */}
              <section className="border-y border-white/10 bg-[#121110]">
                <div className="mx-auto max-w-6xl px-4 py-16">
                  <Reveal>
                    <h2 className={`${sf} text-3xl sm:text-5xl`}>Vendre en ligne en Afrique, <span className={GOLD}>ce n&apos;est pas copier les vidéos américaines.</span></h2>
                    <p className="mt-3 max-w-2xl text-white/65">Ici, le client paie à la livraison, veut parler sur WhatsApp, donne un repère au lieu d&apos;une adresse, et refuse parfois le colis. Si tu te reconnais :</p>
                  </Reveal>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    {PROBLEMS.map(([t, d], i) => (
                      <Reveal key={t} delay={i * 50}>
                        <div className="h-full rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
                          <p className="font-extrabold">{t}</p>
                          <p className="mt-1.5 text-sm leading-relaxed text-white/65">{d}</p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </section>

              {/* MÉTHODE */}
              <section className="mx-auto max-w-6xl px-4 py-16">
                <Reveal>
                  <p className={`text-xs font-extrabold uppercase tracking-[0.22em] ${GOLD}`}>La méthode</p>
                  <h2 className={`${sf} mt-2 text-3xl sm:text-5xl`}>5 étapes, <span className={GOLD}>dans l&apos;ordre de la vraie vie</span></h2>
                </Reveal>
                <div className="mt-8 grid gap-3 sm:grid-cols-5">
                  {STEPS.map(([t, d, m], i) => (
                    <Reveal key={t} delay={i * 50}>
                      <div className="h-full rounded-2xl bg-[#17171A] p-5 ring-1 ring-[#C9A24B]/30">
                        <p className={`${sf} text-3xl ${GOLD}`}>{i + 1}</p>
                        <p className="mt-1 font-extrabold">{t}</p>
                        <p className="mt-1 text-sm text-white/65">{d}</p>
                        <p className="mt-2 text-xs text-white/40">{m}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
                <p className="mt-6 max-w-2xl text-sm text-white/55">Apprends. Applique. Évolue. Chaque module se termine par des exercices à faire avec ton propre projet, une checklist et un résumé opérationnel.</p>
              </section>

              {/* BÉNÉFICES */}
              <section className="border-y border-white/10 bg-[#121110]">
                <div className="mx-auto max-w-6xl px-4 py-16">
                  <Reveal>
                    <h2 className={`${sf} text-3xl sm:text-5xl`}>Ce que tu sauras <span className={GOLD}>faire</span></h2>
                  </Reveal>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {BENEFITS.map(([t, d], i) => (
                      <Reveal key={t} delay={i * 40}>
                        <div className="h-full rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
                          <p className={`font-extrabold ${GOLD}`}>{t}</p>
                          <p className="mt-1.5 text-sm leading-relaxed text-white/65">{d}</p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </section>

              {/* APERÇU */}
              <section className="mx-auto max-w-6xl px-4 py-16">
                <Reveal>
                  <h2 className={`${sf} text-3xl sm:text-5xl`}>Aperçu <span className={GOLD}>de l&apos;intérieur</span></h2>
                  <p className="mt-2 text-white/60">Un design éditorial noir et or, lisible sur téléphone.</p>
                </Reveal>
                <div className="mt-8 flex snap-x gap-4 overflow-x-auto pb-4">
                  {PREVIEWS.map(([f, c]) => (
                    <figure key={f} className="w-60 shrink-0 snap-start sm:w-72">
                      <Image src={`/ecommerce-africa-2027/${f}`} alt={c} width={760} height={1071} className="rounded-xl ring-1 ring-white/10" />
                      <figcaption className="mt-2 text-xs text-white/55">{c}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>

              {/* 15 MODULES */}
              <section className="border-y border-white/10 bg-[#121110]">
                <div className="mx-auto max-w-6xl px-4 py-16">
                  <Reveal>
                    <h2 className={`${sf} text-3xl sm:text-5xl`}>Les <span className={GOLD}>15 modules</span></h2>
                  </Reveal>
                  <ol className="mt-8 grid gap-x-8 gap-y-1 md:grid-cols-2">
                    {MODULES.map(([t, d], i) => (
                      <li key={t} className="flex gap-4 border-b border-white/10 py-4">
                        <span className={`${sf} w-10 shrink-0 text-2xl ${GOLD}`}>{String(i + 1).padStart(2, "0")}</span>
                        <span>
                          <span className="block font-extrabold">{t}</span>
                          <span className="mt-0.5 block text-sm text-white/60">{d}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>

              {/* BONUS */}
              <section className="mx-auto max-w-6xl px-4 py-16">
                <Reveal>
                  <h2 className={`${sf} text-3xl sm:text-5xl`}><span className={GOLD}>10 bonus</span> réellement inclus</h2>
                  <p className="mt-2 max-w-2xl text-white/60">Pas des promesses : des fichiers prêts à utiliser, modifiables, que tu ouvres pendant ta lecture.</p>
                </Reveal>
                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  {BONUSES.map(([t, f], i) => (
                    <div key={t} className="flex items-center justify-between gap-4 rounded-2xl bg-white/[0.04] px-5 py-4 ring-1 ring-white/10">
                      <p className="font-bold"><span className={`mr-3 ${GOLD}`}>{String(i + 1).padStart(2, "0")}</span>{t}</p>
                      <span className="shrink-0 rounded-full border border-[#C9A24B]/50 px-3 py-1 text-xs font-bold text-[#E8C979]">{f}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* AUTEUR */}
              <section className="border-y border-white/10 bg-[#F4EDE1] text-[#0B0B0C]">
                <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-[0.6fr_1.4fr]">
                  <Image src="/logo-blinky-academy.webp" alt="Logo Blinky Academy" width={260} height={260} className="mx-auto rounded-full bg-[#0B0B0C] p-4" />
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#9A7428]">Qui est derrière la méthode</p>
                    <h2 className={`${sf} mt-2 text-3xl sm:text-5xl`}>Mbagnick Seck &amp; Blinky Academy</h2>
                    <p className="mt-4 leading-relaxed text-[#0B0B0C]/75">
                      Entrepreneur du commerce en ligne au Sénégal et au Maroc, Mbagnick gère au quotidien des boutiques (Dakar Trend, Morocco Trend), une agence qui crée des sites pour des commerçants (Blinky Agence) et Blinky Academy, qui forme au e-commerce. Depuis août 2026, l&apos;une de ses boutiques Shopify a dépassé 1 500 commandes et 20 millions FCFA de chiffre d&apos;affaires (données Shopify arrondies ; du chiffre d&apos;affaires, pas du bénéfice).
                    </p>
                    <p className="mt-3 leading-relaxed text-[#0B0B0C]/75">
                      Cette méthode reprend ce qui se vit vraiment sur le terrain : confirmer, livrer, encaisser, et savoir chaque soir combien on a gagné.
                    </p>
                  </div>
                </div>
              </section>

              {/* OFFRES */}
              <section className="mx-auto max-w-5xl px-4 py-16">
                <Reveal>
                  <h2 className={`${sf} text-center text-3xl sm:text-5xl`}>Choisis <span className={GOLD}>ton offre</span></h2>
                </Reveal>
                <div className="mt-10 grid gap-5 md:grid-cols-2">
                  <div className="rounded-3xl bg-[#F4EDE1] p-7 text-[#0B0B0C] ring-2 ring-[#C9A24B]">
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#9A7428]">Disponible</p>
                    <p className={`${sf} mt-1 text-3xl`}>Standard</p>
                    <p className="mt-2 text-4xl font-extrabold">{ECA_PRICE}</p>
                    <ul className="mt-5 space-y-2 text-sm">
                      {["Ebook complet de 147 pages (PDF + version Word)", "Les 10 bonus", "5 fichiers Excel à formules automatiques", "Téléchargement immédiat après paiement", "Support par WhatsApp"].map((x) => (
                        <li key={x} className="flex gap-2"><span className="text-[#9A7428]">✓</span>{x}</li>
                      ))}
                    </ul>
                    <EcaBuyButton dark className="mt-6 w-full">Commander · {ECA_PRICE}</EcaBuyButton>
                  </div>
                  <div className="rounded-3xl bg-white/[0.04] p-7 ring-1 ring-white/15">
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/50">Bientôt</p>
                    <p className={`${sf} mt-1 text-3xl`}>Business</p>
                    <p className="mt-2 text-4xl font-extrabold text-white/60">19 900 FCFA</p>
                    <ul className="mt-5 space-y-2 text-sm text-white/70">
                      {["Tout le pack Standard", "Tutoriels vidéo", "Groupe privé", "Accompagnement collectif"].map((x) => (
                        <li key={x} className="flex gap-2"><span className={GOLD}>✓</span>{x}</li>
                      ))}
                    </ul>
                    <p className="mt-4 text-xs text-white/50">Nous ouvrirons cette offre seulement quand les vidéos, le groupe et l&apos;accompagnement seront réellement prêts.</p>
                    <a href={WA_ECA_BUSINESS} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex w-full items-center justify-center rounded-full border border-[#C9A24B]/60 px-6 py-3.5 font-bold text-[#E8C979] hover:bg-white/5">
                      Être prévenu sur WhatsApp
                    </a>
                  </div>
                </div>
              </section>

              {/* FAQ */}
              <section className="mx-auto max-w-3xl px-4 pb-16">
                <h2 className={`${sf} text-3xl sm:text-5xl`}>Questions fréquentes</h2>
                <div className="mt-6 divide-y divide-white/10">
                  {FAQ.map(([q, a]) => (
                    <details key={q} className="group py-4">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                        {q}
                        <span className={`${GOLD} transition group-open:rotate-45`}>+</span>
                      </summary>
                      <p className="mt-2 text-sm leading-relaxed text-white/65">{a}</p>
                    </details>
                  ))}
                </div>
              </section>

              {/* CTA FINAL */}
              <section className="px-4 pb-20">
                <div className="mx-auto max-w-4xl rounded-[2rem] bg-[#C9A24B] px-6 py-12 text-center text-[#0B0B0C]">
                  <h2 className={`${sf} text-3xl sm:text-5xl`}>Apprends. Applique. Évolue.</h2>
                  <p className="mx-auto mt-3 max-w-xl text-[#0B0B0C]/75">15 modules, 147 pages et 10 bonus prêts à l&apos;emploi, pour {ECA_PRICE}.</p>
                  <EcaBuyButton dark className="mt-6">Commander maintenant</EcaBuyButton>
                </div>
              </section>
            </main>

            <PlatformFooter
              dark
              note="E-COMMERCE AFRICA 2027 est un contenu de formation. Aucun revenu ni résultat n'est garanti : les résultats dépendent de ton produit, de ton marché, de ton budget et de ton travail. Les études de cas du guide sont des simulations pédagogiques."
            />
            <EcaStickyBuy />
            <WhatsAppButton text="Bonjour, j'ai une question sur E-COMMERCE AFRICA 2027." />
          </div>
        </OrderProvider>
      </MarketProvider>
    </div>
  );
}
