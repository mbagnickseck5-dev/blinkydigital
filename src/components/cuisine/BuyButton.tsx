"use client";

import { useEffect, useState } from "react";
import { Countdown } from "@/components/ia/Countdown";
import { useOrder } from "@/components/ia/Order";
import { NUMBER } from "@/components/landing/WhatsAppButton";
import { track } from "@/lib/track";

const CONTENT = { contentId: "cuisine-business-2027", contentName: "Cuisine Business 2027", value: 2500, currency: "XOF" };
export const WA_ORDER = `https://wa.me/${NUMBER}?text=${encodeURIComponent("Bonjour, je veux le guide « Cuisine Business 2027 » à 2 500 FCFA.")}`;

/**
 * Bouton d'achat animé (reflet + pulsation) : ouvre directement le formulaire de paiement
 * (nom, e-mail, téléphone) puis la page de paiement Chariow.
 */
export function BuyButton({ children = "Acheter maintenant · 2 500 FCFA", className = "", dark = false }: { children?: React.ReactNode; className?: string; dark?: boolean }) {
  const { open } = useOrder();
  return (
    <button
      type="button"
      onClick={open}
      className={`buy-pulse group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-7 py-4 text-base font-extrabold transition hover:-translate-y-0.5 active:translate-y-0 ${
        dark ? "bg-[#0B0B0B] text-white hover:bg-black/85" : "bg-[#D4AF37] text-[#0B0B0B] hover:bg-[#e2c255]"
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
export function CuisineViewContent() {
  useEffect(() => {
    track("ViewContent", CONTENT);
  }, []);
  return null;
}

/** Bandeau d'urgence en haut de page : fin du prix de lancement, avec compte à rebours. */
export function LaunchBanner({ end }: { end: string }) {
  return (
    <div className="bg-[#D4AF37] px-3 py-2 text-center text-[13px] font-bold leading-snug text-[#0B0B0B]">
      🔥 Prix de lancement 2 500 FCFA, puis 3 500 FCFA le 1er janvier. Fin dans <Countdown end={end} compact />
    </div>
  );
}

/** Barre d'achat fixe en bas de l'écran sur mobile, après le premier écran. */
export function StickyBuy({ end }: { end: string }) {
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
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0B0B0B]/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 text-white">
          <p className="text-lg font-extrabold leading-tight">
            2 500 FCFA <span className="text-xs font-semibold text-white/45 line-through">3 500</span>
          </p>
          <p className="truncate text-[11px] text-[#D4AF37]">
            Fin dans <Countdown end={end} compact />
          </p>
        </div>
        <BuyButton className="shrink-0 !px-5 !py-3 !text-sm">Acheter maintenant</BuyButton>
      </div>
    </div>
  );
}
