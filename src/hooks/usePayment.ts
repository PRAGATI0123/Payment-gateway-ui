import { NetworkError, processPayment } from '../services/mockGateway';
import { usePaymentStore } from '../store/paymentStore';
import type {
  GatewayResponse,
  PaymentFormValues,
  PaymentPayload,
  PaymentResult,
} from '../types/payment';
import { buildPaymentPayload } from '../utils/paymentUtils';
import { createTransaction } from '../utils/transactionUtils';

// The frontend stops waiting for the gateway after 6 seconds.
export const FRONTEND_TIMEOUT_MS = 6000;

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

// The gateway answered: success, or a decline from the bank (an API failure).
function getResultFromResponse(response: GatewayResponse): PaymentResult {
  if (response.status === 'success') {
    return { outcome: 'success', message: 'Your payment was completed successfully.' };
  }

  return {
    outcome: 'failed',
    message: `Your bank declined the payment: ${response.reason}.`,
    failureReason: response.reason,
  };
}

// The request itself failed: timeout, no internet, or something unexpected.
// Raw error objects are never shown to the user, only these friendly messages.
function getResultFromError(error: unknown): PaymentResult {
  if (isAbortError(error)) {
    return {
      outcome: 'timeout',
      message: 'The payment gateway did not respond in time, so we cancelled the request.',
      failureReason: 'Gateway timeout',
    };
  }

  if (error instanceof NetworkError) {
    return {
      outcome: 'failed',
      message: "We couldn't reach the payment server. Please check your internet connection.",
      failureReason: 'Network error',
    };
  }

  return {
    outcome: 'failed',
    message: 'Something went wrong while processing your payment. Please try again.',
    failureReason: 'Unexpected error',
  };
}

export function usePayment() {
  // Each selector re-renders this component only when that value changes.
  const status = usePaymentStore((state) => state.status);
  const message = usePaymentStore((state) => state.message);
  const currentTransaction = usePaymentStore((state) => state.currentTransaction);
  const startProcessing = usePaymentStore((state) => state.startProcessing);
  const completePayment = usePaymentStore((state) => state.completePayment);
  const resetPayment = usePaymentStore((state) => state.resetPayment);

  // Sends one attempt to the gateway and cancels it if it takes longer than 6 seconds.
  async function sendPayment(payload: PaymentPayload) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FRONTEND_TIMEOUT_MS);

    try {
      const response = await processPayment(payload, controller.signal);
      completePayment(getResultFromResponse(response));
    } catch (error) {
      completePayment(getResultFromError(error));
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async function pay(values: PaymentFormValues) {
    // Read the latest status directly from the store so a double click
    // can never start two payments at the same time.
    if (usePaymentStore.getState().status === 'processing') {
      return;
    }

    // One ID per payment, created before the first attempt (idempotency key).
    const payload = buildPaymentPayload(values, crypto.randomUUID());

    startProcessing(createTransaction(payload, 1));
    await sendPayment(payload);
  }

  function startNewPayment() {
    resetPayment();
  }

  return { status, message, currentTransaction, pay, startNewPayment };
}
