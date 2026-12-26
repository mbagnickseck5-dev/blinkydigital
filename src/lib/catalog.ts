// Contenu produit, repris du PDF « DIGITAL CASH 2027 » (édition 2027, 97 pages).

export const PRODUCT = {
  name: "DIGITAL CASH 2027",
  brand: "Blinky Academy",
  slogan: "Apprends. Applique. Évolue.",
  pages: 97,
  chapters: 15,
  prompts: 100,
  days: 30,
  description:
    "Le guide pratique pour apprendre à générer des revenus sur Internet en 2027 : 15 chapitres, 100 prompts IA, 80 idées à explorer et un plan d'action sur 30 jours. Ebook PDF de 97 pages pour l'Afrique francophone et la diaspora.",
};

export type Market = {
  code: string;
  label: string;
  flag: string;
  currency: string;
  amount_minor: number;
  compare_at_minor: number | null;
  provider: string;
  active: boolean;
  sort: number;
};

/** Prix par défaut, utilisés tant que Supabase n'est pas configuré. Ensuite, la table `markets` fait foi. */
export const DEFAULT_MARKETS: Market[] = [
  { code: "SN", label: "Afrique", flag: "🌍", currency: "XOF", amount_minor: 5000, compare_at_minor: null, provider: "default", active: true, sort: 1 },
  { code: "EU", label: "Europe", flag: "🇪🇺", currency: "EUR", amount_minor: 990, compare_at_minor: null, provider: "default", active: true, sort: 3 },
];

export const CHAPTERS: { n: string; title: string; subtitle: string; page: number }[] = [
  { n: "01", title: "Comprendre l'économie digitale en 2027", subtitle: "Choisir une voie, comprendre la valeur et éviter les fausses promesses", page: 5 },
  { n: "02", title: "Démarrer avec un petit budget", subtitle: "Limiter les pertes et valider avant d'investir", page: 9 },
  { n: "03", title: "Gagner de l'argent grâce à l'intelligence artificielle", subtitle: "Transformer une compétence augmentée en livrable utile", page: 13 },
  { n: "04", title: "Se lancer dans le e-commerce en Afrique", subtitle: "Valider un produit, maîtriser les coûts et livrer correctement", page: 17 },
  { n: "05", title: "Créer et vendre des produits digitaux", subtitle: "Produire un actif utile et le livrer sans friction", page: 21 },
  { n: "06", title: "Créer une agence digitale", subtitle: "Passer d'une prestation isolée à un service répétable", page: 25 },
  { n: "07", title: "Gagner de l'argent avec le freelancing", subtitle: "Vendre une compétence, obtenir des missions et livrer sérieusement", page: 29 },
  { n: "08", title: "Le marketing d'affiliation", subtitle: "Recommander avec transparence et mesurer les commissions réelles", page: 33 },
  { n: "09", title: "Monétiser TikTok, Instagram et Facebook", subtitle: "Construire une audience utile, pas seulement des vues", page: 37 },
  { n: "10", title: "Créer des sites internet pour des clients", subtitle: "Livrer une présence numérique claire et opérationnelle", page: 41 },
  { n: "11", title: "Trouver ses premiers clients", subtitle: "Prospecter avec pertinence et convertir sans insistance", page: 45 },
  { n: "12", title: "Maîtriser la publicité en ligne", subtitle: "Tester une hypothèse et optimiser des résultats économiques", page: 49 },
  { n: "13", title: "Automatiser son business avec l'IA", subtitle: "Gagner du temps sans perdre le contrôle", page: 53 },
  { n: "14", title: "Gérer ses revenus et développer son activité", subtitle: "Suivre les encaissements, la marge et la trésorerie", page: 57 },
  { n: "15", title: "Plan d'action sur 30 jours", subtitle: "Passer de l'idée à un test réel, puis apprendre des données", page: 61 },
];

/** Chaque chapitre suit la même structure de 4 pages dans le PDF. */
export const CHAPTER_STRUCTURE = ["Comprendre", "Méthode", "Cas pratique", "Atelier"];

export const BONUSES: { title: string; detail: string; icon: string }[] = [
  { title: "50 idées de business en ligne", detail: "Classées par univers : services créatifs, tech, commerce, formation, audience et B2B.", icon: "lightbulb" },
  { title: "100 prompts ChatGPT et Claude", detail: "Étude de marché, offre et prix, e-commerce, contenu, prospection, publicité, gestion.", icon: "sparkles" },
  { title: "30 idées de produits digitaux", detail: "Des formats concrets à créer et vendre, avec leur cible et leur livrable.", icon: "package" },
  { title: "Scripts de prospection commerciale", detail: "Premier contact, relance, devis et suivi : des messages prêts à adapter.", icon: "message" },
  { title: "Modèles de campagnes publicitaires", detail: "Hypothèse, créations, budget plafond, CPA cible et règles d'arrêt.", icon: "megaphone" },
  { title: "Planificateur d'objectifs", detail: "Objectifs de l'année découpés en trimestres, mois et indicateurs.", icon: "target" },
  { title: "Checklist de lancement", detail: "Offre, paiement, livraison, mentions : tout vérifier avant de vendre.", icon: "check" },
  { title: "Plan d'action de 30 jours", detail: "Une action par jour, du choix du problème jusqu'au bilan.", icon: "calendar" },
];

