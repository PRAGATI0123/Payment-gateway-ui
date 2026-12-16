import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PaymentResult, PaymentStatus, Transaction } from '../types/payment';
import { prepareHistoryForStorage, upsertTransaction } from '../utils/transactionUtils';

interface PaymentState {
  // Data
  status: PaymentStatus;
  currentTransaction: Transaction | null;
  message: string;
  history: Transaction[];
  selectedTransactionId: string | null; // which history row is open in the details view

  // Actions
  startProcessing: (transaction: Transaction) => void;
  completePayment: (result: PaymentResult) => void;
  resetPayment: () => void;
  selectTransaction: (id: string) => void;
  clearSelectedTransaction: () => void;
}

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set) => ({
      status: 'idle',
      currentTransaction: null,
      message: '',
      history: [],
      selectedTransactionId: null,

      // Called right before each attempt (first try and every retry).
      startProcessing: (transaction) =>
        set((state) => ({
          status: 'processing',
          currentTransaction: transaction,
          message: '',
          history: upsertTransaction(state.history, transaction),
        })),

      // Called when an attempt ends with success, failed or timeout.
      completePayment: ({ outcome, message, failureReason }) =>
        set((state) => {
          if (state.currentTransaction === null) {
            return state; // nothing in progress, nothing to update
          }

          const updated: Transaction = {
            ...state.currentTransaction,
            status: outcome,
            failureReason,
          };

          return {
            status: outcome,
            message,
            currentTransaction: updated,
            history: upsertTransaction(state.history, updated),
          };
        }),

      // Back to an empty form for a new payment. History is kept.
      resetPayment: () =>
        set({
          status: 'idle',
          currentTransaction: null,
          message: '',
        }),

      selectTransaction: (id) => set({ selectedTransactionId: id }),

      clearSelectedTransaction: () => set({ selectedTransactionId: null }),
    }),
    {
      name: 'payment-gateway-history', // the localStorage key
      storage: createJSONStorage(() => localStorage),
      // Save ONLY the history. The current payment status is not saved,
      // so a refresh never leaves the app stuck on "processing".
      partialize: (state) => ({ history: prepareHistoryForStorage(state.history) }),
    },
  ),
);
