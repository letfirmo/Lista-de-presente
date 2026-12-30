'use client';

import { AlertCircle, Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from '@/components/atoms';

export interface CopyButtonProps {
  textToCopy: string;
  label: string;
  copiedLabel?: string;
  errorLabel?: string;
  onCopyError?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

type CopyStatus = 'idle' | 'copied' | 'error';

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below handles insecure contexts and strict mobile webviews.
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
  }

  return copied;
}

export function CopyButton({
  textToCopy,
  label,
  copiedLabel = 'Copiado!',
  errorLabel = 'Não foi possível copiar',
  onCopyError,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    const succeeded = await copyTextWithFallback(textToCopy);
    if (!succeeded) {
      setStatus('error');
      onCopyError?.();
      timeoutRef.current = setTimeout(() => {
        setStatus('idle');
      }, 3500);
      return;
    }

    setStatus('copied');
    timeoutRef.current = setTimeout(() => {
      setStatus('idle');
    }, 2200);
  }

  const resolvedVariant: ButtonVariant =
    status === 'copied'
      ? 'secondary'
      : status === 'error'
        ? 'danger'
        : variant;

  const resolvedLabel =
    status === 'copied'
      ? copiedLabel
      : status === 'error'
        ? errorLabel
        : label;

  const icon =
    status === 'copied' ? (
      <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
    ) : status === 'error' ? (
      <AlertCircle className="h-4 w-4" aria-hidden="true" />
    ) : (
      <Copy className="h-4 w-4" aria-hidden="true" />
    );

  return (
    <div className={fullWidth ? 'w-full space-y-1.5' : 'inline-flex flex-col gap-1.5'}>
      <Button
        variant={resolvedVariant}
        size={size}
        fullWidth={fullWidth}
        className={className}
        onClick={handleCopy}
        leftIcon={icon}
        aria-live="polite"
      >
        {resolvedLabel}
      </Button>
      {status === 'error' && (
        <p className="text-xs font-medium text-rose-600" role="alert">
          Não foi possível copiar automaticamente. Selecione o conteúdo e copie manualmente.
        </p>
      )}
    </div>
  );
}
