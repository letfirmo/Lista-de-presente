'use client';

import { useState } from 'react';

import { formatCentsToBrl } from '@/lib/formatters/currency';
import {
  useReserveGift,
  type SubmitContributionResult,
} from '@/features/gifts/hooks/useReserveGift';
import { usePixPayload } from '@/features/pix/hooks/usePixPayload';
import type { PublicGift } from '@/types/domain';

export type CrowdfundingStep = 'choose-amount' | 'pay-pix' | 'confirm' | 'success';

const BASE_PRESETS_CENTS = [5000, 10000, 15000, 25000];

export function useCrowdfundingContribution(gift: PublicGift) {
  const remainingCents =
    gift.allowOverfunding || gift.targetAmountCents === null
      ? null
      : Math.max(0, gift.targetAmountCents - gift.collectedAmountCents);

  const defaultAmount = (() => {
    const min = gift.minContributionCents ?? 5000;
    if (remainingCents !== null && remainingCents < min) {
      return remainingCents;
    }
    return min;
  })();

  const [step, setStep] = useState<CrowdfundingStep>('choose-amount');
  const [amountCents, setAmountCents] = useState<number>(defaultAmount);
  const [amountError, setAmountError] = useState<string | null>(null);

  const pix = usePixPayload();
  const reserve = useReserveGift();

  function handleAmountChange(nextCents: number) {
    setAmountCents(nextCents);
    setAmountError(null);
  }

  async function proceedToPix(): Promise<boolean> {
    if (amountCents <= 0) {
      setAmountError('Informe um valor maior que zero para contribuir.');
      return false;
    }

    if (gift.minContributionCents && amountCents < gift.minContributionCents) {
      setAmountError(
        `O valor mínimo para esta vaquinha é ${formatCentsToBrl(gift.minContributionCents)}.`
      );
      return false;
    }

    if (remainingCents !== null && amountCents > remainingCents) {
      setAmountError(
        `O valor máximo restante para completar a meta é ${formatCentsToBrl(remainingCents)}.`
      );
      return false;
    }

    setAmountError(null);
    const result = await pix.generatePayload({
      giftId: gift.id,
      amountCents,
    });

    if (!result) {
      return false;
    }

    setStep('pay-pix');
    return true;
  }

  async function confirmContribution(input: {
    guestName: string;
    guestContact?: string;
    guestMessage?: string;
    isMessagePublic: boolean;
    website?: string;
  }): Promise<SubmitContributionResult | null> {
    const result = await reserve.submitContribution(gift.id, {
      ...input,
      amountCents: pix.payload?.amountCents ?? amountCents,
      quantity: 1,
      pixTxid: pix.payload?.txid,
    });

    if (result) {
      setStep('success');
    }

    return result;
  }

  return {
    step,
    setStep,
    presetsCents: BASE_PRESETS_CENTS,
    remainingCents,
    amountCents,
    amountError,
    handleAmountChange,
    proceedToPix,
    confirmContribution,
    pix,
    reserve,
  };
}
