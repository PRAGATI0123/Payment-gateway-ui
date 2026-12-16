import type { PaymentFormValues, PaymentPayload } from '../types/payment';
import { getDigitsOnly } from './cardUtils';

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
