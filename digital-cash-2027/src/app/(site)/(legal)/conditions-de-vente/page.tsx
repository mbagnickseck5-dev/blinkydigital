import type { Metadata } from "next";
import { CONTACT, LegalPage, Todo } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function Page() {
  return (
    <LegalPage title="Conditions générales de vente" updated="décembre 2026">
      <p>
        Les présentes conditions régissent la vente de l&apos;ebook <strong>DIGITAL CASH 2027</strong> (ci-après « le Produit ») par{" "}
        <Todo>raison sociale, forme juridique, adresse, numéro d&apos;immatriculation (NINEA / RCCM / SIRET…)</Todo>, exerçant sous la marque
        Blinky Academy (ci-après « le Vendeur »).
      </p>
      <h2>1. Produit</h2>
      <p>
        Le Produit est un fichier numérique au format PDF de 97 pages, à visée pédagogique. Il ne constitue ni un conseil
        financier, juridique, comptable ou fiscal, ni une promesse de revenus. Aucun résultat n&apos;est garanti.
      </p>
      <h2>2. Prix</h2>
      <p>
        Les prix sont indiqués sur la page de vente, toutes taxes comprises le cas échéant, dans la devise du marché choisi (FCFA,
        dirham marocain ou euro). <Todo>mention de TVA applicable ou d&apos;exonération</Todo>. Le prix applicable est celui affiché au
        moment de la commande.
      </p>
      <h2>3. Commande et paiement</h2>
      <p>
        Le client choisit son marché, renseigne son nom et son adresse email, puis paie sur la page sécurisée du prestataire de
        paiement <Todo>nom du ou des prestataires</Todo>. Le Vendeur n&apos;a jamais accès aux données bancaires ou de mobile money du
        client. La commande est validée à la réception de la confirmation du paiement par le prestataire.
      </p>
      <h2>4. Livraison</h2>
      <p>
        Le Produit est livré par email, sous forme d&apos;un lien de téléchargement personnel, dès la confirmation du paiement. Le lien
        est valable pour une durée et un nombre de téléchargements limités ; un nouveau lien peut être demandé au service client.
      </p>
      <h2>5. Droit de rétractation</h2>
      <p>
        Conformément aux règles applicables aux contenus numériques fournis immédiatement, le client reconnaît que l&apos;exécution
        commence dès l&apos;envoi du lien de téléchargement. <Todo>vérifier les règles applicables selon les pays de vente</Todo>. Voir
        aussi la <a href="/remboursement" className="text-mint underline">politique de remboursement</a>.
      </p>
      <h2>6. Propriété intellectuelle</h2>
      <p>
        Le Produit est protégé par le droit d&apos;auteur. Il est vendu pour un usage personnel. Toute reproduction, revente ou
        diffusion, totale ou partielle, sans autorisation écrite est interdite.
      </p>
      <h2>7. Service client</h2>
      <p>Pour toute question : {CONTACT ? <a href={`mailto:${CONTACT}`} className="text-mint underline">{CONTACT}</a> : <Todo>adresse email de contact</Todo>}.</p>
      <h2>8. Droit applicable</h2>
      <p>
        <Todo>droit applicable et juridiction compétente</Todo>.
      </p>
    </LegalPage>
  );
}
