"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";
import { NUMBER } from "@/components/landing/WhatsAppButton";

const CONTENT = { contentId: "cuisine-business-2027", contentName: "Cuisine Business 2027", value: 2500, currency: "XOF" };

/** Lien de paiement Chariow du guide (variable Netlify). Sans lien : commande sur WhatsApp. */
const CHARIOW_URL = process.env.NEXT_PUBLIC_CUISINE_CHARIOW_URL ?? "";
const WA = `https://wa.me/${NUMBER}?text=${encodeURIComponent("Bonjour, je veux le guide « Cuisine Business 2027 » à 2 500 FCFA.")}`;

export function BuyButton({ children = "Je veux le guide · 2 500 FCFA", className = "" }: { children?: React.ReactNode; className?: string }) {
  const href = CHARIOW_URL || WA;
  return (
    <a
      href={href}
      target={CHARIOW_URL ? undefined : "_blank"}
      rel="noopener noreferrer"
      onClick={() => track("InitiateCheckout", CONTENT)}
      className={`inline-flex items-center justify-center rounded-full bg-[#D4AF37] px-7 py-4 text-base font-extrabold text-[#0B0B0B] shadow-[0_18px_50px_-18px_rgba(212,175,55,0.9)] transition hover:bg-[#e2c255] ${className}`}
    >
      {children}
    </a>
  );
}

/** Événement « page produit vue » pour le pixel. */
export function CuisineViewContent() {
  useEffect(() => {
    track("ViewContent", CONTENT);
  }, []);
  return null;
}

/** Barre d'achat fixe en bas de l'écran sur mobile. */
export function StickyBuy() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0B0B0B]/95 p-3 backdrop-blur md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="text-white">
          <p className="text-xs text-white/60">Cuisine Business 2027</p>
          <p className="font-extrabold">2 500 FCFA</p>
        </div>
        <BuyButton className="!px-5 !py-3 !text-sm">Je le veux</BuyButton>
      </div>
    </div>
  );
}
