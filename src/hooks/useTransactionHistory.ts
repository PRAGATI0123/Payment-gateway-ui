import { usePaymentStore } from '../store/paymentStore';

export function useTransactionHistory() {
  const history = usePaymentStore((state) => state.history);
  const selectTransaction = usePaymentStore((state) => state.selectTransaction);
  const clearSelectedTransaction = usePaymentStore((state) => state.clearSelectedTransaction);

  // Found from the ID every time, so the details stay up to date
  // (e.g. a row that is still processing changes to success).
  const selectedTransaction = usePaymentStore(
    (state) =>
      state.history.find((transaction) => transaction.id === state.selectedTransactionId) ?? null,
  );

  return { history, selectedTransaction, selectTransaction, clearSelectedTransaction };
}
