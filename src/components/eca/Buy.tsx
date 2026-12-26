"use client";

import { useEffect, useState } from "react";
import { useOrder } from "@/components/ia/Order";
import { NUMBER } from "@/components/landing/WhatsAppButton";
import { track } from "@/lib/track";

export const ECA_PRICE = "7 900 FCFA";
const CONTENT = { contentId: "ecommerce-africa-2027", contentName: "E-COMMERCE AFRICA 2027", value: 7900, currency: "XOF" };
export const WA_ECA = `https://wa.me/${NUMBER}?text=${encodeURIComponent("Bonjour, je veux E-COMMERCE AFRICA 2027 (offre Standard, 7 900 FCFA).")}`;
export const WA_ECA_BUSINESS = `https://wa.me/${NUMBER}?text=${encodeURIComponent("Bonjour, je veux être prévenu(e) de l'ouverture de l'offre Business E-COMMERCE AFRICA 2027.")}`;

/** Bouton d'achat : ouvre le formulaire (nom, e-mail, téléphone) puis le paiement Chariow. */
export function EcaBuyButton({ children = `Je veux la méthode · ${ECA_PRICE}`, className = "", dark = false }: { children?: React.ReactNode; className?: string; dark?: boolean }) {
  const { open } = useOrder();
  return (
    <button
      type="button"
      onClick={open}
      className={`buy-pulse group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-7 py-4 text-base font-extrabold transition hover:-translate-y-0.5 active:translate-y-0 ${
        dark ? "bg-[#0B0B0C] text-white hover:bg-black/85" : "bg-[#C9A24B] text-[#0B0B0C] hover:bg-[#d8b25c]"
      } ${className}`}
    >
      <span aria-hidden className="cta-shine absolute inset-0" />
      <span className="relative">{children}</span>
      <svg aria-hidden viewBox="0 0 24 24" className="relative h-5 w-5 transition group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
  );
}

/** Événement « page produit vue » pour le pixel. */
export function EcaViewContent() {
  useEffect(() => {
    track("ViewContent", CONTENT);
  }, []);
  return null;
}

/** Barre d'achat fixe en bas de l'écran sur mobile, une fois le premier écran passé. */
export function EcaStickyBuy() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("commander");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setVisible(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(hero);
    return () => io.disconnect();
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0B0B0C]/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 text-white">
          <p className="text-lg font-extrabold leading-tight">{ECA_PRICE}</p>
          <p className="truncate text-[11px] text-[#E8C979]">Ebook + 10 bonus · accès immédiat</p>
        </div>
        <EcaBuyButton className="shrink-0 !px-5 !py-3 !text-sm">Commander</EcaBuyButton>
      </div>
    </div>
  );
}
