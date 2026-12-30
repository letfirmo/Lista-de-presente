'use client';

import { Button } from '@/components/atoms';
import {
  AmountPresetPicker,
  CrowdfundingProgress,
  ModalShell,
  ToastBanner,
} from '@/components/molecules';
import { useCrowdfundingContribution } from '@/features/crowdfunding/hooks/useCrowdfundingContribution';
import type { SubmitContributionResult } from '@/features/gifts/hooks/useReserveGift';
import type { PublicGift } from '@/types/domain';

import {
  GuestConfirmationForm,
  type GuestConfirmationValues,
} from './GuestConfirmationForm';
import { ModalSuccessState } from './ModalSuccessState';
import { PixQrCodeBox } from './PixQrCodeBox';

export interface CrowdfundingModalProps {
  gift: PublicGift;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: SubmitContributionResult) => void;
}

export function CrowdfundingModal({
  gift,
  isOpen,
  onClose,
  onSuccess,
}: CrowdfundingModalProps) {
  const crowdfunding = useCrowdfundingContribution(gift);

  async function handleConfirm(values: GuestConfirmationValues) {
    const result = await crowdfunding.confirmContribution(values);
    if (result) {
      onSuccess(result);
    }
  }

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={gift.title}
      subtitle="Vaquinha via Pix direto — taxa zero"
    >
      {crowdfunding.step === 'choose-amount' && (
        <div className="space-y-5">
          {gift.description && (
            <p className="text-sm leading-relaxed text-stone-600">
              {gift.description}
            </p>
          )}

          {gift.targetAmountCents !== null && (
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
              <CrowdfundingProgress
                collectedCents={gift.collectedAmountCents}
                targetCents={gift.targetAmountCents}
                title={`Progresso de ${gift.title}`}
                showRemaining={!gift.allowOverfunding}
              />
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium text-stone-800">
              Quanto deseja contribuir?
            </p>
            <AmountPresetPicker
              presetsCents={crowdfunding.presetsCents}
              valueCents={crowdfunding.amountCents}
              onChangeCents={crowdfunding.handleAmountChange}
              minCents={gift.minContributionCents}
              maxCents={crowdfunding.remainingCents}
              error={crowdfunding.amountError ?? undefined}
            />
          </div>

          {crowdfunding.pix.errorMessage && (
            <ToastBanner
              variant="error"
              message={crowdfunding.pix.errorMessage}
            />
          )}

          <Button
            fullWidth
            size="lg"
            isLoading={crowdfunding.pix.isLoading}
            onClick={() => void crowdfunding.proceedToPix()}
          >
            Gerar Pix para contribuir
          </Button>
        </div>
      )}

      {crowdfunding.step === 'pay-pix' && crowdfunding.pix.payload && (
        <div className="space-y-4">
          <PixQrCodeBox
            payload={crowdfunding.pix.payload}
            qrCodeDataUrl={crowdfunding.pix.qrCodeDataUrl}
            isGeneratingQr={crowdfunding.pix.isLoading}
          />

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              variant="outline"
              onClick={() => crowdfunding.setStep('choose-amount')}
              className="sm:w-auto"
            >
              Alterar valor
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="sm:flex-1"
              onClick={() => crowdfunding.setStep('confirm')}
            >
              Confirmar contribuição
            </Button>
          </div>
        </div>
      )}

      {crowdfunding.step === 'confirm' && (
        <GuestConfirmationForm
          submitLabel="Registrar contribuição"
          isSubmitting={crowdfunding.reserve.isSubmitting}
          errorMessage={crowdfunding.reserve.errorMessage}
          fieldErrors={crowdfunding.reserve.fieldErrors}
          onBack={() => crowdfunding.setStep('pay-pix')}
          backLabel="Ver QR Code"
          helperBanner="Sua contribuição já será somada na barra de progresso e os anfitriões confirmarão o recebimento pelo identificador Pix."
          onSubmit={handleConfirm}
        />
      )}

      {crowdfunding.step === 'success' && (
        <ModalSuccessState
          title="Contribuição registrada!"
          description="Muito obrigado por fazer parte deste sonho! Sua contribuição já foi somada ao progresso da vaquinha."
          referenceCode={crowdfunding.pix.payload?.txid}
          onClose={onClose}
        />
      )}
    </ModalShell>
  );
}
