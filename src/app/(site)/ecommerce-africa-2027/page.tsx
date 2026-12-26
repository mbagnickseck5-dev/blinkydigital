import type { Metadata } from "next";
import { DM_Serif_Display } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { PlatformFooter } from "@/components/PlatformFooter";
import { ECA_PRICE, EcaBuyButton, EcaStickyBuy, EcaViewContent, WA_ECA, WA_ECA_BUSINESS } from "@/components/eca/Buy";
import { EcaCalcul } from "@/components/eca/Calcul";
import { OrderProvider } from "@/components/ia/Order";
import { Reveal } from "@/components/ia/Reveal";
import { MarketProvider, type PublicMarket } from "@/components/landing/MarketContext";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import { ECA_MARKETS, ECA_PRODUCT } from "@/lib/catalog";
import { isEcaReady } from "@/lib/config";

const serif = DM_Serif_Display({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  title: { absolute: "E-COMMERCE AFRICA 2027 — Construis une boutique en ligne rentable en Afrique | Blinky Academy" },
  description:
    "Ebook de 147 pages et 10 bonus (5 fichiers Excel) pour lancer une boutique en ligne rentable en Afrique francophone : produit, fournisseurs, marge, Shopify, IA, pubs Meta, confirmation, livraison. 7 900 FCFA.",
  alternates: { canonical: "/ecommerce-africa-2027" },
  openGraph: {
    title: "E-COMMERCE AFRICA 2027 — Blinky Academy",
    description: "Arrête de vendre à perte. 15 modules, 147 pages, 10 bonus prêts à l'emploi. 7 900 FCFA.",
    images: [{ url: "/ecommerce-africa-2027/og.jpg", width: 1200, height: 630, alt: "E-COMMERCE AFRICA 2027 — Blinky Academy" }],
  },
  twitter: { card: "summary_large_image", images: ["/ecommerce-africa-2027/og.jpg"] },
};

const sf = "font-[family-name:var(--font-serif)]! font-normal! tracking-normal!";
const kicker = "text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#9A7428]";

const AVANT_APRES: [string, string][] = [
  ["Tu choisis un produit parce qu'il « buzz » sur TikTok.", "Tu valides un produit avec 10 critères, la bibliothèque pub et un test à petit budget."],
  ["Tu fixes ton prix au feeling.", "Tu calcules ta marge par commande livrée, ton coût par achat max et ton seuil."],
  ["Tu boostes et tu changes tout le lendemain.", "Tu testes avec une structure claire et tu décides avec des chiffres."],
  ["Tu envoies le colis sans vraiment confirmer.", "Tu confirmes par appel et WhatsApp avec des scripts, et tu relances."],
  ["Tu ne sais pas combien tu as gagné ce mois.", "Tu suis stock, livraisons et dépenses pub dans des tableaux prêts à l'emploi."],
];

const PHASES: { titre: string; modules: [string, string][] }[] = [
  { titre: "Comprendre", modules: [["Le e-commerce en Afrique", "Le chemin d'une commande, les modèles, le vrai coût du paiement à la livraison."], ["Choisir sa niche", "Besoins réels, concurrence, grille de validation, positionnement."], ["Recherche de produits", "10 critères, bibliothèque Meta, TikTok Creative Center, test produit."]] },
  { titre: "Préparer", modules: [["Fournisseurs", "Local, Alibaba, AliExpress, grossistes, négociation, arnaques."], ["Importation", "Aérien ou maritime, coût rendu réel, point de commande."], ["Prix et rentabilité", "Marge nette, coût par achat max, seuil, ROAS, refus et retours."]] },
  { titre: "Lancer", modules: [["Boutique Shopify", "Configuration, fiches produits, formulaire COD, suivi des conversions."], ["L'IA au service de ta boutique", "ChatGPT, Claude, Canva, Higgsfield : visuels, fiches, scripts."], ["Facebook et Instagram Ads", "Pixel, objectifs, ABO/CBO, tests, analyse, scaling."], ["Publicités vidéo", "UGC, avatars IA, accroches, storytelling, montage Reels/TikTok."]] },
  { titre: "Opérer", modules: [["Confirmation des commandes", "Scripts d'appel et WhatsApp, objections, relances."], ["Livraison et logistique", "Livreurs, zones, encaissements, retours, réconciliation."], ["Gestion financière", "Stock, suivi quotidien, trésorerie, perso / pro, équipe."]] },
  { titre: "Grandir", modules: [["Développement et scaling", "Budget par paliers, recrutement, automatisation, nouveaux pays."], ["Plan d'action 30 jours", "Une tâche par jour, des indicateurs, deux points de décision."]] },
];

const OFFSETS = PHASES.map((_, i) => PHASES.slice(0, i).reduce((a, p) => a + p.modules.length, 0));

const BONUSES: [string, string, string][] = [
  ["📊", "Calculateur de rentabilité", "Excel"],
  ["📦", "Gestion du stock", "Excel"],
  ["🚚", "Suivi commandes et livraisons", "Excel"],
  ["📈", "Suivi des dépenses Meta Ads", "Excel"],
  ["🗓️", "Planificateur 30 jours", "Excel + PDF"],
  ["💡", "50 idées de produits à étudier", "PDF"],
  ["🤖", "100 prompts IA e-commerce", "PDF"],
  ["🎬", "30 scripts publicitaires vidéo", "PDF"],
  ["📞", "Scripts de confirmation", "PDF"],
  ["✅", "Checklist de lancement Shopify", "PDF"],
];

const PREVIEWS: [string, string][] = [
  ["page-060.webp", "Le calcul complet d'une commande livrée"],
  ["page-003.webp", "Le sommaire des 15 modules"],
  ["page-032.webp", "Les critères d'un bon produit"],
  ["page-106.webp", "Le script de confirmation"],
  ["page-136.webp", "Le plan d'action jour par jour"],
];

const POUR = ["Tu veux lancer ta première boutique en ligne en 2027", "Tu vends déjà mais tu ne sais pas ce qu'il te reste", "Tu vends sur WhatsApp et tu veux passer à Shopify et aux pubs", "Tu veux une méthode écrite pour l'Afrique, en FCFA"];
const PASPOUR = ["Tu cherches à gagner de l'argent sans travailler", "Tu veux un résultat garanti : personne ne peut te le promettre", "Tu n'as ni temps ni petit budget pour tester un produit"];

const FAQ: [string, string][] = [
  ["Qu'est-ce que je reçois exactement ?", "Un fichier zip avec l'ebook de 147 pages (PDF et version Word modifiable) et les 10 bonus : 5 fichiers Excel avec formules automatiques et 5 PDF."],
  ["Comment je reçois les fichiers ?", "Juste après la confirmation du paiement, tu reçois un e-mail avec l'accès au pack. Pense à vérifier tes spams. Tout se lit sur téléphone et sur ordinateur ; les Excel s'ouvrent aussi dans Google Sheets."],
  ["Comment je paie ?", "Sur la page de paiement sécurisée de notre prestataire : Wave, Orange Money, Mobile Money selon ton pays, ou carte bancaire. Nous ne voyons pas tes données bancaires."],
  ["Je débute complètement, c'est pour moi ?", "Oui. Le guide part de zéro, dans l'ordre où une boutique se construit, avec des exercices et une checklist à chaque module."],
  ["Est-ce que je vais forcément gagner de l'argent ?", "Non, personne ne peut te le garantir. Le e-commerce comporte des risques réels. La méthode t'apprend à les réduire en mesurant avant de dépenser. Les études de cas du guide sont des simulations pédagogiques."],
  ["C'est adapté à mon pays ?", "Le guide est écrit pour l'Afrique francophone (Sénégal, Côte d'Ivoire, Cameroun, Bénin, Togo, Burkina Faso…), avec des exemples en FCFA."],
  ["C'est quoi l'offre Business ?", "Une offre avec tutoriels vidéo, groupe privé et accompagnement collectif. Elle ouvrira seulement quand ces contenus seront réellement prêts."],
];

function Check({ ok = true }: { ok?: boolean }) {
  return (
    <span aria-hidden className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-black ${ok ? "bg-[#C9A24B] text-[#0B0B0C]" : "bg-[#0B0B0C]/10 text-[#0B0B0C]/50"}`}>
      {ok ? "✓" : "✕"}
    </span>
  );
}

function Reassurance({ dark = false }: { dark?: boolean }) {
  return (
    <ul className={`mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-semibold ${dark ? "text-white/70" : "text-[#0B0B0C]/60"}`}>
      <li>⚡ Accès immédiat</li>
      <li>📱 Wave · Orange Money · Mobile Money</li>
      <li>💳 Carte bancaire</li>
    </ul>
  );
}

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
        <OrderProvider ready={isEcaReady()} productName={ECA_PRODUCT.name} product="ecommerce-africa-2027" closedHint={{ label: "Commander sur WhatsApp", href: WA_ECA }}>
          <div className={`${serif.variable} min-h-screen bg-[#F7F2E8] text-[#0B0B0C]`}>
            <EcaViewContent />

            <div className="bg-[#0B0B0C] px-4 py-2 text-center text-[11px] font-bold tracking-wide text-[#E8C979] sm:text-xs">
              NOUVEAU · Édition 2027 · Ebook + 10 bonus · Accès immédiat après paiement
            </div>

            <header className="sticky top-0 z-40 border-b border-[#0B0B0C]/10 bg-[#F7F2E8]/90 backdrop-blur-lg">
              <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                <Link href="/" className="flex items-center gap-2.5" aria-label="Blinky Academy — tous nos produits">
                  <Image src="/logo-blinky-academy.webp" alt="" width={34} height={34} className="rounded-full" priority />
                  <span className="hidden text-sm font-extrabold tracking-tight min-[380px]:inline">Blinky Academy</span>
                </Link>
                <EcaBuyButton dark className="!px-5 !py-2.5 !text-sm">Commander</EcaBuyButton>
              </div>
            </header>

            <main>
              {/* HERO */}
              <section className="overflow-hidden">
                <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 pb-14 pt-6 md:grid-cols-[1.1fr_0.9fr] md:gap-10 md:pb-20 md:pt-14">
                  <div className="order-2 md:order-1">
                    <p className={kicker}>E-COMMERCE AFRICA 2027 · Blinky Academy</p>
                    <h1 className={`${sf} mt-3 text-[2.45rem] leading-[1.04] sm:text-6xl`}>
                      Arrête de vendre <em className="text-[#9A7428]">à perte.</em> Construis une boutique en ligne <span className="bg-[linear-gradient(transparent_62%,rgba(232,201,121,0.75)_62%)]">rentable</span> en Afrique.
                    </h1>
                    <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-[#0B0B0C]/70">
                      La méthode complète, du choix du produit au colis encaissé : paiement à la livraison, WhatsApp, livreurs, pubs Meta et les chiffres qui comptent vraiment.
                    </p>
                    <ul className="mt-5 grid gap-2 text-[15px] font-semibold">
                      {["147 pages, 15 modules, dans l'ordre de la vraie vie", "10 bonus dont 5 fichiers Excel qui calculent pour toi", "Exemples africains en FCFA, exercices et checklists"].map((x) => (
                        <li key={x} className="flex gap-2.5">
                          <Check />
                          {x}
                        </li>
                      ))}
                    </ul>
                    <div id="commander" className="mt-7 scroll-mt-24 sm:max-w-md">
                      <div className="flex items-end gap-3">
                        <p className="text-4xl font-extrabold">{ECA_PRICE}</p>
                        <p className="pb-1.5 text-sm text-[#0B0B0C]/55">paiement unique</p>
                      </div>
                      <EcaBuyButton dark className="mt-3 w-full !py-5 !text-lg">Je commence maintenant</EcaBuyButton>
                      <Reassurance />
                    </div>
                    <a href="/ecommerce-africa-2027/extrait-gratuit-ecommerce-africa-2027.pdf" className="mt-4 inline-block text-sm font-semibold text-[#0B0B0C]/60 underline underline-offset-4 hover:text-[#0B0B0C]">
                      Pas encore sûr ? Lis 31 pages gratuites
                    </a>
                  </div>
                  <div className="order-1 md:order-2">
                    <div className="relative mx-auto w-full max-w-[14rem] py-1 md:max-w-md">
                      <div aria-hidden className="absolute inset-8 rounded-full bg-[#C9A24B]/40 blur-3xl" />
                      <Image src="/ecommerce-africa-2027/couverture.webp" alt="Couverture de l'ebook E-COMMERCE AFRICA 2027" width={700} height={988} priority className="relative mx-auto w-[68%] -rotate-3 rounded-md shadow-[0_40px_80px_-25px_rgba(11,11,12,0.65)] md:w-[78%]" />
                      <span className="absolute right-0 top-6 rotate-6 rounded-full bg-[#0B0B0C] px-3.5 py-2 text-xs font-extrabold text-[#E8C979] shadow-lg sm:right-4">+ 10 bonus</span>
                      <span className="absolute bottom-8 left-0 -rotate-6 rounded-full bg-white px-3.5 py-2 text-xs font-extrabold shadow-lg sm:left-4">147 pages</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* CALCUL */}
              <section className="bg-white">
                <div className="mx-auto max-w-6xl px-4 py-16">
                  <Reveal>
                    <p className={kicker}>Fais le test, ça prend 10 secondes</p>
                    <h2 className={`${sf} mt-2 max-w-3xl text-3xl sm:text-5xl`}>Combien te rapporte vraiment une commande ?</h2>
                    <p className="mt-3 max-w-2xl text-[#0B0B0C]/65">
                      En Afrique, le client paie à la livraison. Chaque colis refusé te coûte la pub et le livreur, sans rien rapporter. Mets les chiffres de ta boutique :
                    </p>
                  </Reveal>
                  <div className="mt-8">
                    <EcaCalcul />
                  </div>
                  <div className="mt-8 text-center">
                    <EcaBuyButton dark>Je veux corriger ça · {ECA_PRICE}</EcaBuyButton>
                  </div>
                </div>
              </section>

              {/* AVANT / APRÈS */}
              <section className="mx-auto max-w-6xl px-4 py-16">
                <Reveal>
                  <p className={kicker}>Ce qui change</p>
                  <h2 className={`${sf} mt-2 text-3xl sm:text-5xl`}>Avant et après la méthode</h2>
                </Reveal>
                <div className="mt-8 overflow-hidden rounded-[2rem] ring-1 ring-[#0B0B0C]/10">
                  <div className="grid grid-cols-2 bg-[#0B0B0C] text-[11px] font-extrabold uppercase tracking-widest sm:text-sm">
                    <p className="px-4 py-3 text-white/60 sm:px-6">Sans méthode</p>
                    <p className="px-4 py-3 text-[#E8C979] sm:px-6">Avec la méthode</p>
                  </div>
                  {AVANT_APRES.map(([a, b]) => (
                    <div key={a} className="grid grid-cols-2 border-t border-[#0B0B0C]/10 text-[13px] leading-snug sm:text-[15px]">
                      <p className="flex gap-2 bg-white/50 px-3 py-4 text-[#0B0B0C]/55 sm:px-6">
                        <Check ok={false} />
                        {a}
                      </p>
                      <p className="flex gap-2 bg-white px-3 py-4 font-semibold sm:px-6">
                        <Check />
                        {b}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* PROGRAMME */}
              <section className="bg-[#0B0B0C] text-white">
                <div className="mx-auto max-w-6xl px-4 py-16">
                  <Reveal>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#E8C979]">Le programme</p>
                    <h2 className={`${sf} mt-2 text-3xl sm:text-5xl`}>
                      15 modules, <em className="text-[#E8C979]">5 étapes</em>
                    </h2>
                    <p className="mt-3 max-w-2xl text-white/60">Chaque module : explications, exemples africains, étude de cas, tableaux, erreurs à éviter, exercices, checklist et résumé opérationnel.</p>
                  </Reveal>
                  <div className="mt-8 grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {PHASES.map((p, i) => (
                      <details key={p.titre} open={i === 0} className="group rounded-2xl bg-white/[0.05] p-5 ring-1 ring-white/10 open:ring-[#C9A24B]/50">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                          <span>
                            <span className="text-xs font-bold text-[#E8C979]">Étape {i + 1} · {p.modules.length} modules</span>
                            <span className={`${sf} block text-2xl`}>{p.titre}</span>
                          </span>
                          <span className="text-xl text-[#E8C979] transition group-open:rotate-45">+</span>
                        </summary>
                        <ol className="mt-3 space-y-3">
                          {p.modules.map(([t, d], j) => {
                            const n = OFFSETS[i] + j + 1;
                            return (
                              <li key={t} className="flex gap-3 border-t border-white/10 pt-3">
                                <span className="w-6 shrink-0 font-extrabold text-[#E8C979]">{String(n).padStart(2, "0")}</span>
                                <span>
                                  <span className="block font-bold">{t}</span>
                                  <span className="block text-sm text-white/55">{d}</span>
                                </span>
                              </li>
                            );
                          })}
                        </ol>
                      </details>
                    ))}
                  </div>
                </div>
              </section>

              {/* APERÇU */}
              <section className="mx-auto max-w-6xl px-4 py-16">
                <Reveal>
                  <p className={kicker}>Feuillette l&apos;intérieur</p>
                  <h2 className={`${sf} mt-2 text-3xl sm:text-5xl`}>Un vrai livre, mis en page avec soin</h2>
                </Reveal>
                <div className="-mx-4 mt-8 flex snap-x gap-4 overflow-x-auto px-4 pb-4">
                  {PREVIEWS.map(([f, c]) => (
                    <figure key={f} className="w-56 shrink-0 snap-start sm:w-64">
                      <Image src={`/ecommerce-africa-2027/${f}`} alt={c} width={760} height={1071} className="rounded-xl shadow-[0_20px_40px_-20px_rgba(11,11,12,0.5)] ring-1 ring-[#0B0B0C]/10" />
                      <figcaption className="mt-2 text-xs font-semibold text-[#0B0B0C]/55">{c}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>

              {/* BONUS */}
              <section className="bg-[#EFE6D6]">
                <div className="mx-auto max-w-6xl px-4 py-16">
                  <Reveal>
                    <p className={kicker}>Inclus sans supplément</p>
                    <h2 className={`${sf} mt-2 text-3xl sm:text-5xl`}>10 bonus prêts à utiliser</h2>
                    <p className="mt-3 max-w-2xl text-[#0B0B0C]/65">Les 5 fichiers Excel font les calculs à ta place : tu remplis tes chiffres, ils te disent quoi faire.</p>
                  </Reveal>
                  <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
                    {BONUSES.map(([ic, t, f]) => (
                      <div key={t} className="flex flex-col rounded-2xl bg-white p-4 shadow-[0_10px_30px_-20px_rgba(11,11,12,0.4)]">
                        <span aria-hidden className="text-2xl">{ic}</span>
                        <p className="mt-2 flex-1 text-sm font-bold leading-snug">{t}</p>
                        <span className={`mt-3 w-fit rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${f.startsWith("Excel") ? "bg-[#0B0B0C] text-[#E8C979]" : "bg-[#0B0B0C]/10 text-[#0B0B0C]/70"}`}>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* POUR QUI */}
              <section className="mx-auto max-w-6xl px-4 py-16">
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="rounded-[2rem] bg-white p-7">
                    <h2 className={`${sf} text-3xl`}>C&apos;est pour toi si…</h2>
                    <ul className="mt-5 space-y-3">
                      {POUR.map((x) => (
                        <li key={x} className="flex gap-2.5 font-semibold">
                          <Check />
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-[2rem] bg-white/50 p-7 ring-1 ring-[#0B0B0C]/10">
                    <h2 className={`${sf} text-3xl`}>Ce n&apos;est pas pour toi si…</h2>
                    <ul className="mt-5 space-y-3">
                      {PASPOUR.map((x) => (
                        <li key={x} className="flex gap-2.5 text-[#0B0B0C]/65">
                          <Check ok={false} />
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* AUTEUR */}
              <section className="bg-white">
                <div className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-16 md:grid-cols-[0.5fr_1.5fr]">
                  <Image src="/logo-blinky-academy.webp" alt="Logo Blinky Academy" width={220} height={220} className="mx-auto w-36 rounded-full md:w-full" />
                  <div>
                    <p className={kicker}>Écrit par quelqu&apos;un qui vend</p>
                    <h2 className={`${sf} mt-2 text-3xl sm:text-4xl`}>Mbagnick Seck, Blinky Academy</h2>
                    <p className="mt-4 leading-relaxed text-[#0B0B0C]/70">
                      Entrepreneur du commerce en ligne au Sénégal et au Maroc, Mbagnick gère au quotidien ses propres boutiques, une agence qui crée des sites pour des commerçants et Blinky Academy. Cette méthode reprend ce qui se vit vraiment sur le terrain : confirmer, livrer, encaisser.
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-3 sm:max-w-md">
                      <div className="rounded-2xl bg-[#F7F2E8] p-4">
                        <p className="text-2xl font-extrabold">1 500+</p>
                        <p className="text-xs text-[#0B0B0C]/60">commandes depuis août 2026 sur l&apos;une de ses boutiques</p>
                      </div>
                      <div className="rounded-2xl bg-[#F7F2E8] p-4">
                        <p className="text-2xl font-extrabold">20 M FCFA</p>
                        <p className="text-xs text-[#0B0B0C]/60">de chiffre d&apos;affaires (pas de bénéfice), données Shopify arrondies</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* OFFRE */}
              <section id="offre" className="px-4 py-16">
                <div className="mx-auto max-w-xl">
                  <Reveal>
                    <h2 className={`${sf} text-center text-3xl sm:text-5xl`}>Tout ce que tu reçois</h2>
                  </Reveal>
                  <div className="mt-8 rounded-[2rem] bg-[#0B0B0C] p-7 text-white shadow-[0_40px_80px_-30px_rgba(11,11,12,0.7)] ring-2 ring-[#C9A24B] sm:p-9">
                    <div className="flex items-center gap-4">
                      <Image src="/ecommerce-africa-2027/couverture.webp" alt="" width={140} height={198} className="w-16 rounded shadow-lg" />
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E8C979]">Offre Standard</p>
                        <p className={`${sf} text-2xl sm:text-3xl`}>E-COMMERCE AFRICA 2027</p>
                      </div>
                    </div>
                    <ul className="mt-6 space-y-2.5 text-[15px]">
                      {["Ebook complet de 147 pages (PDF + version Word)", "15 modules avec exercices et checklists", "5 fichiers Excel à formules automatiques", "5 PDF : 50 idées produits, 100 prompts IA, 30 scripts pub, scripts de confirmation, checklist Shopify", "Accès immédiat par e-mail", "Support par WhatsApp"].map((x) => (
                        <li key={x} className="flex gap-2.5">
                          <Check />
                          {x}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-7 border-t border-white/10 pt-6 text-center">
                      <p className="text-5xl font-extrabold">{ECA_PRICE}</p>
                      <p className="mt-1 text-sm text-white/55">Paiement unique, pas d&apos;abonnement</p>
                      <EcaBuyButton className="mt-5 w-full !py-5 !text-lg" />
                      <Reassurance dark />
                    </div>
                  </div>
                  <p className="mt-5 text-center text-sm text-[#0B0B0C]/60">
                    Offre Business (vidéos, groupe privé, accompagnement) : bientôt.{" "}
                    <a href={WA_ECA_BUSINESS} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
                      Être prévenu
                    </a>
                  </p>
                </div>
              </section>

              {/* FAQ */}
              <section className="mx-auto max-w-3xl px-4 pb-16">
                <h2 className={`${sf} text-3xl sm:text-5xl`}>Questions fréquentes</h2>
                <div className="mt-6 divide-y divide-[#0B0B0C]/10 rounded-[2rem] bg-white px-6">
                  {FAQ.map(([q, a]) => (
                    <details key={q} className="group py-4">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                        {q}
                        <span className="text-xl text-[#9A7428] transition group-open:rotate-45">+</span>
                      </summary>
                      <p className="mt-2 text-sm leading-relaxed text-[#0B0B0C]/65">{a}</p>
                    </details>
                  ))}
                </div>
                <p className="mt-5 text-center text-sm text-[#0B0B0C]/60">
                  Une autre question ?{" "}
                  <a href={WA_ECA} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
                    Écris-nous sur WhatsApp
                  </a>
                </p>
              </section>

              {/* CTA FINAL */}
              <section className="px-4 pb-20">
                <div className="mx-auto max-w-4xl rounded-[2rem] bg-[#C9A24B] px-6 py-12 text-center">
                  <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#0B0B0C]/70">Apprends. Applique. Évolue.</p>
                  <h2 className={`${sf} mt-3 text-3xl sm:text-5xl`}>Ta boutique 2027 commence aujourd&apos;hui.</h2>
                  <p className="mx-auto mt-3 max-w-xl text-[#0B0B0C]/75">147 pages, 15 modules et 10 bonus pour {ECA_PRICE}.</p>
                  <EcaBuyButton dark className="mt-6 !py-5 !text-lg" />
                  <Reassurance />
                </div>
              </section>
            </main>

            <PlatformFooter note="E-COMMERCE AFRICA 2027 est un contenu de formation. Aucun revenu ni résultat n'est garanti : les résultats dépendent de ton produit, de ton marché, de ton budget et de ton travail. Les études de cas du guide sont des simulations pédagogiques." />
            <EcaStickyBuy />
            <WhatsAppButton text="Bonjour, j'ai une question sur E-COMMERCE AFRICA 2027." />
          </div>
        </OrderProvider>
      </MarketProvider>
    </div>
  );
}
