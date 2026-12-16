// All shared TypeScript types for the payment flow live in this one file.

// The card brands we support. 'unknown' = we could not detect the brand yet.
export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';

// Currencies the user can pick in the amount field.
export type Currency = 'INR' | 'USD';

// The 5 states of the payment lifecycle (from the PDF).
export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

// The final result of one payment attempt (a payment can't "end" as idle or processing).
export type PaymentOutcome = Exclude<PaymentStatus, 'idle' | 'processing'>;

// What the gateway sends back. The "status" field tells us which shape we have.
export type GatewayResponse =
  | { status: 'success'; transactionId: string }
  | { status: 'failed'; transactionId: string; reason: string };

// What the frontend saves after an attempt finishes.
export interface PaymentResult {
  outcome: PaymentOutcome;
  message: string; // friendly text shown to the user
  failureReason?: string;
}

// The data we send to the gateway when the user clicks "Pay".
export interface PaymentPayload {
  transactionId: string; // same ID is reused for every retry
  cardholderName: string;
  cardNumber: string; // digits only, no spaces
  expiry: string; // "MM/YY"
  cvv: string;
  amount: number;
  currency: Currency;
}

// One row in the transaction history (saved in localStorage).
// We never save the full card number or the CVV, only the last 4 digits.
export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  timestamp: string; // ISO date string, e.g. "2026-12-16T10:30:00.000Z"
  cardholderName: string;
  cardLast4: string;
  cardType: CardType;
  attempts: number; // how many times we tried (max 3)
  failureReason?: string; // only filled when the payment failed or timed out
}

// What the user types in the form. Everything is a string because
// <input> values are always strings. We convert amount to a number later.
export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

// The fields that can have a validation error.
// Currency is a dropdown with fixed options, so it can never be invalid.
export type FormField = Exclude<keyof PaymentFormValues, 'currency'>;

// One error message per field. An empty string means "no error".
export type FormErrors = Record<FormField, string>;
