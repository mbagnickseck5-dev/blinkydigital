"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type PublicMarket = {
  code: string;
  label: string;
  flag: string;
  currency: string;
  price: string;
  compareAt: string | null;
  value: number;
};

type Ctx = { markets: PublicMarket[]; market: PublicMarket; setCode: (c: string) => void };
const MarketCtx = createContext<Ctx | null>(null);

/** Devine le marché du visiteur (fuseau horaire), modifiable ensuite par le sélecteur ou ?marche=MA. */
function guess(markets: PublicMarket[]): string {
  const has = (c: string) => markets.some((m) => m.code === c);
  const q = new URLSearchParams(window.location.search).get("marche")?.toUpperCase();
  if (q && has(q)) return q;
  const saved = window.localStorage.getItem("dc_market");
  if (saved && has(saved)) return saved;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  if (tz.startsWith("Europe/") && has("EU")) return "EU";
  return markets[0].code;
}

const EUROPE = new Set(
  "AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK IS LI NO CH GB MC AD SM VA GP MQ GF RE YT MF PM BL NC PF WF".split(" "),
);

export function MarketProvider({ markets, children }: { markets: PublicMarket[]; children: React.ReactNode }) {
  const [code, setCodeState] = useState(markets[0]?.code);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du navigateur après hydratation
    setCodeState(guess(markets));
    // Affinage par pays réel (IP), sauf choix explicite du visiteur.
    const explicit = new URLSearchParams(window.location.search).get("marche") || window.localStorage.getItem("dc_market");
    if (explicit || !markets.some((m) => m.code === "EU")) return;
    let cancelled = false;
    fetch("/api/geo")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { country?: string | null } | null) => {
        const c = d?.country?.toUpperCase();
        if (cancelled || !c) return;
        setCodeState(EUROPE.has(c) ? "EU" : markets.find((m) => m.code !== "EU")?.code ?? markets[0].code);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [markets]);
  const setCode = (c: string) => {
    setCodeState(c);
    window.localStorage.setItem("dc_market", c);
  };
  const market = markets.find((m) => m.code === code) ?? markets[0];
  return <MarketCtx.Provider value={{ markets, market, setCode }}>{children}</MarketCtx.Provider>;
}

export function useMarket() {
  const c = useContext(MarketCtx);
  if (!c) throw new Error("useMarket hors MarketProvider");
  return c;
}

export function MarketPrice({ className }: { className?: string }) {
  const { market } = useMarket();
  return <span className={className}>{market.price}</span>;
}
