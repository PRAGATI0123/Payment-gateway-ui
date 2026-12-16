import type { CardType } from '../types/payment';
import { CardBadge } from './CardBadge';
import { TextField } from './TextField';

interface CardInputProps {
  value: string;
  error: string;
  cardType: CardType;
  onChange: (value: string) => void;
  onBlur: () => void;
}

// Card number field with the detected brand badge inside it.
export function CardInput({ value, error, cardType, onChange, onBlur }: CardInputProps) {
  return (
    <TextField
      id="cardNumber"
      label="Card number"
      value={value}
      error={error}
      onChange={onChange}
      onBlur={onBlur}
      inputMode="numeric"
      autoComplete="cc-number"
      placeholder="1234 5678 9012 3456"
      addon={<CardBadge cardType={cardType} />}
    />
  );
}
