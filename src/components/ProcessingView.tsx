import { useEffect, useRef } from 'react';
import { useDelayedFlag } from '../hooks/useDelayedFlag';
import { useLeaveWarning } from '../hooks/useLeaveWarning';
import { SLOW_PAYMENT_NOTICE_MS } from '../utils/paymentUtils';

interface ProcessingViewProps {
  attemptLabel: string;
}

// Spinner shown while the gateway is working on the payment.
export function ProcessingView({ attemptLabel }: ProcessingViewProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isSlow = useDelayedFlag(SLOW_PAYMENT_NOTICE_MS);
  useLeaveWarning();

  // The Pay/Retry button the user clicked has disappeared,
  // so move focus to this heading instead of losing it.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="status-card">
      <div className="spinner" aria-hidden="true" />
      <h2 ref={headingRef} tabIndex={-1} className="focus-heading">
        Processing your payment…
      </h2>
      <p className="attempt-count">{attemptLabel}</p>
      <p className="status-message">Please don't close or refresh this page.</p>
      <p className="slow-notice" role="status">
        {isSlow ? 'This is taking longer than usual. Please keep this page open.' : ''}
      </p>
    </section>
  );
}
