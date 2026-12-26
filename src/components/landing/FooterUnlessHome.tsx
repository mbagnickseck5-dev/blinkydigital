"use client";

import { usePathname } from "next/navigation";

/** L'accueil (L'IA du commerçant) a son propre pied de page clair : on n'y affiche pas celui des autres pages. */
export function FooterUnlessHome({ children }: { children: React.ReactNode }) {
  return usePathname() === "/" ? null : <>{children}</>;
}
