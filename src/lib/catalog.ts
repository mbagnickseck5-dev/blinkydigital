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
  { code: "SN", label: "Sénégal", flag: "🇸🇳", currency: "XOF", amount_minor: 5000, compare_at_minor: null, provider: "default", active: true, sort: 1 },
  { code: "MA", label: "Maroc", flag: "🇲🇦", currency: "MAD", amount_minor: 9900, compare_at_minor: null, provider: "default", active: true, sort: 2 },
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
    a: "Le guide est écrit pour l'Afrique francophone (Sénégal, Maroc, Côte d'Ivoire…) et la diaspora. Les exemples utilisent le FCFA et le dirham, et rappellent de vérifier les règles locales, les outils et les moyens de paiement disponibles chez vous.",
  },
  {
    q: "Et si je ne reçois pas mon ebook ?",
    a: "Écrivez-nous avec l'adresse email utilisée lors de l'achat : nous vérifions la commande et vous renvoyons un nouveau lien de téléchargement.",
  },
];
