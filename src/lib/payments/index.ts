import { config } from "@/lib/config";
import type { Market } from "@/lib/catalog";
import { chariowProvider } from "./chariow";
import { customProvider } from "./custom";
import { saspayProvider } from "./saspay";
import { stripeProvider } from "./stripe";
import { testProvider } from "./test";
import type { PaymentProvider } from "./types";
import { waveProvider } from "./wave";

export const PROVIDERS: Record<string, PaymentProvider> = {
  test: testProvider,
  chariow: chariowProvider,
  saspay: saspayProvider,
  wave: waveProvider,
  stripe: stripeProvider,
  custom: customProvider,
};

export function getProvider(id: string): PaymentProvider | null {
  return PROVIDERS[id] ?? null;
}

/**
 * Choisit le prestataire d'un marché.
 * - PAYMENT_MODE=test : toujours le mode test (aucun encaissement réel).
 * - PAYMENT_MODE=live : le prestataire du marché (ou PAYMENT_PROVIDER si « default »),
 *   qui doit être configuré et accepter la devise ; sinon, null (paiement indisponible).
 */
export function providerForMarket(market: Market): PaymentProvider | null {
  if (config.paymentMode === "test") return testProvider;
  const id = market.provider && market.provider !== "default" ? market.provider : config.defaultProvider;
  const p = getProvider(id);
  if (!p || p.id === "test" || !p.isConfigured()) return null;
  if (p.currencies && !p.currencies.includes(market.currency)) return null;
  return p;
}
