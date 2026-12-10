import type { Currency } from "../types";

export interface CurrencyConfig {
  code: Currency;
  symbol: string;
  name: { fr: string; en: string };
  decimals: number;
}

export const CURRENCIES: CurrencyConfig[] = [
  { code: "EUR", symbol: "€",  name: { fr: "Euro",           en: "Euro"           }, decimals: 2 },
  { code: "USD", symbol: "$",  name: { fr: "Dollar américain", en: "US Dollar"    }, decimals: 2 },
  { code: "GBP", symbol: "£",  name: { fr: "Livre sterling",  en: "British Pound" }, decimals: 2 },
  { code: "CHF", symbol: "Fr", name: { fr: "Franc suisse",    en: "Swiss Franc"   }, decimals: 2 },
  { code: "CAD", symbol: "C$", name: { fr: "Dollar canadien", en: "Canadian Dollar"}, decimals: 2 },
  { code: "XAF", symbol: "CFA",name: { fr: "Franc CFA (CEMAC)","en":"CFA Franc CEMAC"}, decimals: 0 },
  { code: "XOF", symbol: "CFA",name: { fr: "Franc CFA (UEMOA)","en":"CFA Franc UEMOA"}, decimals: 0 },
  { code: "MAD", symbol: "MAD",name: { fr: "Dirham marocain", en: "Moroccan Dirham"}, decimals: 2 },
  { code: "NGN", symbol: "₦",  name: { fr: "Naira nigérian",  en: "Nigerian Naira" }, decimals: 2 },
  { code: "ZAR", symbol: "R",  name: { fr: "Rand sud-africain","en":"South African Rand"}, decimals: 2 },
  { code: "GHS", symbol: "₵",  name: { fr: "Cedi ghanéen",   en: "Ghanaian Cedi"  }, decimals: 2 },
  { code: "KES", symbol: "KSh",name: { fr: "Shilling kényan", en: "Kenyan Shilling" }, decimals: 2 },
];

export const CURRENCY_MAP = new Map<Currency, CurrencyConfig>(
  CURRENCIES.map((c) => [c.code, c])
);

export function formatCurrency(
  value: number,
  currency: Currency,
  locale: "fr" | "en",
  compact = false
): string {
  const config = CURRENCY_MAP.get(currency);
  const decimals = config?.decimals ?? 2;
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: Math.abs(value) >= 10_000 ? 0 : decimals,
    notation: compact && Math.abs(value) >= 1_000_000 ? "compact" : "standard",
  }).format(value);
}

export function formatNumber(value: number, locale: "fr" | "en"): string {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", {
    maximumFractionDigits: 1,
  }).format(value);
}
