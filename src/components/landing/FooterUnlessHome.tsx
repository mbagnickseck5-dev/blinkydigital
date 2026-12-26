"use client";

import { usePathname } from "next/navigation";

/** Pages qui ont leur propre pied de page (accueil catalogue et pages produits) : on n'y affiche pas celui des autres pages. */
const OWN_FOOTER = ["/", "/ia-commercant", "/cuisine-business-2027", "/ecommerce-africa-2027"];

export function FooterUnlessHome({ children }: { children: React.ReactNode }) {
  return OWN_FOOTER.includes(usePathname()) ? null : <>{children}</>;
}
