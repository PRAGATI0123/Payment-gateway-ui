// One validation function per form field.
// Each function returns an error message, or an empty string ('') when the value is valid.

import type { CardType, FormErrors, PaymentFormValues } from '../types/payment';
import { detectCardType, getCardNumberLength, getCvvLength, getDigitsOnly } from './cardUtils';

const MAX_AMOUNT = 1000000;

export function validateCardholderName(name: string): string {
  const trimmed = name.trim();

  if (trimmed === '') {
    return 'Cardholder name is required';
  }
  if (trimmed.length < 2) {
    return 'Name must be at least 2 characters';
  }
  // Letters, spaces, dots, apostrophes and hyphens only (e.g. "Mary-Jane O'Neil")
  if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
    return 'Name can only contain letters and spaces';
  }
  return '';
}

export function validateCardNumber(cardNumber: string): string {
  const digits = getDigitsOnly(cardNumber);

  if (digits === '') {
    return 'Card number is required';
  }

  const cardType = detectCardType(digits);
  if (cardType === 'unknown') {
    // With fewer than 4 digits we cannot be sure of the brand yet.
    return digits.length < 4
      ? 'Card number is incomplete'
      : 'Only Visa, Mastercard and Amex cards are supported';
  }

  const requiredLength = getCardNumberLength(cardType);
  if (digits.length !== requiredLength) {
    return `Card number must be ${requiredLength} digits`;
  }
  return '';
}

// "today" is a parameter so we can test with any date.
// In the app we just call validateExpiry(value) and it uses the real date.
export function validateExpiry(expiry: string, today: Date = new Date()): string {
  if (expiry.trim() === '') {
    return 'Expiry date is required';
  }
  if (!/^\d{2}\/\d{2}$/.test(expiry)) {
    return 'Enter expiry as MM/YY';
  }

  const month = Number(expiry.slice(0, 2));
  const year = 2000 + Number(expiry.slice(3, 5)); // "28" -> 2028

  if (month < 1 || month > 12) {
    return 'Month must be between 01 and 12';
  }

  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1; // getMonth() is 0-based (Jan = 0)

  // A card works until the END of its expiry month, so the current month is still valid.
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'This card has expired';
  }
  return '';
}

export function validateCvv(cvv: string, cardType: CardType): string {
  if (cvv === '') {
    return 'CVV is required';
  }
  if (!/^\d+$/.test(cvv)) {
    return 'CVV can only contain digits';
  }

  const requiredLength = getCvvLength(cardType);
  if (cvv.length !== requiredLength) {
    return `CVV must be ${requiredLength} digits`;
  }
  return '';
}

export function validateAmount(amount: string): string {
  const trimmed = amount.trim();

  if (trimmed === '') {
    return 'Amount is required';
  }
  // Only a positive number with at most 2 decimal places: "500", "99.5", "10.25"
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return 'Enter a valid amount (max 2 decimal places)';
  }

  const value = Number(trimmed);
  if (value <= 0) {
    return 'Amount must be greater than 0';
  }
  if (value > MAX_AMOUNT) {
    return 'Amount cannot be more than 1,000,000';
  }
  return '';
}

// Validate every field at once. The CVV rule depends on the card number,
// so we detect the card type here and pass it in.
export function validateForm(values: PaymentFormValues): FormErrors {
  const cardType = detectCardType(values.cardNumber);

  return {
    cardholderName: validateCardholderName(values.cardholderName),
    cardNumber: validateCardNumber(values.cardNumber),
    expiry: validateExpiry(values.expiry),
    cvv: validateCvv(values.cvv, cardType),
    amount: validateAmount(values.amount),
  };
}

// The form is valid only when every error message is empty.
export function isFormValid(errors: FormErrors): boolean {
  return Object.values(errors).every((message) => message === '');
}
