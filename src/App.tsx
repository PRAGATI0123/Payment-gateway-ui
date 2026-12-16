import { useState } from 'react';
import { PaymentForm } from './components/PaymentForm';
import type { PaymentFormValues } from './types/payment';
import { formatAmount } from './utils/currency';

function App() {
  // Temporary: the real payment flow replaces this in Step 4.
  const [message, setMessage] = useState('');

  function handleValidSubmit(values: PaymentFormValues) {
    const amount = formatAmount(Number(values.amount), values.currency);
    setMessage(`Form is valid. Ready to pay ${amount}.`);
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Payment Gateway</h1>
        <p>Enter your card details to complete the payment.</p>
      </header>

      <PaymentForm onValidSubmit={handleValidSubmit} />

      {message && (
        <p className="form-message" role="status">
          {message}
        </p>
      )}
    </main>
  );
}

export default App;
