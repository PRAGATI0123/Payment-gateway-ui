import type { PaymentFormValues, PaymentPayload, PaymentStatus } from '../types/payment';
import { getDigitsOnly } from './cardUtils';

// A payment can be tried at most 3 times (first try + 2 retries).
export const MAX_ATTEMPTS = 3;

// Only failed or timed-out payments can be retried.
export function isRetryableStatus(status: PaymentStatus): boolean {
  return status === 'failed' || status === 'timeout';
}

export function canRetryPayment(status: PaymentStatus, attempts: number): boolean {
  return isRetryableStatus(status) && attempts < MAX_ATTEMPTS;
}

// Turns what the user typed into the clean data the gateway expects.
export function buildPaymentPayload(
  values: PaymentFormValues,
  transactionId: string,
): PaymentPayload {
  return {
    transactionId,
    cardholderName: values.cardholderName.trim(),
    cardNumber: getDigitsOnly(values.cardNumber), // "4242 4242 ..." -> "42424242..."
    expiry: values.expiry,
    cvv: values.cvv,
    amount: Number(values.amount), // "1500.50" -> 1500.5
    currency: values.currency,
  };
}
