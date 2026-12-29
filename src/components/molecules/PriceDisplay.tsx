import { formatCentsToBrl } from '@/lib/formatters/currency';

export interface PriceDisplayProps {
  cents: number;
  prefix?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'text-sm font-medium',
  md: 'text-base font-semibold',
  lg: 'text-xl font-bold tracking-tight',
  xl: 'text-2xl font-bold tracking-tight',
};

export function PriceDisplay({
  cents,
  prefix,
  size = 'md',
  className = '',
}: PriceDisplayProps) {
  return (
    <span className={`text-stone-900 ${sizeClasses[size]} ${className}`}>
      {prefix ? (
        <span className="mr-1 font-normal text-stone-500">{prefix}</span>
      ) : null}
      {formatCentsToBrl(cents)}
    </span>
  );
}
