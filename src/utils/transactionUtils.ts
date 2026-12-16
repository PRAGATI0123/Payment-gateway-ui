import type { CardType, PaymentPayload, Transaction } from '../types/payment';
import { CARD_TYPE_LABELS, detectCardType, getLast4 } from './cardUtils';

// "VISA •••• 4242"
export function getMaskedCard(cardType: CardType, last4: string): string {
  const brand = CARD_TYPE_LABELS[cardType] || 'Card';
  return `${brand} •••• ${last4}`;
}

// Runs every time history is saved to localStorage.
// A payment still "processing" when the page closes never got an answer,
// so it is saved as timed out instead of staying "processing" forever.
export function prepareHistoryForStorage(history: Transaction[]): Transaction[] {
  return history.map(
    (transaction): Transaction =>
      transaction.status === 'processing'
        ? {
            ...transaction,
            status: 'timeout',
            failureReason: 'Interrupted: the page was closed before the gateway responded',
          }
        : transaction,
  );
}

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
