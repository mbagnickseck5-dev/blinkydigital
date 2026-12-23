"use client";
import { useEffect } from "react";
import { track } from "@/lib/track";
import { useMarket } from "./MarketContext";

export function ViewContent() {
  const { market } = useMarket();
  useEffect(() => {
    track("ViewContent", { value: market.value, currency: market.currency });
    // une seule fois par affichage de page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
