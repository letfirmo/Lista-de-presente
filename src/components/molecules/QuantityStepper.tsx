'use client';

import type { ReactNode } from 'react';

import { Button } from '@/components/atoms';

export interface QuantityStepperProps {
  label?: string;
  helperText?: ReactNode;
  quantity: number;
  min?: number;
  max: number;
  onChange: (nextQuantity: number) => void;
  disabled?: boolean;
}

export function QuantityStepper({
  label = 'Quantidade',
  helperText,
  quantity,
  min = 1,
  max,
  onChange,
  disabled = false,
}: QuantityStepperProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-stone-800">{label}</p>
        {helperText && (
          <p className="text-xs text-stone-500">{helperText}</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange(Math.max(min, quantity - 1))}
          disabled={quantity <= min || disabled}
          aria-label="Diminuir quantidade"
        >
          -
        </Button>
        <span
          className="min-w-[1.75rem] text-center text-sm font-semibold text-stone-900"
          aria-live="polite"
        >
          {quantity}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange(Math.min(max, quantity + 1))}
          disabled={quantity >= max || disabled}
          aria-label="Aumentar quantidade"
        >
          +
        </Button>
      </div>
    </div>
  );
}
