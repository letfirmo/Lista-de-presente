'use client';

import { Eye, MapPin } from 'lucide-react';
import { useState } from 'react';

import { Button, ExternalLinkAnchor, ModalShell } from '@/components/atoms';
import {
  DeliveryAddressCard,
  PriceDisplay,
  ToastBanner,
} from '@/components/molecules';
import {
  useReserveGift,
  type SubmitContributionResult,
} from '@/features/gifts/hooks/useReserveGift';
import { useRevealDeliveryAddress } from '@/features/gifts/hooks/useRevealDeliveryAddress';
import type { PublicGift } from '@/types/domain';

import {
  GuestConfirmationForm,
  type GuestConfirmationValues,
} from './GuestConfirmationForm';
import { ModalSuccessState } from './ModalSuccessState';

export interface ExternalLinkModalProps {
  gift: PublicGift;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: SubmitContributionResult) => void;
}

type ExternalLinkStep = 'details' | 'reserve' | 'success';

export function ExternalLinkModal({
  gift,
  isOpen,
  onClose,
  onSuccess,
}: ExternalLinkModalProps) {
  const remainingQuantity = Math.max(
    1,
    gift.quantityTotal - gift.quantityClaimed
  );
  const [quantity, setQuantity] = useState(1);
  const [step, setStep] = useState<ExternalLinkStep>('details');

  const deliveryAddress = useRevealDeliveryAddress();
  const reserve = useReserveGift();

  async function handleConfirm(values: GuestConfirmationValues) {
    const result = await reserve.submitContribution(gift.id, {
      ...values,
      quantity,
    });

    if (result) {
      setStep('success');
      onSuccess(result);
    }
  }

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={gift.title}
      subtitle="Compra em loja online e reserva na lista"
    >
      {step === 'details' && (
        <div className="space-y-4">
          {gift.description && (
            <p className="text-sm leading-relaxed text-stone-600">
              {gift.description}
            </p>
          )}

          {gift.priceCents !== null && (
            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5">
              <p className="text-xs text-stone-500">Valor de referência</p>
              <PriceDisplay cents={gift.priceCents} size="lg" />
            </div>
          )}

          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              1. Compre onde preferir
            </p>
            {gift.externalUrl && (
              <ExternalLinkAnchor href={gift.externalUrl}>
                Abrir na loja online
              </ExternalLinkAnchor>
            )}
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              2. Precisa do endereço de entrega?
            </p>

            {deliveryAddress.address ? (
              <DeliveryAddressCard address={deliveryAddress.address} />
            ) : (
              <div className="space-y-2.5 rounded-2xl border border-dashed border-sky-300 bg-sky-50/40 p-4">
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-sky-900">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                    aria-hidden="true"
                  />
                  <p>
                    Por privacidade, o endereço não fica visível publicamente.
                    Clique abaixo para visualizá-lo e copiar com um toque.
                  </p>
                </div>
                {deliveryAddress.errorMessage && (
                  <ToastBanner
                    variant="error"
                    message={deliveryAddress.errorMessage}
                  />
                )}
                <Button
                  variant="outline"
                  fullWidth
                  isLoading={deliveryAddress.isLoading}
                  leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => void deliveryAddress.revealAddress(gift.id)}
                >
                  Ver endereço de entrega
                </Button>
              </div>
            )}
          </div>

          <div className="space-y-2.5 border-t border-stone-100 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              3. Reserve para evitar presente repetido
            </p>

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

            <Button fullWidth size="lg" onClick={() => setStep('reserve')}>
              Reservar este presente
            </Button>
          </div>
        </div>
      )}

      {step === 'reserve' && (
        <GuestConfirmationForm
          submitLabel="Confirmar reserva"
          isSubmitting={reserve.isSubmitting}
          errorMessage={reserve.errorMessage}
          fieldErrors={reserve.fieldErrors}
          onBack={() => setStep('details')}
          backLabel="Voltar"
          helperBanner="Você pode reservar agora e concluir a compra na loja logo em seguida. O item sairá da disponibilidade para evitar duplicidade."
          onSubmit={handleConfirm}
        />
      )}

      {step === 'success' && (
        <ModalSuccessState
          title="Presente reservado!"
          description="Obrigado por reservar este presente! Se precisar rever o endereço de entrega antes de finalizar na loja, lembre-se de salvar a cópia no seu celular."
          onClose={onClose}
        />
      )}
    </ModalShell>
  );
}
