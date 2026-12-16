import { useEffect, useRef } from 'react';
import type { PaymentOutcome, Transaction } from '../types/payment';
import { formatAmount } from '../utils/currency';
import { isRetryableStatus, MAX_ATTEMPTS } from '../utils/paymentUtils';

interface ResultViewProps {
  outcome: PaymentOutcome;
  message: string;
  attemptLabel: string;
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

// A different result screen for success, failed and timeout.
export function ResultView({
  outcome,
  message,
  attemptLabel,
  transaction,
  canRetry,
  retriesExhausted,
  onRetry,
  onNewPayment,
}: ResultViewProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the result so keyboard and screen reader users hear it right away.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const content = OUTCOME_CONTENT[outcome];
  const showRetryButton = isRetryableStatus(outcome);

  return (
    <section className={`status-card status-${outcome}`}>
      <div className="status-icon" aria-hidden="true">
        {content.icon}
      </div>
      <h2 ref={headingRef} tabIndex={-1} className="focus-heading">
        {content.title}
      </h2>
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
