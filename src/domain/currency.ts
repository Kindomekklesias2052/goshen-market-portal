export type CurrencyCode = 'USD' | 'KES' | 'UGX' | 'NGN' | 'ZAR' | 'GBP' | 'EUR';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateFromUsd: number;
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', rateFromUsd: 1, decimals: 0 },
  KES: { code: 'KES', symbol: 'KSh ', label: 'KES (Kenya)', rateFromUsd: 129, decimals: 0 },
  UGX: { code: 'UGX', symbol: 'USh ', label: 'UGX (Uganda)', rateFromUsd: 3700, decimals: 0 },
  NGN: { code: 'NGN', symbol: '₦', label: 'NGN (Nigeria)', rateFromUsd: 1550, decimals: 0 },
  ZAR: { code: 'ZAR', symbol: 'R', label: 'ZAR (South Africa)', rateFromUsd: 18.2, decimals: 0 },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (UK)', rateFromUsd: 0.79, decimals: 0 },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (Europe)', rateFromUsd: 0.92, decimals: 0 },
};

export const CURRENCY_LIST: CurrencyConfig[] = Object.values(CURRENCIES);

export function formatMoney(amountUsd: number, code: CurrencyCode, allowCents = false): string {
  const cfg = CURRENCIES[code] ?? CURRENCIES.USD;
  const converted = amountUsd * cfg.rateFromUsd;
  const maxFrac = allowCents && cfg.rateFromUsd < 10 ? 2 : cfg.decimals;
  return `${cfg.symbol}${converted.toLocaleString(undefined, {
    minimumFractionDigits: maxFrac,
    maximumFractionDigits: maxFrac,
  })}`;
}
