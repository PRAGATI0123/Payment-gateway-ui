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

  return (
    <main className="app">
      <header className="app-header">
        <h1>Payment Gateway</h1>
        <p>Enter your card details to complete the payment.</p>
      </header>

      {status === 'idle' ? (
        <PaymentForm onValidSubmit={pay} />
      ) : (
        <StatusScreen
          status={status}
          message={message}
          transaction={currentTransaction}
          canRetry={canRetry}
          retriesExhausted={retriesExhausted}
          onRetry={retry}
          onNewPayment={startNewPayment}
        />
      )}

      <TransactionHistory />
    </main>
  );
}

export default App;
