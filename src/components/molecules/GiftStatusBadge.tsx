import { Badge, type BadgeVariant } from '@/components/atoms';
import type { GiftStatus } from '@/types/domain';

export interface GiftStatusBadgeProps {
  status: GiftStatus;
  className?: string;
}

const STATUS_CONFIG: Record<
  GiftStatus,
  { label: string; variant: BadgeVariant }
> = {
  AVAILABLE: { label: 'Disponível', variant: 'success' },
  PARTIALLY_FUNDED: { label: 'Em andamento', variant: 'warning' },
  RESERVED: { label: 'Reservado', variant: 'muted' },
  COMPLETED: { label: 'Concluído', variant: 'muted' },
  HIDDEN: { label: 'Oculto', variant: 'muted' },
};

export function GiftStatusBadge({ status, className }: GiftStatusBadgeProps) {
  const { label, variant } = STATUS_CONFIG[status];

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}
