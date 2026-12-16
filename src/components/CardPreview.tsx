import type { CardType } from '../types/payment';
import { getPreviewCardNumber } from '../utils/cardUtils';
import { CardBadge } from './CardBadge';

interface CardPreviewProps {
  cardNumber: string;
  cardholderName: string;
  expiry: string;
  cardType: CardType;
}

// Visual card that updates live as the user fills in the form.
// Hidden from screen readers because it repeats what is already in the form fields.
export function CardPreview({ cardNumber, cardholderName, expiry, cardType }: CardPreviewProps) {
  return (
    <div className={`card-preview card-preview-${cardType}`} aria-hidden="true">
      <div className="card-preview-top">
        <span className="card-chip" />
        <CardBadge cardType={cardType} />
      </div>

      <p className="card-preview-number">{getPreviewCardNumber(cardNumber)}</p>

      <div className="card-preview-bottom">
        <div className="card-preview-holder">
          <span className="card-preview-label">Card holder</span>
          <span className="card-preview-value">{cardholderName.trim() || 'Full name'}</span>
        </div>
        <div>
          <span className="card-preview-label">Expires</span>
          <span className="card-preview-value">{expiry || 'MM/YY'}</span>
        </div>
      </div>
    </div>
  );
}
