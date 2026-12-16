import { useState, type FormEvent } from 'react';
import type { Currency, FormField, PaymentFormValues } from '../types/payment';
import { detectCardType, formatCardNumber, formatCvv, formatExpiry } from '../utils/cardUtils';
import { formatAmount } from '../utils/currency';
import { isFormValid, validateForm } from '../utils/validation';

const INITIAL_VALUES: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

// A field is "touched" once the user has left it (blur).
const INITIAL_TOUCHED: Record<FormField, boolean> = {
  cardholderName: false,
  cardNumber: false,
  expiry: false,
  cvv: false,
  amount: false,
};

// Applies the right auto-formatting for each field.
function formatFieldValue(field: FormField, value: string, values: PaymentFormValues): string {
  switch (field) {
    case 'cardNumber':
      return formatCardNumber(value);
    case 'expiry':
      return formatExpiry(value);
    case 'cvv':
      return formatCvv(value, detectCardType(values.cardNumber));
    default:
      return value;
  }
}

export function usePaymentForm(onValidSubmit: (values: PaymentFormValues) => void) {
  const [values, setValues] = useState<PaymentFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Record<FormField, boolean>>(INITIAL_TOUCHED);

  // Derived from values on every render, so they are never out of date.
  const cardType = detectCardType(values.cardNumber);
  const errors = validateForm(values);
  const isValid = isFormValid(errors);

  const payLabel =
    errors.amount === '' ? `Pay ${formatAmount(Number(values.amount), values.currency)}` : 'Pay';

  function handleChange(field: FormField, value: string) {
    setValues((prev) => ({ ...prev, [field]: formatFieldValue(field, value, prev) }));
  }

  function handleCurrencyChange(currency: Currency) {
    setValues((prev) => ({ ...prev, currency }));
  }

  function handleBlur(field: FormField) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  // Errors are shown only after the user has left the field once.
  // After that they update live as the user types.
  function getFieldError(field: FormField): string {
    return touched[field] ? errors[field] : '';
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValid) {
      return;
    }
    onValidSubmit(values);
  }

  return {
    values,
    cardType,
    isValid,
    payLabel,
    getFieldError,
    handleChange,
    handleBlur,
    handleCurrencyChange,
    handleSubmit,
  };
}
