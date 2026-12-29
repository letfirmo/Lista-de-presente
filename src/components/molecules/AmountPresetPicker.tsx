'use client';

import { CurrencyInput } from '@/components/atoms';
import { formatCentsToBrl } from '@/lib/formatters/currency';

export interface AmountPresetPickerProps {
  presetsCents: number[];
  valueCents: number;
  onChangeCents: (cents: number) => void;
  minCents?: number | null;
  maxCents?: number | null;
  error?: string;
}

export function AmountPresetPicker({
  presetsCents,
  valueCents,
  onChangeCents,
  minCents,
  maxCents,
  error,
}: AmountPresetPickerProps) {
  const availablePresets = presetsCents.filter((preset) => {
    if (minCents && preset < minCents) {
      return false;
    }
    if (maxCents && preset > maxCents) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-3">
      {availablePresets.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {availablePresets.map((preset) => {
            const isSelected = valueCents === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onChangeCents(preset)}
                className={[
                  'cursor-pointer rounded-full border px-3.5 py-2 text-sm font-medium transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1',
                  isSelected
                    ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                    : 'border-stone-300 bg-white text-stone-800 hover:border-emerald-600 hover:text-emerald-800',
                ].join(' ')}
              >
                {formatCentsToBrl(preset)}
              </button>
            );
          })}
          {maxCents && maxCents > 0 && !availablePresets.includes(maxCents) && (
            <button
              type="button"
              onClick={() => onChangeCents(maxCents)}
              className={[
                'cursor-pointer rounded-full border px-3.5 py-2 text-sm font-medium transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1',
                valueCents === maxCents
                  ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                  : 'border-amber-300 bg-amber-50 text-amber-900 hover:border-amber-500',
              ].join(' ')}
            >
              Completar meta ({formatCentsToBrl(maxCents)})
            </button>
          )}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="crowdfunding-custom-amount"
          className="block text-sm font-medium text-stone-800"
        >
          Ou digite outro valor
        </label>
        <CurrencyInput
          id="crowdfunding-custom-amount"
          valueCents={valueCents}
          onChangeCents={onChangeCents}
          hasError={Boolean(error)}
          placeholder="R$ 0,00"
        />
        <div className="flex flex-wrap justify-between gap-2 text-xs text-stone-500">
          {minCents ? (
            <span>Mínimo: {formatCentsToBrl(minCents)}</span>
          ) : (
            <span>Qualquer valor acima de R$ 0,00</span>
          )}
          {maxCents ? (
            <span>Saldo restante: {formatCentsToBrl(maxCents)}</span>
          ) : null}
        </div>
        {error && (
          <p className="text-xs font-medium text-rose-600" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
