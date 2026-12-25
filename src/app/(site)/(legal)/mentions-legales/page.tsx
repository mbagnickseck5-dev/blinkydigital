import type { Metadata } from "next";
import { CONTACT, LegalPage, Todo } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Mentions légales" };

export default function Page() {
  return (
    <LegalPage title="Mentions légales" updated="décembre 2026">
      <h2>Éditeur</h2>
      <p>
        <Todo>raison sociale, forme juridique, capital, adresse du siège, numéro d&apos;immatriculation</Todo>
        <br />
        Directeur de la publication : <Todo>nom</Todo>
        <br />
        Contact : {CONTACT ? <a href={`mailto:${CONTACT}`} className="text-mint underline">{CONTACT}</a> : <Todo>email</Todo>}
      </p>
      <h2>Hébergement</h2>
      <p>Netlify, Inc., San Francisco, Californie, États-Unis — netlify.com</p>
      <h2>Propriété intellectuelle</h2>
      <p>La marque Blinky Academy, le logo, les guides (dont L&apos;IA du commerçant) et les contenus du site sont protégés.</p>
    </LegalPage>
  );
}
