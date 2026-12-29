import { Loader2 } from 'lucide-react';

export interface SpinnerProps {
  className?: string;
  label?: string;
}

export function Spinner({
  className = 'h-4 w-4',
  label = 'Carregando...',
}: SpinnerProps) {
  return (
    <span role="status" aria-label={label} className="inline-flex items-center">
      <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />
    </span>
  );
}
