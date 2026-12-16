// Small pure helper functions for card numbers, expiry and CVV.
// "Pure" = same input always gives the same output, no side effects.
// That makes them easy to test and safe to reuse anywhere.

import type { CardType } from '../types/payment';

// Remove everything that is not a digit: "4242 4242-42" -> "42424242"
export function getDigitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

// Find the card brand from the first digits of the number.
//   Visa       -> starts with 4
//   Mastercard -> starts with 51 to 55, or 2221 to 2720
//   Amex       -> starts with 34 or 37
export function detectCardType(cardNumber: string): CardType {
  const digits = getDigitsOnly(cardNumber);

  if (digits.startsWith('34') || digits.startsWith('37')) {
    return 'amex';
  }

  if (digits.startsWith('4')) {
    return 'visa';
  }

  const firstTwo = Number(digits.slice(0, 2));
  if (digits.length >= 2 && firstTwo >= 51 && firstTwo <= 55) {
    return 'mastercard';
  }

  const firstFour = Number(digits.slice(0, 4));
  if (digits.length >= 4 && firstFour >= 2221 && firstFour <= 2720) {
    return 'mastercard';
  }

  return 'unknown';
}

// Amex cards have 15 digits, Visa and Mastercard have 16.
export function getCardNumberLength(cardType: CardType): number {
  return cardType === 'amex' ? 15 : 16;
}

// Amex CVV is 4 digits, the others are 3.
export function getCvvLength(cardType: CardType): number {
  return cardType === 'amex' ? 4 : 3;
}

// Display names for the card badge and the card preview.
export const CARD_TYPE_LABELS: Record<CardType, string> = {
  visa: 'VISA',
  mastercard: 'Mastercard',
  amex: 'AMEX',
  unknown: '',
};

// Split text into groups of up to 4 characters joined by a space.
// "4242424242" -> "4242 4242 42"
function groupInFours(text: string): string {
  const groups = text.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}

// Add a space after every 4 digits as the user types.
// "4242424242424242" -> "4242 4242 4242 4242"
export function formatCardNumber(value: string): string {
  const cardType = detectCardType(value);
  const maxLength = getCardNumberLength(cardType);
  const digits = getDigitsOnly(value).slice(0, maxLength);

  return groupInFours(digits);
}

// Card number for the card preview: typed digits, then dots for the rest.
// "4242 42" -> "4242 42•• •••• ••••"
export function getPreviewCardNumber(cardNumber: string): string {
  const cardType = detectCardType(cardNumber);
  const digits = getDigitsOnly(cardNumber);
  const padded = digits.padEnd(getCardNumberLength(cardType), '•');

  return groupInFours(padded);
}

// Turn typed digits into MM/YY. "1228" -> "12/28"
// The slash only appears once the 3rd digit is typed, so Backspace works normally.
export function formatExpiry(value: string): string {
  const digits = getDigitsOnly(value).slice(0, 4);

  if (digits.length <= 2) {
    return digits;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

// Keep only digits and cut the CVV to the right length for the card brand.
export function formatCvv(value: string, cardType: CardType): string {
  return getDigitsOnly(value).slice(0, getCvvLength(cardType));
}

// Last 4 digits, used in the history list: "4242 4242 4242 1234" -> "1234"
export function getLast4(cardNumber: string): string {
  return getDigitsOnly(cardNumber).slice(-4);
}
