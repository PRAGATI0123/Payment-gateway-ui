import type { Currency } from '../types/payment';

// Options shown in the currency dropdown.
export const CURRENCIES: Currency[] = ['INR', 'USD'];

// Checks that a plain string (e.g. from a <select>) is one of our currencies.
export function isCurrency(value: string): value is Currency {
  return value === 'INR' || value === 'USD';
}

// 500 + 'INR' -> "₹500.00", 500 + 'USD' -> "$500.00"
export function formatAmount(amount: number, currency: Currency): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';

  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}
