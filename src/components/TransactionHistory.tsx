import { useTransactionHistory } from '../hooks/useTransactionHistory';
import { formatAmount } from '../utils/currency';
import { formatDateTime } from '../utils/dateUtils';
import { StatusBadge } from './StatusBadge';
import { TransactionDetails } from './TransactionDetails';

// List of past transactions. Clicking one opens its details.
export function TransactionHistory() {
  const { history, selectedTransaction, selectTransaction, clearSelectedTransaction } =
    useTransactionHistory();

  if (selectedTransaction) {
    return (
      <section className="history-section">
        <TransactionDetails transaction={selectedTransaction} onBack={clearSelectedTransaction} />
      </section>
    );
  }

  return (
    <section className="history-section">
      <h2>Transaction history</h2>

      {history.length === 0 ? (
        <p className="history-empty">No transactions yet. Your payments will appear here.</p>
      ) : (
        <ul className="history-list">
          {history.map((transaction) => (
            <li key={transaction.id}>
              <button
                type="button"
                className="history-item"
                onClick={() => selectTransaction(transaction.id)}
              >
                <span className="history-id">{transaction.id}</span>
                <span className="history-amount">
                  {formatAmount(transaction.amount, transaction.currency)}
                </span>
                <span className="history-date">{formatDateTime(transaction.timestamp)}</span>
                <StatusBadge status={transaction.status} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
