import Link from "next/link";

/** Pied de page commun à l'accueil catalogue et aux pages produits qui n'ont pas le leur. */
export function PlatformFooter({ dark = false, note }: { dark?: boolean; note?: string }) {
  const muted = dark ? "text-white/50" : "text-ink/50";
  const link = dark ? "text-white/60 hover:text-white" : "text-ink/60 hover:text-ink";
  return (
    <footer className={`border-t ${dark ? "border-white/10" : "border-ink/[0.07]"} pb-28 pt-10 md:pb-10`}>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-extrabold">Blinky Academy</p>
          <p className={`mt-1 max-w-md text-xs leading-relaxed ${muted}`}>
            {note ??
              "Nos produits sont des guides pédagogiques. Aucun revenu ni résultat n'est garanti : les résultats dépendent de votre travail, de votre marché et de vos prix."}
          </p>
        </div>
        <nav className={`grid grid-cols-2 gap-x-8 gap-y-2 text-sm ${link}`}>
          <Link href="/">Tous nos produits</Link>
          <Link href="/conditions-de-vente">Conditions de vente</Link>
          <Link href="/remboursement">Remboursement</Link>
          <Link href="/confidentialite">Confidentialité</Link>
          <Link href="/mentions-legales">Mentions légales</Link>
        </nav>
      </div>
      <p className={`mx-auto mt-8 max-w-6xl px-4 text-xs ${dark ? "text-white/35" : "text-ink/40"}`}>
        © {new Date().getFullYear()} Blinky Academy. Tous droits réservés.
      </p>
    </footer>
  );
}
