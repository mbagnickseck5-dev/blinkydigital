import type { Metadata } from "next";
import { CONTACT, LegalPage, Todo } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Page() {
  return (
    <LegalPage title="Politique de confidentialité" updated="décembre 2026">
      <p>
        Responsable du traitement : <Todo>raison sociale et adresse</Todo>, marque Blinky Academy. Contact :{" "}
        {CONTACT ? <a href={`mailto:${CONTACT}`} className="text-mint underline">{CONTACT}</a> : <Todo>email</Todo>}.
      </p>
      <h2>Données collectées</h2>
      <ul>
        <li>Nom et adresse email : pour traiter la commande et envoyer l&apos;ebook.</li>
        <li>Numéro de téléphone : exigé par notre prestataire de paiement Chariow, et pour vous joindre en cas de problème avec la commande.</li>
        <li>Informations de commande (marché, montant, statut, code promo) : comptabilité et service client.</li>
        <li>Données techniques (adresse IP, navigateur) et paramètres de campagne (UTM) : sécurité et mesure des ventes.</li>
      </ul>
      <p>Les données de paiement (carte, mobile money) sont traitées uniquement par le prestataire de paiement.</p>
      <h2>Cookies et mesure d&apos;audience</h2>
      <p>
        Nous utilisons Meta Pixel, TikTok Pixel et Google Analytics pour mesurer l&apos;efficacité de nos publicités. Si vous
        visitez le site depuis l&apos;Europe (Union européenne, Espace économique européen, Suisse, Royaume-Uni), ces outils ne
        s&apos;activent qu&apos;avec votre accord, et vous pouvez refuser : le site fonctionne normalement. Ailleurs, ils
        s&apos;activent dès votre arrivée sur le site. Lorsqu&apos;un achat est confirmé, une version chiffrée (hachée) de votre
        email peut être transmise à Meta (Conversions API) pour attribuer la vente. Pour effacer ces informations, supprimez les
        données du site dans votre navigateur.
      </p>
      <h2>Sous-traitants</h2>
      <p>
        Hébergement : Netlify. Base de données et stockage : Supabase. Emails : Resend. Paiement : Chariow. Mesure :
        Meta, TikTok, Google. Certains de ces services peuvent traiter des données hors de votre pays.
      </p>
      <h2>Durée de conservation</h2>
      <p>
        Commandes : <Todo>durée légale de conservation comptable</Todo>. Données de mesure : selon les paramètres de chaque
        plateforme.
      </p>
      <h2>Vos droits</h2>
      <p>
        Vous pouvez demander l&apos;accès, la rectification ou la suppression de vos données en nous écrivant. Vous pouvez aussi saisir
        l&apos;autorité compétente de votre pays (par exemple la CDP au Sénégal ou la CNIL en France).
      </p>
    </LegalPage>
  );
}
