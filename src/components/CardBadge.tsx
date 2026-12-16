import type { CardType } from '../types/payment';
import { CARD_TYPE_LABELS } from '../utils/cardUtils';

interface CardBadgeProps {
  cardType: CardType;
}

// Small coloured label showing the detected card brand.
export function CardBadge({ cardType }: CardBadgeProps) {
  if (cardType === 'unknown') {
    return null;
  }

  return <span className={`card-badge card-badge-${cardType}`}>{CARD_TYPE_LABELS[cardType]}</span>;
}
