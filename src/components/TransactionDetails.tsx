import type { Transaction } from '../types/payment';
import { formatAmount } from '../utils/currency';
import { formatDateTime } from '../utils/dateUtils';
import { MAX_ATTEMPTS } from '../utils/paymentUtils';
import { getMaskedCard } from '../utils/transactionUtils';
import { StatusBadge } from './StatusBadge';

interface TransactionDetailsProps {
  transaction: Transaction;
  onBack: () => void;
}

// Full details of one past transaction.
export function TransactionDetails({ transaction, onBack }: TransactionDetailsProps) {
  return (
    <div className="transaction-details">
      <button type="button" className="back-button" onClick={onBack}>
        <span aria-hidden="true">← </span>Back to all transactions
      </button>

      <h2>Transaction details</h2>

      <dl className="details-list">
        <div>
          <dt>Status</dt>
          <dd>
            <StatusBadge status={transaction.status} />
          </dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>{formatAmount(transaction.amount, transaction.currency)}</dd>
        </div>
        <div>
          <dt>Date and time</dt>
          <dd>{formatDateTime(transaction.timestamp)}</dd>
        </div>
        <div>
          <dt>Cardholder</dt>
          <dd>{transaction.cardholderName}</dd>
        </div>
        <div>
          <dt>Card</dt>
          <dd>{getMaskedCard(transaction.cardType, transaction.cardLast4)}</dd>
        </div>
        <div>
          <dt>Attempts</dt>
          <dd>
            {transaction.attempts} of {MAX_ATTEMPTS}
          </dd>
        </div>
        {transaction.failureReason && (
          <div>
            <dt>Reason</dt>
            <dd>{transaction.failureReason}</dd>
          </div>
        )}
        <div>
          <dt>Transaction ID</dt>
          <dd className="transaction-id">{transaction.id}</dd>
        </div>
      </dl>
    </div>
  );
}
