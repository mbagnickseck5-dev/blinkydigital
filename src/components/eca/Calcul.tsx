"use client";

import { useState } from "react";

const fmt = (n: number) => `${Math.round(n).toLocaleString("fr-FR").replace(/\u202f/g, " ")} F`;

function Field({ label, value, onChange, step, suffix }: { label: string; value: number; onChange: (n: number) => void; step: number; suffix: string }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-[#0B0B0C]/60">{label}</span>
      <span className="mt-1 flex items-center rounded-xl bg-white px-3 ring-1 ring-[#0B0B0C]/10 focus-within:ring-2 focus-within:ring-[#C9A24B]">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          step={step}
          value={value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="w-full bg-transparent py-2.5 text-base font-bold text-[#0B0B0C] outline-none"
        />
        <span className="text-sm text-[#0B0B0C]/50">{suffix}</span>
      </span>
    </label>
  );
}

/** Mini-calculateur : marge « affichée » contre marge réelle par commande reçue (paiement à la livraison). */
export function EcaCalcul() {
  const [prix, setPrix] = useState(15000);
  const [cout, setCout] = useState(5000);
  const [livraison, setLivraison] = useState(2000);
  const [pub, setPub] = useState(3000);
  const [taux, setTaux] = useState(70);

  const t = Math.min(100, taux) / 100;
  const crue = prix - cout - livraison - pub;
  // Le livreur est payé à chaque tentative ; le produit refusé revient en stock ; la pub est payée pour chaque commande reçue.
  const reelle = t * (prix - cout) - livraison - pub;
  const perte = crue - reelle;

  return (
    <div className="grid gap-6 rounded-[2rem] bg-[#EFE6D6] p-5 sm:p-8 md:grid-cols-[1fr_1.1fr]">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Prix de vente" value={prix} onChange={setPrix} step={500} suffix="F" />
        <Field label="Coût du produit" value={cout} onChange={setCout} step={500} suffix="F" />
        <Field label="Livraison" value={livraison} onChange={setLivraison} step={250} suffix="F" />
        <Field label="Pub par commande" value={pub} onChange={setPub} step={250} suffix="F" />
        <div className="col-span-2">
          <label className="block">
            <span className="flex justify-between text-xs font-semibold text-[#0B0B0C]/60">
              <span>Commandes réellement livrées et payées</span>
              <span className="text-[#0B0B0C]">{taux} %</span>
            </span>
            <input type="range" min={30} max={100} step={5} value={taux} onChange={(e) => setTaux(Number(e.target.value))} className="mt-2 w-full accent-[#C9A24B]" />
          </label>
        </div>
      </div>
      <div className="flex flex-col justify-between gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white p-4">
            <p className="text-xs font-semibold text-[#0B0B0C]/55">Ce que tu crois gagner</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0B0B0C]/40 line-through decoration-2">{fmt(crue)}</p>
          </div>
          <div className="rounded-2xl bg-[#0B0B0C] p-4 text-white">
            <p className="text-xs font-semibold text-[#E8C979]">Ce que tu gagnes vraiment</p>
            <p className={`mt-1 text-2xl font-extrabold ${reelle < 0 ? "text-[#ff8a7a]" : "text-white"}`}>{fmt(reelle)}</p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-[#0B0B0C]/70">
          {perte > 0 ? (
            <>
              Par commande reçue, <strong className="text-[#0B0B0C]">{fmt(perte)} disparaissent</strong> à cause des colis refusés. Sur 100 commandes, c&apos;est{" "}
              <strong className="text-[#0B0B0C]">{fmt(perte * 100)}</strong> qui ne rentrent jamais.
            </>
          ) : (
            <>Bravo : avec 100 % de livraison, ta marge réelle égale ta marge affichée. Sur le terrain, c&apos;est rare.</>
          )}{" "}
          Le module 6 et le calculateur Excel t&apos;apprennent à fixer ton prix et ton budget pub pour rester rentable.
        </p>
        <p className="text-[11px] text-[#0B0B0C]/45">Calcul simplifié : le livreur est payé à chaque tentative, le produit refusé revient en stock. Exemple indicatif, pas une promesse de résultat.</p>
      </div>
    </div>
  );
}
