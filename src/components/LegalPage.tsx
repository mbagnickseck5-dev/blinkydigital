import { SiteHeader } from "@/components/landing/SiteHeader";

/** Texte à compléter, mis en évidence pour ne pas être publié par erreur. */
export function Todo({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-amber-300/20 px-1 text-amber-200">[À compléter : {children}]</mark>;
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-white/50">Dernière mise à jour : {updated}</p>
        <div className="mt-10 space-y-4 leading-relaxed text-white/80 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_li]:ml-5 [&_li]:list-disc">
          {children}
        </div>
      </main>
    </>
  );
}

export const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