export const PREVIEWS: { slug: string; title: string; caption: string }[] = [
  { slug: "sommaire", title: "Le sommaire", caption: "Les 15 chapitres et leur page de départ" },
  { slug: "cas-pratique", title: "Un cas pratique", caption: "Chaque chapitre se termine sur un cas chiffré et expliqué" },
  { slug: "atelier", title: "Un atelier", caption: "Des champs à remplir pour passer à l'action" },
  { slug: "plan-30-jours", title: "Le plan sur 30 jours", caption: "Chapitre 15 : de l'idée au premier test réel" },
  { slug: "prompts-ia", title: "Les prompts IA", caption: "Bonus C : 100 prompts prêts à copier" },
  { slug: "modele-campagne", title: "Un modèle de campagne", caption: "Bonus D : structurer une publicité avant de dépenser" },
  { slug: "tableau-de-bord", title: "Le tableau de bord", caption: "Suivre commandes, trésorerie et objectifs" },
  { slug: "planning", title: "Le planning jour par jour", caption: "Bonus E : une action concrète chaque jour" },
];

export const FAQ: { q: string; a: string }[] = [
  {
    q: "Faut-il un niveau particulier pour suivre le guide ?",
    a: "Non. Le guide est pensé pour les débutants : chaque chapitre explique d'abord la logique, puis donne une méthode, un cas pratique et un atelier à remplir. Un smartphone et une connexion suffisent pour lire et commencer les exercices.",
  },
  {
    q: "Qu'est-ce que je reçois exactement ?",
    a: "Un ebook PDF de 97 pages : 15 chapitres, 50 idées de business, 30 idées de produits digitaux, 100 prompts pour ChatGPT et Claude, des scripts de prospection, des modèles de campagnes, un tableau de bord, une checklist de lancement et un planning d'action jour par jour sur 30 jours.",
  },
  {
    q: "Comment se passe le téléchargement ?",
    a: "Dès que le paiement est confirmé par le prestataire, vous recevez un email avec un lien de téléchargement sécurisé et personnel. Le lien est aussi affiché sur la page de confirmation. Pensez à vérifier vos spams. Le PDF se lit sur téléphone, tablette ou ordinateur.",
  },
  {
    q: "Quels moyens de paiement sont acceptés ?",
    a: "Le paiement se fait sur la page sécurisée de notre prestataire de paiement. Les moyens disponibles (mobile money, carte bancaire…) dépendent de votre pays et sont affichés au moment du paiement. Nous ne voyons ni ne stockons vos données bancaires.",
  },
  {
    q: "Vais-je forcément gagner de l'argent ?",
    a: "Non, et nous préférons être clairs : aucun revenu n'est garanti. Le guide apprend une méthode (identifier un problème, tester une offre, mesurer les coûts, ajuster). Les résultats dépendent de votre travail, de votre marché, de votre budget et du temps que vous y consacrez. Les études de cas du guide sont fictives et servent à expliquer les méthodes.",
  },
  {
    q: "Le contenu est-il adapté à mon pays ?",
    a: "Le guide est écrit pour le Sénégal, l'Afrique francophone (Côte d'Ivoire, Mali, Cameroun…) et la diaspora en Europe. Les exemples rappellent de vérifier les règles locales, les outils et les moyens de paiement disponibles chez vous.",
  },
  {
    q: "Et si je ne reçois pas mon ebook ?",
    a: "Écrivez-nous avec l'adresse email utilisée lors de l'achat : nous vérifions la commande et vous renvoyons un nouveau lien de téléchargement.",
  },
];

// ---------------------------------------------------------------------------
// Deuxième produit : « L'IA du commerçant » (guide PDF de 44 pages, 100 instructions).

export const IA_PRODUCT = {
  slug: "ia-commercant",
  name: "L'IA du commerçant",
  pages: 44,
  instructions: 100,
  description:
    "100 instructions prêtes à copier pour créer vos photos produits, vos textes de pub, vos vidéos et vos réponses WhatsApp avec l'IA. Guide PDF de 44 pages pour les commerçants en ligne d'Afrique francophone.",
};

/** Prix du guide IA : un seul produit Chariow à 5 000 FCFA pour tous les pays (Chariow convertit pour les paiements par carte). */
export const IA_MARKETS: Market[] = [
  { code: "SN", label: "Afrique", flag: "🌍", currency: "XOF", amount_minor: 5000, compare_at_minor: 7500, provider: "default", active: true, sort: 1 },
];

/**
 * Fin du prix de lancement (même date pour tous les visiteurs). Après cette date, le compte à rebours
 * et le prix barré disparaissent : il faut alors passer le produit Chariow au prix normal (compare_at_minor).
 */
export const IA_LAUNCH_END = "2027-01-31T23:59:59Z";

