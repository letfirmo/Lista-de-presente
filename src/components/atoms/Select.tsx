import type { SelectHTMLAttributes } from 'react';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export function Select({
  hasError = false,
  className = '',
  children,
  ...props
}: SelectProps) {
  return (
    <select
      aria-invalid={hasError || undefined}
      className={[
        'h-11 w-full rounded-xl border bg-white px-3.5 text-base text-stone-900 sm:text-sm',
        'transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0',
        'disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500',
        hasError
          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
          : 'border-stone-300 focus:border-emerald-600 focus:ring-emerald-100',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </select>
  );
}
