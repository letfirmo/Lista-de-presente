import { ProgressBar } from '@/components/atoms';
import { calculateFundingPercentage } from '@/lib/formatters/currency';

import { PriceDisplay } from './PriceDisplay';

export interface CrowdfundingProgressProps {
  collectedCents: number;
  targetCents: number;
  title?: string;
  showRemaining?: boolean;
}

export function CrowdfundingProgress({
  collectedCents,
  targetCents,
  title = 'Progresso da vaquinha',
  showRemaining = false,
}: CrowdfundingProgressProps) {
  const percentage = calculateFundingPercentage(collectedCents, targetCents);
  const remainingCents = Math.max(0, targetCents - collectedCents);

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-baseline gap-1">
          <PriceDisplay cents={collectedCents} size="sm" />
          <span className="text-stone-500">arrecadados</span>
        </div>
        <span className="font-semibold text-emerald-700">{percentage}%</span>
      </div>

      <ProgressBar value={percentage} label={title} />

      <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
        <span>
          Meta: <PriceDisplay cents={targetCents} size="sm" className="text-xs font-medium text-stone-700" />
        </span>
        {showRemaining && remainingCents > 0 && (
          <span>
            Faltam{' '}
            <PriceDisplay
              cents={remainingCents}
              size="sm"
              className="text-xs font-semibold text-emerald-800"
            />
          </span>
        )}
      </div>
    </div>
  );
}