/** Guide « Cuisine Business 2027 » : produit Chariow à 2 500 FCFA . */
export const CUISINE_PRODUCT = { slug: "cuisine-business-2027", name: "Cuisine Business 2027" };
export const CUISINE_MARKETS: Market[] = [
  { code: "SN", label: "Afrique", flag: "🌍", currency: "XOF", amount_minor: 2500, compare_at_minor: null, provider: "default", active: true, sort: 1 },
];

// ---------------------------------------------------------------------------
// « E-COMMERCE AFRICA 2027 » : ebook 147 pages + 10 bonus (offre Standard).
// L'offre Business (19 900 FCFA) n'est pas vendue tant que ses vidéos, son groupe privé et
// son accompagnement n'existent pas.
export const ECA_PRODUCT = { slug: "ecommerce-africa-2027", name: "E-COMMERCE AFRICA 2027" };
export const ECA_MARKETS: Market[] = [
  { code: "SN", label: "Afrique", flag: "🌍", currency: "XOF", amount_minor: 7900, compare_at_minor: null, provider: "default", active: true, sort: 1 },
];

export const IA_INCLUDED = [
  "Guide PDF de 44 pages",
  "100 instructions prêtes à copier dans ChatGPT ou Gemini",
  "Photos, fiches produits, pubs, vidéos, WhatsApp, service client",
  "Calendrier des fêtes et promos, calcul des prix et du stock",
  "Plan de 7 jours pour tout mettre en place",
  "Exemples avant / après avec de vrais produits",
];

export const IA_CHAPTERS: { n: string; title: string; detail: string; range: string }[] = [
  { n: "01", title: "Les bases", detail: "Les outils gratuits et la formule R.P.C.F pour que l'IA écrive comme vous.", range: "Méthode" },
  { n: "02", title: "Photos produits", detail: "Fond propre, mise en scène, image fournisseur, photo portée, visuel de promo.", range: "N° 1 à 15" },
  { n: "03", title: "Fiches produits", detail: "Descriptions WhatsApp et boutique, guide des tailles, catalogue.", range: "N° 16 à 25" },
  { n: "04", title: "Textes de pubs", detail: "Accroches, pubs Facebook, Instagram et TikTok, ciblage, lecture des résultats.", range: "N° 26 à 40" },
  { n: "05", title: "Vidéos courtes", detail: "30 idées par mois, accroches, scripts de 15 et 30 secondes, lives.", range: "N° 41 à 55" },
  { n: "06", title: "WhatsApp", detail: "« C'est combien ? », relances, confirmations, statuts, listes de diffusion.", range: "N° 56 à 75" },
  { n: "07", title: "Clients difficiles", detail: "« C'est cher », retards, colis refusés, avis négatifs, remboursements.", range: "N° 76 à 85" },
  { n: "08", title: "Promos et fêtes", detail: "Korité, Tabaski, rentrée, fin d'année, Saint-Valentin, soldes.", range: "N° 86 à 95" },
  { n: "09", title: "Organiser sa boutique", detail: "Prix et marge, stock, commandes, bilan du mois.", range: "N° 96 à 100" },
  { n: "10", title: "Plan de 7 jours", detail: "Dans quel ordre tout mettre en place, et les 7 erreurs à éviter.", range: "Plan d'action" },
];

/** Exemples réels : photos de produits prises par Mbagnick, transformées avec les instructions du guide. */
export const IA_EXAMPLES: { slug: string; title: string; caption: string }[] = [
  { slug: "vitfe", title: "Crème en pot", caption: "Photo prise à la main au-dessus du sol → fond beige propre (instruction n°1)." },
  { slug: "sac", title: "Sac bandoulière", caption: "Photo dans le plastique, au milieu du stock → sac seul sur fond gris (n°1)." },
  { slug: "brosse", title: "Brosse à vapeur", caption: "Image chargée du fournisseur → brosse mise en scène (n°3)." },
  { slug: "art", title: "Mallette de dessin", caption: "Détourage blanc → posée dans une chambre d'enfant (n°2)." },
];

export const IA_FAQ: { q: string; a: string }[] = [
  {
    q: "Faut-il payer un abonnement à une IA ?",
    a: "Non. Toutes les instructions fonctionnent avec les versions gratuites de ChatGPT ou de Gemini, depuis un téléphone. Les versions gratuites ont des limites (par exemple un nombre d'images par jour) qui changent selon les outils.",
  },
  {
    q: "Est-ce que l'IA va vendre à ma place ?",
    a: "Non. L'IA vous fait gagner du temps et vous aide à présenter vos produits de façon plus professionnelle. Les ventes dépendent de votre produit, de votre prix et de votre service. Aucun résultat n'est garanti.",
  },
  {
    q: "Comment je reçois le guide ?",
    a: "Après le paiement, vous recevez le PDF par email (pensez à vérifier vos spams). Il se lit sur téléphone, tablette ou ordinateur.",
  },
  {
    q: "Je ne suis pas à l'aise avec la technologie, est-ce pour moi ?",
    a: "Oui. Chaque instruction se copie-colle : vous remplacez seulement ce qui est écrit [entre crochets] par vos informations (produit, prix, quartier). Le chapitre 1 explique tout depuis le début.",
  },
];
