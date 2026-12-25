"use client";

import { useEffect, useState } from "react";
import { useMarket } from "./MarketContext";

/** Barre d'achat fixe sur mobile ; masquée quand le formulaire de commande est visible. */
export function StickyCta({ label = "DIGITAL CASH 2027" }: { label?: string }) {
  const { market } = useMarket();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById("commander");
    const hero = document.getElementById("hero-cta");
    let pastHero = false;
    let onForm = false;
    const update = () => setVisible(pastHero && !onForm);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        if (e.target === target) onForm = e.isIntersecting;
      }
      update();
    });
    if (hero) io.observe(hero);
    if (target) io.observe(target);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy-950/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs text-white/60">{label} · {market.label}</p>
          <p className="font-display text-lg font-bold">{market.price}</p>
        </div>
        <a href="#commander" className="ml-auto shrink-0 whitespace-nowrap rounded-xl bg-violet px-5 py-3 text-center font-bold text-white shadow-lg shadow-violet/40">
          Obtenir mon guide
        </a>
      </div>
    </div>
  );
}
