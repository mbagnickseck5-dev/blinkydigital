import { Card, PageTitle } from "@/components/admin/ui";
import { EBOOK_SETTING, getSetting, type EbookFile } from "@/lib/store";
import { EbookUploader } from "./EbookUploader";

export default async function EbookPage() {
  const file = await getSetting<EbookFile>(EBOOK_SETTING);
  return (
    <>
      <PageTitle title="Ebook (PDF)" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-bold">Fichier actuellement livré</h2>
          {file ? (
            <dl className="mt-3 space-y-1 text-sm">
              <p>{file.name}</p>
              <p className="text-white/60">{(file.size / 1024 / 1024).toFixed(2)} Mo · déposé le {new Date(file.uploaded_at).toLocaleString("fr-FR")}</p>
              <p className="font-mono text-xs text-white/40">{file.path}</p>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-amber-200">Aucun PDF déposé : les clients ne peuvent pas encore télécharger l&apos;ebook.</p>
          )}
          <p className="mt-4 text-xs text-white/50">
            Le PDF est stocké dans un espace privé. Les clients ne reçoivent jamais son adresse : chaque téléchargement passe par un
            lien signé valable 2 minutes, après vérification de la commande.
          </p>
        </Card>
        <Card>
          <h2 className="font-bold">Remplacer le PDF</h2>
          <p className="mt-1 text-sm text-white/60">Le nouveau fichier sera livré immédiatement à tous les liens valides, y compris ceux déjà envoyés.</p>
          <EbookUploader />
        </Card>
      </div>
    </>
  );
}
