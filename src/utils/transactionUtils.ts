import type { Transaction } from '../types/payment';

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
