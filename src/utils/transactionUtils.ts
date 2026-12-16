import type { PaymentPayload, Transaction } from '../types/payment';
import { detectCardType, getLast4 } from './cardUtils';

// Builds the history record for a payment attempt.
// Only safe details are kept: no full card number and no CVV.
export function createTransaction(payload: PaymentPayload, attempts: number): Transaction {
  return {
    id: payload.transactionId,
    amount: payload.amount,
    currency: payload.currency,
    status: 'processing',
    timestamp: new Date().toISOString(),
    cardholderName: payload.cardholderName,
    cardLast4: getLast4(payload.cardNumber),
    cardType: detectCardType(payload.cardNumber),
    attempts,
  };
}

// "Upsert" = update if it exists, insert if it doesn't.
// Retries reuse the same transaction ID, so they replace the existing row
// instead of adding a duplicate. New transactions go to the top of the list.
export function upsertTransaction(history: Transaction[], transaction: Transaction): Transaction[] {
  const exists = history.some((item) => item.id === transaction.id);

  if (exists) {
    return history.map((item) => (item.id === transaction.id ? transaction : item));
  }

  return [transaction, ...history];
}
