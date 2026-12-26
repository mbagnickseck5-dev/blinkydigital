"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";
import { NUMBER } from "@/components/landing/WhatsAppButton";

const CONTENT = { contentId: "cuisine-business-2027", contentName: "Cuisine Business 2027", value: 2500, currency: "XOF" };

/** Produit Chariow du guide (widget de paiement fourni par Chariow). */
const CHARIOW = { productId: "prd_v00oc735", storeDomain: "gfwezhrj.mychariow.market" };
const WIDGET_JS = "https://js.chariowcdn.com/v1/widget.min.js";
const WIDGET_CSS = "https://js.chariowcdn.com/v1/widget.min.css";
export const WA_ORDER = `https://wa.me/${NUMBER}?text=${encodeURIComponent("Bonjour, je veux le guide « Cuisine Business 2027 » à 2 500 FCFA.")}`;

/**
 * Bouton de paiement Chariow (une seule fois par page, id imposé par Chariow).
 * Le script est rechargé à chaque affichage pour que le widget s'initialise aussi après une navigation interne.
 */
export function ChariowWidget() {
  useEffect(() => {
    if (!document.querySelector(`link[href="${WIDGET_CSS}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = WIDGET_CSS;
      document.head.appendChild(link);
    }
    document.querySelectorAll(`script[data-chariow-widget]`).forEach((s) => s.remove());
    const script = document.createElement("script");
    script.src = WIDGET_JS;
    script.async = true;
    script.dataset.chariowWidget = "1";
    document.head.appendChild(script);
  }, []);
  return (
    <div onClickCapture={() => track("InitiateCheckout", CONTENT)}>
      <div
        id="chariow-widget"
        data-product-id={CHARIOW.productId}
        data-store-domain={CHARIOW.storeDomain}
        data-style="tap"
        data-border-style="rounded"
        data-cta-width="xs"
        data-background-color="#FFFFFF"
        data-cta-animation="shine"
        data-locale="fr"
        data-primary-color="#ffcc00"
      />
    </div>
  );
}

/** Bouton qui ramène au bloc de paiement Chariow (#commander). */
export function BuyButton({ children = "Je veux le guide · 2 500 FCFA", className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <a
      href="#commander"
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
