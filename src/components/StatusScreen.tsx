import type { PaymentOutcome, PaymentStatus, Transaction } from '../types/payment';
import { formatAmount } from '../utils/currency';

interface StatusScreenProps {
  status: PaymentStatus;
  message: string;
  transaction: Transaction | null;
  onNewPayment: () => void;
}

const OUTCOME_CONTENT: Record<PaymentOutcome, { title: string; icon: string }> = {
  success: { title: 'Payment successful', icon: '✓' },
  failed: { title: 'Payment failed', icon: '✕' },
  timeout: { title: 'Payment timed out', icon: '!' },
};

// Shows the processing state, then a different result screen for each outcome.
export function StatusScreen({ status, message, transaction, onNewPayment }: StatusScreenProps) {
  if (status === 'idle') {
    return null;
  }

  if (status === 'processing') {
    return (
      <section className="status-card" role="status">
        <div className="spinner" aria-hidden="true" />
        <h2>Processing your payment…</h2>
        <p className="status-message">Please don't close or refresh this page.</p>
      </section>
    );
  }

  const content = OUTCOME_CONTENT[status];

  return (
    <section className={`status-card status-${status}`}>
      <div className="status-icon" aria-hidden="true">
        {content.icon}
      </div>
      <h2>{content.title}</h2>
      <p className="status-message">{message}</p>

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

      <button type="button" className="pay-button" onClick={onNewPayment}>
        Make another payment
      </button>
    </section>
  );
}
