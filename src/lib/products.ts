/**
 * Catalogue de la plateforme blinky.digital.
 * Chaque produit a sa propre page de vente (href). Pour ajouter un produit :
 * 1. créer sa page dans src/app/(site)/<slug>/page.tsx
 * 2. l'ajouter ici (il apparaît alors sur l'accueil et dans le sitemap)
 */
export type CatalogProduct = {
  slug: string;
  href: string;
  name: string;
  tagline: string;
  format: string;
  price: string;
  image: string;
  imageAlt: string;
  tag?: string;
  /** false = caché de l'accueil (page toujours accessible par son lien) */
  visible: boolean;
};

export const PRODUCTS: CatalogProduct[] = [
  {
    slug: "cuisine-business-2027",
    href: "/cuisine-business-2027",
    name: "Cuisine Business 2027",
    tagline: "30 petits business de cuisine à lancer depuis chez toi, avec la recette, le coût de revient et le prix de vente en FCFA.",
    format: "Guide PDF 42 pages + calculateur Excel",
    price: "2 500 FCFA",
    image: "/cuisine-business-2027/vignette.webp",
    imageAlt: "Couverture du guide Cuisine Business 2027",
    tag: "Nouveau",
    visible: true,
  },
  {
    slug: "ia-commercant",
    href: "/ia-commercant",
    name: "L'IA du commerçant",
    tagline: "100 instructions prêtes à copier pour vos photos produits, vos pubs, vos vidéos et vos réponses WhatsApp.",
    format: "Guide PDF 44 pages",
    price: "5 000 FCFA",
    image: "/ia-commercant/vignette.webp",
    imageAlt: "Couverture du guide L'IA du commerçant",
    visible: true,
  },
];

export const visibleProducts = () => PRODUCTS.filter((p) => p.visible);
