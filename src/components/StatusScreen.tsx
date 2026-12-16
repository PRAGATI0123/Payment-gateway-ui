import type { PaymentStatus, Transaction } from '../types/payment';
import { MAX_ATTEMPTS } from '../utils/paymentUtils';
import { ProcessingView } from './ProcessingView';
import { ResultView } from './ResultView';

interface StatusScreenProps {
  status: PaymentStatus;
  message: string;
  transaction: Transaction | null;
  canRetry: boolean;
  retriesExhausted: boolean;
  onRetry: () => void;
  onNewPayment: () => void;
}

// Picks the right screen for the current payment status.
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
    return <ProcessingView attemptLabel={attemptLabel} />;
  }

  return (
    <ResultView
      outcome={status}
      message={message}
      attemptLabel={attemptLabel}
      transaction={transaction}
      canRetry={canRetry}
      retriesExhausted={retriesExhausted}
      onRetry={onRetry}
      onNewPayment={onNewPayment}
    />
  );
}
