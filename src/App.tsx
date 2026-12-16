import { PaymentForm } from './components/PaymentForm';
import { StatusScreen } from './components/StatusScreen';
import { usePayment } from './hooks/usePayment';

function App() {
  const { status, message, currentTransaction, pay, startNewPayment } = usePayment();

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
          onNewPayment={startNewPayment}
        />
      )}
    </main>
  );
}

export default App;
