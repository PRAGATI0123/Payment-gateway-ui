// A fake payment gateway. It behaves like a real API call:
// it takes some time, can succeed, fail or hang, and can be cancelled with an AbortSignal.

import type { GatewayResponse, PaymentPayload } from '../types/payment';

export const PROCESSING_DELAY_MS = 2000; // normal response time
export const SLOW_RESPONSE_DELAY_MS = 8000; // "hanging" response, longer than the 6s frontend timeout

const SUCCESS_CHANCE = 0.6; // 60%
const FAILURE_CHANCE = 0.25; // 25%
// The remaining 15% is the slow response that the frontend will time out on.

const FAILURE_REASONS = [
  'Insufficient funds',
  'Card declined by the bank',
  'Transaction limit exceeded',
];

// Thrown when there is no internet connection, so the request never reaches the gateway.
export class NetworkError extends Error {
  constructor(message = 'Network connection lost') {
    super(message);
    this.name = 'NetworkError';
  }
}

// Same error type the browser's fetch() throws when a request is aborted.
function createAbortError(): DOMException {
  return new DOMException('The payment request was cancelled', 'AbortError');
}

function pickFailureReason(): string {
  const index = Math.floor(Math.random() * FAILURE_REASONS.length);
  return FAILURE_REASONS[index];
}

export function processPayment(
  payload: PaymentPayload,
  signal: AbortSignal,
): Promise<GatewayResponse> {
  return new Promise((resolve, reject) => {
    // Already cancelled before we started.
    if (signal.aborted) {
      reject(createAbortError());
      return;
    }

    // Browser is offline: fail like a real network request would.
    if (navigator.onLine === false) {
      reject(new NetworkError());
      return;
    }

    const { transactionId } = payload;
    const roll = Math.random(); // a number from 0 up to (not including) 1

    const isSuccess = roll < SUCCESS_CHANCE; // 0.00 - 0.59
    const isFailure = !isSuccess && roll < SUCCESS_CHANCE + FAILURE_CHANCE; // 0.60 - 0.84
    // Anything else (0.85 - 0.99) is the slow response.

    const delay = isSuccess || isFailure ? PROCESSING_DELAY_MS : SLOW_RESPONSE_DELAY_MS;

    const response: GatewayResponse = isFailure
      ? { status: 'failed', transactionId, reason: pickFailureReason() }
      : { status: 'success', transactionId };

    const timerId = setTimeout(() => {
      signal.removeEventListener('abort', handleAbort);
      resolve(response);
    }, delay);

    // If the frontend cancels (e.g. after 6s), stop the timer and reject.
    function handleAbort() {
      clearTimeout(timerId);
      reject(createAbortError());
    }

    signal.addEventListener('abort', handleAbort, { once: true });
  });
}
