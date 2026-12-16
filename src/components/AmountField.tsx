import type { Currency } from '../types/payment';
import { CURRENCIES, isCurrency } from '../utils/currency';
import { TextField } from './TextField';

interface AmountFieldProps {
  amount: string;
  currency: Currency;
  error: string;
  onAmountChange: (value: string) => void;
  onCurrencyChange: (currency: Currency) => void;
  onBlur: () => void;
}

// Currency dropdown and amount input side by side.
export function AmountField({
  amount,
  currency,
  error,
  onAmountChange,
  onCurrencyChange,
  onBlur,
}: AmountFieldProps) {
  function handleCurrencySelect(value: string) {
    if (isCurrency(value)) {
      onCurrencyChange(value);
    }
  }

  return (
    <div className="amount-row">
      <div className="field">
        <label htmlFor="currency">Currency</label>
        <select
          id="currency"
          name="currency"
          className="input"
          value={currency}
          onChange={(event) => handleCurrencySelect(event.target.value)}
        >
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </div>
      <TextField
        id="amount"
        label="Amount"
        value={amount}
        error={error}
        onChange={onAmountChange}
        onBlur={onBlur}
        inputMode="decimal"
        placeholder="0.00"
      />
    </div>
  );
}
