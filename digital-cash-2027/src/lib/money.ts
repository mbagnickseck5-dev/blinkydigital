// Montants stockés en unités mineures (centimes). Le franc CFA n'a pas de décimales.

const EXPONENT: Record<string, number> = { XOF: 0, XAF: 0, GNF: 0, MAD: 2, EUR: 2, USD: 2, CAD: 2, CHF: 2, GBP: 2 };

export function currencyExponent(currency: string): number {
  return EXPONENT[currency.toUpperCase()] ?? 2;
}

export function toMajor(minor: number, currency: string): number {
  return minor / 10 ** currencyExponent(currency);
}

export function toMinor(major: number, currency: string): number {
  return Math.round(major * 10 ** currencyExponent(currency));
}

const SYMBOL: Record<string, string> = { XOF: "FCFA", XAF: "FCFA", MAD: "DH", EUR: "€" };

/** 5000 XOF → "5 000 FCFA", 990 EUR → "9,90 €", 9900 MAD → "99 DH" */
export function formatPrice(minor: number, currency: string): string {
  const exp = currencyExponent(currency);
  const major = toMajor(minor, currency);
  const hasDecimals = exp > 0 && minor % 10 ** exp !== 0;
  const n = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: hasDecimals ? exp : 0,
    maximumFractionDigits: hasDecimals ? exp : 0,
  })
    .format(major)
    .replace(/\u202f|\u00a0/g, " ");
  return `${n} ${SYMBOL[currency] ?? currency}`;
}
