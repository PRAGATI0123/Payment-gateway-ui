import type { PaymentOutcome, PaymentStatus, Transaction } from '../types/payment';
import { formatAmount } from '../utils/currency';
import { isRetryableStatus, MAX_ATTEMPTS } from '../utils/paymentUtils';

interface StatusScreenProps {
  status: PaymentStatus;
  message: string;
  transaction: Transaction | null;
  canRetry: boolean;
  retriesExhausted: boolean;
  onRetry: () => void;
  onNewPayment: () => void;
}

const OUTCOME_CONTENT: Record<PaymentOutcome, { title: string; icon: string }> = {
  success: { title: 'Payment successful', icon: '✓' },
  failed: { title: 'Payment failed', icon: '✕' },
  timeout: { title: 'Payment timed out', icon: '!' },
};

// Shows the processing state, then a different result screen for each outcome.
export function StatusScreen({
  status,
  message,
  transaction,
  canRetry,
  retriesExhausted,
  onRetry,
  onNewPayment,
}: StatusScreenProps) {
  if (status === 'idle') {
    return null;
  }

  const attemptLabel = transaction ? `Attempt ${transaction.attempts} of ${MAX_ATTEMPTS}` : '';

  if (status === 'processing') {
    return (
      <section className="status-card" role="status">
        <div className="spinner" aria-hidden="true" />
        <h2>Processing your payment…</h2>
        <p className="attempt-count">{attemptLabel}</p>
        <p className="status-message">Please don't close or refresh this page.</p>
      </section>
    );
  }

  const content = OUTCOME_CONTENT[status];
  const showRetryButton = isRetryableStatus(status);

  return (
    <section className={`status-card status-${status}`}>
      <div className="status-icon" aria-hidden="true">
        {content.icon}
      </div>
      <h2>{content.title}</h2>
      <p className="attempt-count">{attemptLabel}</p>
      <p className="status-message">{message}</p>

      {retriesExhausted && (
        <p className="final-failure">
          We couldn't complete this payment after {MAX_ATTEMPTS} attempts. Please try again later
          or use a different card.
        </p>
      )}

      {transaction && (
        <dl className="status-details">
          <div>
            <dt>Amount</dt>
            <dd>{formatAmount(transaction.amount, transaction.currency)}</dd>
          </div>
          <div>
            <dt>Transaction ID</dt>
            <dd className="transaction-id">{transaction.id}</dd>
          </div>
        </dl>
      )}

      <div className="status-actions">
        {showRetryButton && (
          <button type="button" className="pay-button" onClick={onRetry} disabled={!canRetry}>
            Retry payment
          </button>
        )}
        <button
          type="button"
          className={showRetryButton ? 'secondary-button' : 'pay-button'}
          onClick={onNewPayment}
        >
          Make another payment
        </button>
      </div>
    </section>
  );
}
