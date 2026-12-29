'use client';

import { useState } from 'react';

import type { RevealedDeliveryAddress } from '@/types/domain';

interface ApiErrorPayload {
  error?: {
    message?: string;
  };
}

export function useRevealDeliveryAddress() {
  const [address, setAddress] = useState<RevealedDeliveryAddress | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function revealAddress(giftId: string) {
    if (address) {
      return address;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/gifts/${giftId}/delivery-address`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmationIntent: true }),
      });

      if (!response.ok) {
        const errorBody = (await response.json().catch(() => null)) as
          | ApiErrorPayload
          | null;
        setErrorMessage(
          errorBody?.error?.message ??
            'Não foi possível carregar o endereço de entrega agora.'
        );
        return null;
      }

      const data = (await response.json()) as RevealedDeliveryAddress;
      setAddress(data);
      return data;
    } catch {
      setErrorMessage(
        'Erro de conexão ao buscar o endereço. Tente novamente.'
      );
      return null;
    } finally {
      setIsLoading(false);
    }
  }

  function reset() {
    setAddress(null);
    setErrorMessage(null);
    setIsLoading(false);
  }

  return {
    address,
    isLoading,
    errorMessage,
    revealAddress,
    reset,
  };
}
