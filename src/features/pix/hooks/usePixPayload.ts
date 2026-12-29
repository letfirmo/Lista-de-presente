'use client';

import QRCode from 'qrcode';
import { useCallback, useState } from 'react';

import type { PixPayloadResult } from '@/types/domain';

interface RequestPixPayloadInput {
  giftId: string;
  amountCents?: number;
  quantity?: number;
}

interface ApiErrorPayload {
  error?: {
    message?: string;
  };
}

export function usePixPayload() {
  const [payload, setPayload] = useState<PixPayloadResult | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const generatePayload = useCallback(
    async (input: RequestPixPayloadInput): Promise<PixPayloadResult | null> => {
      setIsLoading(true);
      setErrorMessage(null);
      setQrCodeDataUrl(null);

      try {
        const response = await fetch('/api/pix/payload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });

        if (!response.ok) {
          const errorBody = (await response.json().catch(() => null)) as
            | ApiErrorPayload
            | null;
          setPayload(null);
          setErrorMessage(
            errorBody?.error?.message ??
              'Não foi possível gerar o código Pix agora. Tente novamente.'
          );
          return null;
        }

        const data = (await response.json()) as PixPayloadResult;
        setPayload(data);

        const dataUrl = await QRCode.toDataURL(data.brCode, {
          width: 264,
          margin: 2,
          errorCorrectionLevel: 'M',
          color: {
            dark: '#1c1917',
            light: '#ffffff',
          },
        });
        setQrCodeDataUrl(dataUrl);
        return data;
      } catch {
        setPayload(null);
        setErrorMessage(
          'Erro de conexão ao gerar o Pix. Verifique sua internet e tente novamente.'
        );
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setPayload(null);
    setQrCodeDataUrl(null);
    setErrorMessage(null);
    setIsLoading(false);
  }, []);

  return {
    payload,
    qrCodeDataUrl,
    isLoading,
    errorMessage,
    generatePayload,
    reset,
  };
}
