import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 bg-navy-950 pb-28 pt-12 md:pb-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div>
            <p className="font-display text-lg font-bold">
              BLINKY <span className="text-mint">ACADEMY</span>
            </p>
            <p className="mt-1 text-sm text-white/60">Apprends. Applique. Évolue.</p>
          </div>
          <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm text-white/60">
            <Link href="/conditions-de-vente" className="hover:text-white">Conditions de vente</Link>
            <Link href="/remboursement" className="hover:text-white">Remboursement</Link>
            <Link href="/confidentialite" className="hover:text-white">Confidentialité</Link>
            <Link href="/mentions-legales" className="hover:text-white">Mentions légales</Link>
          </nav>
        </div>
        <p className="mt-10 max-w-3xl text-xs leading-relaxed text-white/40">
          DIGITAL CASH 2027 et L&apos;IA du commerçant sont des guides pédagogiques. Aucun revenu, niveau de ventes ou résultat
          n&apos;est garanti : toute activité comporte des coûts, des incertitudes et un risque de perte. Les études de cas de
          DIGITAL CASH 2027 sont fictives et servent à expliquer les méthodes. Ces guides ne remplacent pas un conseil juridique,
          comptable ou fiscal.
        </p>
        <p className="mt-4 text-xs text-white/40">© {new Date().getFullYear()} Blinky Academy. Tous droits réservés.</p>
      </div>
    </footer>
  );
}
