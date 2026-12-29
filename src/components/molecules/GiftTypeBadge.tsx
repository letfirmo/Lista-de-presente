import { Gift, PiggyBank, QrCode, ShoppingBag } from 'lucide-react';

import { Badge, type BadgeVariant } from '@/components/atoms';
import type { GiftType } from '@/types/domain';

export interface GiftTypeBadgeProps {
  type: GiftType;
  className?: string;
}

const TYPE_CONFIG: Record<
  GiftType,
  { label: string; variant: BadgeVariant; Icon: typeof Gift }
> = {
  CASH_PIX: {
    label: 'Pix',
    variant: 'success',
    Icon: QrCode,
  },
  EXTERNAL_LINK: {
    label: 'Loja Online',
    variant: 'info',
    Icon: ShoppingBag,
  },
  CROWDFUNDING: {
    label: 'Vaquinha',
    variant: 'warning',
    Icon: PiggyBank,
  },
  FREE_GIFT: {
    label: 'Presente Livre',
    variant: 'accent',
    Icon: Gift,
  },
};

export function GiftTypeBadge({ type, className }: GiftTypeBadgeProps) {
  const { label, variant, Icon } = TYPE_CONFIG[type];

  return (
    <Badge variant={variant} className={className}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}
