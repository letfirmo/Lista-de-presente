'use client';

import { useState } from 'react';

import { createContributionSchema } from '@/lib/schemas';
import type { ContributionReceipt, PublicGift } from '@/types/domain';

export interface SubmitContributionInput {
  guestName: string;
  guestContact?: string;
  guestMessage?: string;
  isMessagePublic: boolean;
  amountCents?: number;
  quantity?: number;
  pixTxid?: string;
  website?: string;
}

interface CreateContributionApiResponse {
  contribution: ContributionReceipt;
  updatedGift: PublicGift;
}

export interface SubmitContributionResult extends CreateContributionApiResponse {
  submittedGuest: {
    guestName: string;
    guestMessage?: string;
    isMessagePublic: boolean;
  };
}

interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    fieldErrors?: Record<string, string[]>;
  };
}

export function useReserveGift() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  function clearErrors() {
    setErrorMessage(null);
    setFieldErrors({});
  }

  async function submitContribution(
    giftId: string,
    rawInput: SubmitContributionInput
  ): Promise<SubmitContributionResult | null> {
    clearErrors();

    const parsed = createContributionSchema.safeParse({
      ...rawInput,
      quantity: rawInput.quantity ?? 1,
    });

    if (!parsed.success) {
      const nextFieldErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.') || 'form';
        if (!nextFieldErrors[key]) {
          nextFieldErrors[key] = [];
        }
        nextFieldErrors[key].push(issue.message);
      }
      setFieldErrors(nextFieldErrors);
      setErrorMessage('Revise os campos destacados e tente novamente.');
      return null;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/gifts/${giftId}/contributions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const errorBody = (await response.json().catch(() => null)) as
          | ApiErrorPayload
          | null;
        if (errorBody?.error?.fieldErrors) {
          setFieldErrors(errorBody.error.fieldErrors);
        }
        setErrorMessage(
          errorBody?.error?.message ??
            'Não foi possível registrar sua reserva agora. Tente novamente.'
        );
        return null;
      }

      const apiResponse =
        (await response.json()) as CreateContributionApiResponse;

      return {
        ...apiResponse,
        submittedGuest: {
          guestName: parsed.data.guestName,
          guestMessage: parsed.data.guestMessage,
          isMessagePublic: parsed.data.isMessagePublic,
        },
      };
    } catch {
      setErrorMessage(
        'Erro de conexão ao enviar sua reserva. Verifique sua internet e tente novamente.'
      );
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    isSubmitting,
    errorMessage,
    fieldErrors,
    clearErrors,
    submitContribution,
  };
}
