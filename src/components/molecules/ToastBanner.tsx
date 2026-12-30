'use client';

import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastBannerProps {
  variant?: 'success' | 'error';
  message: string;
  onDismiss?: () => void;
}

export function ToastBanner({
  variant = 'success',
  message,
  onDismiss,
}: ToastBannerProps) {
  const isSuccess = variant === 'success';

  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className={[
        'flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-sm',
        isSuccess
          ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
          : 'border-rose-200 bg-rose-50 text-rose-950',
      ].join(' ')}
    >
      {isSuccess ? (
        <CheckCircle2
          className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
          aria-hidden="true"
        />
      ) : (
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
          aria-hidden="true"
        />
      )}
      <p className="flex-1 leading-relaxed">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar aviso"
          className="-mt-1 -mr-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-stone-500 transition-colors hover:bg-black/5 hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
