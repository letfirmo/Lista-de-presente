'use client';

import { useEffect, useState } from 'react';

import { Button, Skeleton } from '@/components/atoms';
import {
  ModalShell,
  PriceDisplay,
  QuantityStepper,
  ToastBanner,
} from '@/components/molecules';
import { useReserveGift, type SubmitContributionResult } from '@/features/gifts/hooks/useReserveGift';
import { usePixPayload } from '@/features/pix/hooks/usePixPayload';
import type { PublicGift } from '@/types/domain';

import { GuestConfirmationForm, type GuestConfirmationValues } from './GuestConfirmationForm';
import { ModalSuccessState } from './ModalSuccessState';
import { PixQrCodeBox } from './PixQrCodeBox';

export interface CashPixModalProps {
  gift: PublicGift;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: SubmitContributionResult) => void;
}

type CashPixStep = 'pay-pix' | 'confirm' | 'success';

export function CashPixModal({
  gift,
  isOpen,
  onClose,
  onSuccess,
}: CashPixModalProps) {
  const remainingQuantity = Math.max(
    1,
    gift.quantityTotal - gift.quantityClaimed
  );
  const [quantity, setQuantity] = useState(1);
  const [step, setStep] = useState<CashPixStep>('pay-pix');
  const [savedTxid, setSavedTxid] = useState<string | null>(null);

  const pix = usePixPayload();
  const reserve = useReserveGift();
  const generatePayload = pix.generatePayload;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    void generatePayload({
      giftId: gift.id,
      quantity,
    });
  }, [isOpen, gift.id, quantity, generatePayload]);

  async function handleConfirm(values: GuestConfirmationValues) {
    const result = await reserve.submitContribution(gift.id, {
      ...values,
      quantity,
      pixTxid: pix.payload?.txid,
    });

    if (result) {
      setSavedTxid(result.contribution.pixTxid);
      setStep('success');
      onSuccess(result);
    }
  }

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={gift.title}
      subtitle="Presente via Pix direto — taxa zero"
    >
      {step === 'pay-pix' && (
        <div className="space-y-4">
          {gift.description && (
            <p className="text-sm leading-relaxed text-stone-600">
              {gift.description}
            </p>
          )}

          {remainingQuantity > 1 && gift.priceCents && (
            <QuantityStepper
              quantity={quantity}
              max={remainingQuantity}
              onChange={setQuantity}
              disabled={pix.isLoading}
              helperText={
                <>
                  {remainingQuantity} cotas disponíveis (
                  <PriceDisplay
                    cents={gift.priceCents}
                    size="sm"
                    className="text-xs text-stone-600"
                  />{' '}
                  cada)
                </>
              }
            />
          )}

          {pix.errorMessage && (
            <div className="space-y-3">
              <ToastBanner variant="error" message={pix.errorMessage} />
              <Button
                variant="outline"
                fullWidth
                onClick={() =>
                  void generatePayload({ giftId: gift.id, quantity })
                }
              >
                Tentar gerar Pix novamente
              </Button>
            </div>
          )}

          {pix.isLoading && !pix.payload && (
            <div className="space-y-3 rounded-2xl border border-stone-200 p-4">
              <Skeleton className="h-8 w-36" />
              <Skeleton className="mx-auto aspect-square w-full max-w-[212px] rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          )}

          {pix.payload && (
            <PixQrCodeBox
              payload={pix.payload}
              qrCodeDataUrl={pix.qrCodeDataUrl}
              isGeneratingQr={pix.isLoading}
            />
          )}

          <div className="pt-1">
            <Button
              fullWidth
              size="lg"
              variant="secondary"
              disabled={!pix.payload || pix.isLoading}
              onClick={() => setStep('confirm')}
            >
              Já fiz o Pix
            </Button>
            <p className="mt-2 text-center text-xs text-stone-500">
              Após pagar no seu banco, confirme aqui para reservar o presente e
              deixar seu recado.
            </p>
          </div>
        </div>
      )}

      {step === 'confirm' && (
        <GuestConfirmationForm
          submitLabel="Confirmar presente"
          isSubmitting={reserve.isSubmitting}
          errorMessage={reserve.errorMessage}
          fieldErrors={reserve.fieldErrors}
          onBack={() => setStep('pay-pix')}
          backLabel="Ver QR Code"
          helperBanner="Seu presente ficará reservado imediatamente e os anfitriões confirmarão o recebimento pelo identificador Pix."
          onSubmit={handleConfirm}
        />
      )}

      {step === 'success' && (
        <ModalSuccessState
          title="Muito obrigado pelo presente!"
          description="Sua reserva foi registrada com sucesso. Assim que os anfitriões conferirem o Pix no extrato, o status será confirmado."
          referenceCode={savedTxid}
          onClose={onClose}
        />
      )}
    </ModalShell>
  );
}
