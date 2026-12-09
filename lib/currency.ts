export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'KES';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number;
  locale: string;
  label: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    rate: 1.0,
    locale: 'en-US',
    label: 'USD ($)',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    rate: 0.92,
    locale: 'en-IE',
    label: 'EUR (€)',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    rate: 0.79,
    locale: 'en-GB',
    label: 'GBP (£)',
  },
  KES: {
    code: 'KES',
    symbol: 'KSh',
    rate: 129.0,
    locale: 'en-KE',
    label: 'KES (KSh)',
  },
};

export const CURRENCY_LIST: CurrencyConfig[] = [
  CURRENCIES.USD,
  CURRENCIES.EUR,
  CURRENCIES.GBP,
  CURRENCIES.KES,
];

export function isValidCurrency(value: string | null | undefined): value is CurrencyCode {
  return value === 'USD' || value === 'EUR' || value === 'GBP' || value === 'KES';
}

export function convertFromUsd(amountUsd: number, currency: CurrencyCode): number {
  if (!Number.isFinite(amountUsd)) return 0;
  return amountUsd * CURRENCIES[currency].rate;
}

export function convertToUsd(amountInCurrency: number, currency: CurrencyCode): number {
  if (!Number.isFinite(amountInCurrency)) return 0;
  return amountInCurrency / CURRENCIES[currency].rate;
}

export function formatCurrency(
  amountUsd: number,
  currency: CurrencyCode,
  options?: { compact?: boolean }
): string {
  const safeUsd = Number.isFinite(amountUsd) ? amountUsd : 0;
  const converted = safeUsd * CURRENCIES[currency].rate;
  const cfg = CURRENCIES[currency];

  if (options?.compact) {
    const abs = Math.abs(converted);
    const sign = converted < 0 ? '-' : '';
    const prefix = currency === 'KES' ? `${cfg.symbol} ` : cfg.symbol;
    if (abs >= 1_000_000_000) {
      return `${sign}${prefix}${(abs / 1_000_000_000).toFixed(1)}B`;
    }
    if (abs >= 1_000_000) {
      return `${sign}${prefix}${(abs / 1_000_000).toFixed(1)}M`;
    }
    if (abs >= 1_000) {
      return `${sign}${prefix}${Math.round(abs / 1_000)}K`;
    }
    return `${sign}${prefix}${Math.round(abs)}`;
  }

  const rounded = Math.round(converted);
  const formattedNumber = new Intl.NumberFormat(cfg.locale, {
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  const sign = rounded < 0 ? '-' : '';

  if (currency === 'KES') {
    return `${sign}KSh ${formattedNumber}`;
  }
  return `${sign}${cfg.symbol}${formattedNumber}`;
}
