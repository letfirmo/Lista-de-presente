'use client';

import {
  formatCentsToBrl,
  parseCurrencyInputToCents,
} from '@/lib/formatters/currency';

import { Input, type InputProps } from './Input';

export interface CurrencyInputProps
  extends Omit<InputProps, 'value' | 'onChange' | 'inputMode' | 'type'> {
  valueCents: number;
  onChangeCents: (cents: number) => void;
}

export function CurrencyInput({
  valueCents,
  onChangeCents,
  placeholder = 'R$ 0,00',
  ...props
}: CurrencyInputProps) {
  const displayValue = valueCents > 0 ? formatCentsToBrl(valueCents) : '';

  return (
    <Input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder}
      value={displayValue}
      onChange={(event) => {
        onChangeCents(parseCurrencyInputToCents(event.target.value));
      }}
      {...props}
    />
  );
}
