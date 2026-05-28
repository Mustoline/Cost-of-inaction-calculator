import type { CurrencyCode } from "../types/estimate";

interface FormatCurrencyOptions {
  compact?: boolean;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
}

export function formatCurrency(
  value: number,
  currency: CurrencyCode,
  options: FormatCurrencyOptions = {},
): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    notation: options.compact ? "compact" : "standard",
    minimumFractionDigits: options.minimumFractionDigits ?? 0,
    maximumFractionDigits: options.maximumFractionDigits ?? 0,
  }).format(value);
}

export function formatWhole(value: number): string {
  return new Intl.NumberFormat("en", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat("en", {
    maximumFractionDigits: value % 1 === 0 ? 0 : 1,
  }).format(value);
}

