'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button, type ButtonSize, type ButtonVariant } from './Button';

export interface CopyButtonProps {
  textToCopy: string;
  label: string;
  copiedLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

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
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: CopyButtonProps) {
  const [hasCopied, setHasCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    const succeeded = await copyTextWithFallback(textToCopy);
    if (!succeeded) {
      return;
    }

    setHasCopied(true);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setHasCopied(false);
    }, 2200);
  }

  return (
    <Button
      variant={hasCopied ? 'secondary' : variant}
      size={size}
      fullWidth={fullWidth}
      className={className}
      onClick={handleCopy}
      leftIcon={
        hasCopied ? (
          <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )
      }
      aria-live="polite"
    >
      {hasCopied ? copiedLabel : label}
    </Button>
  );
}
