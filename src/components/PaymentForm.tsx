import { useEffect, useRef } from 'react';
import { usePaymentForm } from '../hooks/usePaymentForm';
import type { PaymentFormValues } from '../types/payment';
import { AmountField } from './AmountField';
import { CardInput } from './CardInput';
import { CardPreview } from './CardPreview';
import { TextField } from './TextField';

interface PaymentFormProps {
  onValidSubmit: (values: PaymentFormValues) => void;
  focusOnMount?: boolean; // true when coming back from a result screen
}

export function PaymentForm({ onValidSubmit, focusOnMount = false }: PaymentFormProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusOnMount) {
      nameInputRef.current?.focus();
    }
  }, [focusOnMount]);

  const {
    values,
    cardType,
    isValid,
    payLabel,
    getFieldError,
    handleChange,
    handleBlur,
    handleCurrencyChange,
    handleSubmit,
  } = usePaymentForm(onValidSubmit);

  return (
    <div className="payment-layout">
      <CardPreview
        cardNumber={values.cardNumber}
        cardholderName={values.cardholderName}
        expiry={values.expiry}
        cardType={cardType}
      />

      <form className="payment-form" onSubmit={handleSubmit} noValidate>
        <TextField
          id="cardholderName"
          label="Cardholder name"
          value={values.cardholderName}
          error={getFieldError('cardholderName')}
          onChange={(value) => handleChange('cardholderName', value)}
          onBlur={() => handleBlur('cardholderName')}
          autoComplete="cc-name"
          placeholder="Name on card"
          inputRef={nameInputRef}
        />

        <CardInput
          value={values.cardNumber}
          error={getFieldError('cardNumber')}
          cardType={cardType}
          onChange={(value) => handleChange('cardNumber', value)}
          onBlur={() => handleBlur('cardNumber')}
        />

        <div className="field-row">
          <TextField
            id="expiry"
            label="Expiry (MM/YY)"
            value={values.expiry}
            error={getFieldError('expiry')}
            onChange={(value) => handleChange('expiry', value)}
            onBlur={() => handleBlur('expiry')}
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/YY"
            maxLength={5}
          />
          <TextField
            id="cvv"
            label="CVV"
            type="password"
            value={values.cvv}
            error={getFieldError('cvv')}
            onChange={(value) => handleChange('cvv', value)}
            onBlur={() => handleBlur('cvv')}
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder={cardType === 'amex' ? '4 digits' : '3 digits'}
            maxLength={4}
          />
        </div>

        <AmountField
          amount={values.amount}
          currency={values.currency}
          error={getFieldError('amount')}
          onAmountChange={(value) => handleChange('amount', value)}
          onCurrencyChange={handleCurrencyChange}
          onBlur={() => handleBlur('amount')}
        />

        <button
          type="submit"
          className="pay-button"
          disabled={!isValid}
          aria-describedby={isValid ? undefined : 'pay-hint'}
        >
          {payLabel}
        </button>
        {!isValid && (
          <p id="pay-hint" className="form-hint">
            Fill in all fields correctly to enable payment.
          </p>
        )}
      </form>
    </div>
  );
}
