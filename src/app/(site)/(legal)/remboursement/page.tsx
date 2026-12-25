import type { Metadata } from "next";
import { CONTACT, LegalPage, Todo } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Politique de remboursement" };

export default function Page() {
  return (
    <LegalPage title="Politique de remboursement" updated="décembre 2026">
      <p>
        L&apos;IA du commerçant est un produit numérique livré immédiatement après le paiement. <Todo>votre politique : par exemple
        remboursement sous X jours si le fichier n&apos;a pas pu être téléchargé, ou aucun remboursement après téléchargement</Todo>.
      </p>
      <h2>Problème de téléchargement</h2>
      <p>
        Si vous n&apos;avez pas reçu votre lien ou si le fichier ne s&apos;ouvre pas, contactez-nous : nous vérifions la commande et vous
        renvoyons un lien valide.
      </p>
      <h2>Double paiement</h2>
      <p>En cas de paiement en double pour une même commande, le montant en trop est remboursé sur le moyen de paiement utilisé.</p>
      <h2>Comment faire une demande</h2>
      <p>
        Écrivez à {CONTACT ? <a href={`mailto:${CONTACT}`} className="text-mint underline">{CONTACT}</a> : <Todo>adresse email</Todo>} en
        indiquant l&apos;adresse email utilisée lors de l&apos;achat et la date du paiement. Délai de réponse : <Todo>délai</Todo>.
      </p>
    </LegalPage>
  );
}
