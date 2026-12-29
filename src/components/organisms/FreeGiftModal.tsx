'use client';

import { useState } from 'react';

import { Button, ModalShell } from '@/components/atoms';
import { PriceDisplay } from '@/components/molecules';
import {
  useReserveGift,
  type SubmitContributionResult,
} from '@/features/gifts/hooks/useReserveGift';
import type { PublicGift } from '@/types/domain';

import {
  GuestConfirmationForm,
  type GuestConfirmationValues,
} from './GuestConfirmationForm';
import { ModalSuccessState } from './ModalSuccessState';

export interface FreeGiftModalProps {
  gift: PublicGift;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: SubmitContributionResult) => void;
}

export function FreeGiftModal({
  gift,
  isOpen,
  onClose,
  onSuccess,
}: FreeGiftModalProps) {
  const remainingQuantity = Math.max(
    1,
    gift.quantityTotal - gift.quantityClaimed
  );
  const [quantity, setQuantity] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);

  const reserve = useReserveGift();

  async function handleConfirm(values: GuestConfirmationValues) {
    const result = await reserve.submitContribution(gift.id, {
      ...values,
      quantity,
    });

    if (result) {
      setIsSuccess(true);
      onSuccess(result);
    }
  }

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={gift.title}
      subtitle="Presente livre — escolha onde comprar"
    >
      {isSuccess ? (
        <ModalSuccessState
          title="Presente reservado!"
          description="Obrigado por escolher este presente! Ele já está marcado como reservado para que ninguém compre repetido."
          onClose={onClose}
        />
      ) : (
        <div className="space-y-4">
          {gift.description && (
            <p className="text-sm leading-relaxed text-stone-600">
              {gift.description}
            </p>
          )}

          {gift.priceCents !== null && (
            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5">
              <p className="text-xs text-stone-500">Valor sugerido</p>
              <PriceDisplay cents={gift.priceCents} size="lg" />
            </div>
          )}

          {remainingQuantity > 1 && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5">
              <span className="text-sm font-medium text-stone-800">
                Quantidade ({remainingQuantity} disponíveis)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Diminuir quantidade"
                >
                  -
                </Button>
                <span className="min-w-[1.75rem] text-center text-sm font-semibold text-stone-900">
                  {quantity}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setQuantity((q) => Math.min(remainingQuantity, q + 1))
                  }
                  disabled={quantity >= remainingQuantity}
                  aria-label="Aumentar quantidade"
                >
                  +
                </Button>
              </div>
            </div>
          )}

          <GuestConfirmationForm
            submitLabel="Reservar presente"
            isSubmitting={reserve.isSubmitting}
            errorMessage={reserve.errorMessage}
            fieldErrors={reserve.fieldErrors}
            helperBanner="Você fica livre para escolher a loja, marca e forma de entrega. Reserve aqui apenas para evitar duplicidade."
            onSubmit={handleConfirm}
          />
        </div>
      )}
    </ModalShell>
  );
}
