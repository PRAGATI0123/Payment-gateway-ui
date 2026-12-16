import { create } from 'zustand';
import type { PaymentResult, PaymentStatus, Transaction } from '../types/payment';
import { upsertTransaction } from '../utils/transactionUtils';

interface PaymentState {
  // Data
  status: PaymentStatus;
  currentTransaction: Transaction | null;
  message: string;
  history: Transaction[];

  // Actions
  startProcessing: (transaction: Transaction) => void;
  completePayment: (result: PaymentResult) => void;
  resetPayment: () => void;
}

export const usePaymentStore = create<PaymentState>()((set) => ({
  status: 'idle',
  currentTransaction: null,
  message: '',
  history: [],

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
}));
