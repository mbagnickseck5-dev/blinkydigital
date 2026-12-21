import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/landing/SiteHeader";

export const metadata: Metadata = { title: "Téléchargement", robots: { index: false } };

const MESSAGES: Record<string, string> = {
  expire: "Ce lien de téléchargement a expiré.",
  limite: "Ce lien a atteint le nombre maximal de téléchargements.",
  invalide: "Ce lien de téléchargement n'est pas valide.",
  indisponible: "Le fichier est momentanément indisponible.",
};

export default async function DownloadError({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  return (
    <>
      <SiteHeader cta={false} />
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-3xl font-bold">{MESSAGES[erreur ?? ""] ?? "Téléchargement impossible."}</h1>
        <p className="mt-4 text-white/70">
          Pas d&apos;inquiétude : écrivez-nous avec l&apos;adresse email utilisée lors de l&apos;achat et nous vous enverrons un nouveau lien.
        </p>
        <Link href="/" className="mt-8 inline-flex rounded-2xl bg-violet px-6 py-3 font-bold">
          Retour à l&apos;accueil
        </Link>
      </main>
    </>
  );
}
