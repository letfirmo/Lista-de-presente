'use client';

import { CheckCircle2 } from 'lucide-react';

import { Button } from '@/components/atoms';

export interface ModalSuccessStateProps {
  title: string;
  description: string;
  referenceCode?: string | null;
  onClose: () => void;
}

export function ModalSuccessState({
  title,
  description,
  referenceCode,
  onClose,
}: ModalSuccessStateProps) {
  return (
    <div className="flex flex-col items-center space-y-4 py-4 text-center">
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
      </div>

      <div className="space-y-1.5">
        <h3 className="text-lg font-semibold text-stone-900">{title}</h3>
        <p className="max-w-sm text-sm leading-relaxed text-stone-600">
          {description}
        </p>
      </div>

      {referenceCode && (
        <div className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-stone-600">
          Identificador Pix salvo para conferência:{' '}
          <code className="font-mono font-semibold text-stone-900">
            {referenceCode}
          </code>
        </div>
      )}

      <Button onClick={onClose} fullWidth size="lg" className="mt-2">
        Voltar para a lista
      </Button>
    </div>
  );
}
