import type { PaymentStatus } from '../types/payment';
import { STATUS_LABELS } from '../utils/paymentUtils';

interface StatusBadgeProps {
  status: PaymentStatus;
}

// Coloured pill showing a transaction's status.
export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={`status-badge status-badge-${status}`}>{STATUS_LABELS[status]}</span>;
}
