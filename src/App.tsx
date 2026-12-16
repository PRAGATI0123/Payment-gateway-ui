import { useState } from 'react';
import { PaymentForm } from './components/PaymentForm';
import { StatusScreen } from './components/StatusScreen';
import { TransactionHistory } from './components/TransactionHistory';
import { usePayment } from './hooks/usePayment';

function App() {
  const {
    status,
    message,
    currentTransaction,
    canRetry,
    retriesExhausted,
    pay,
    retry,
    startNewPayment,
  } = usePayment();

  // Focus the form only when coming back from a result, not on the first page load.
  const [focusFormOnShow, setFocusFormOnShow] = useState(false);

  function handleNewPayment() {
    setFocusFormOnShow(true);
    startNewPayment();
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Payment Gateway</h1>
        <p>Enter your card details to complete the payment.</p>
        <p className="demo-notice">
          <strong>Demo project.</strong> No real payment is made and nothing is sent anywhere. Do
          not enter a real card. Use a test number like 4242 4242 4242 4242.
        </p>
      </header>

      {status === 'idle' ? (
        <PaymentForm onValidSubmit={pay} focusOnMount={focusFormOnShow} />
      ) : (
        <StatusScreen
          status={status}
          message={message}
          transaction={currentTransaction}
          canRetry={canRetry}
          retriesExhausted={retriesExhausted}
          onRetry={retry}
          onNewPayment={handleNewPayment}
        />
      )}

      <TransactionHistory />
    </main>
  );
}

export default App;
