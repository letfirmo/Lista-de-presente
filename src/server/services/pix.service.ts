import { generatePixBrCode, generatePixTxid } from '@/features/pix';
import { formatCentsToBrl } from '@/lib/formatters/currency';
import { pixPayloadRequestSchema } from '@/lib/schemas';
import { DomainError } from '@/server/errors';
import { giftListRepository } from '@/server/repositories/gift-list.repository';
import { giftRepository } from '@/server/repositories/gift.repository';
import type { PixPayloadResult } from '@/types/domain';

export const pixService = {
  async generatePixPayloadForGift(rawInput: unknown): Promise<PixPayloadResult> {
    const input = pixPayloadRequestSchema.parse(rawInput);

    const gift = await giftRepository.findInternalGiftById(input.giftId);
    if (!gift || gift.status === 'HIDDEN') {
      throw new DomainError('GIFT_NOT_FOUND', 'Presente não encontrado.', 404);
    }

    const giftList = await giftListRepository.findInternalListById(
      gift.giftListId
    );
    if (!giftList?.isActive) {
      throw new DomainError(
        'LIST_UNAVAILABLE',
        'Esta lista de presentes não está mais ativa.',
        404
      );
    }

    let amountCents: number;

    if (gift.type === 'CASH_PIX') {
      if (gift.priceCents === null) {
        throw new DomainError(
          'INVALID_GIFT_CONFIG',
          'Este presente está sem valor configurado.',
          400
        );
      }

      const remainingQuantity = Math.max(
        0,
        gift.quantityTotal - gift.quantityClaimed
      );
      if (
        gift.status === 'RESERVED' ||
        gift.status === 'COMPLETED' ||
        input.quantity > remainingQuantity
      ) {
        throw new DomainError(
          'GIFT_ALREADY_RESERVED',
          'Não há cotas disponíveis suficientes para este presente.',
          409
        );
      }

      amountCents = gift.priceCents * input.quantity;
    } else if (gift.type === 'CROWDFUNDING') {
      if (!input.amountCents) {
        throw new DomainError(
          'AMOUNT_REQUIRED',
          'Informe o valor que deseja contribuir na vaquinha.',
          400
        );
      }

      if (
        gift.minContributionCents !== null &&
        input.amountCents < gift.minContributionCents
      ) {
        throw new DomainError(
          'AMOUNT_BELOW_MINIMUM',
          `O valor mínimo para esta vaquinha é ${formatCentsToBrl(gift.minContributionCents)}.`,
          400
        );
      }

      if (!gift.allowOverfunding && gift.targetAmountCents !== null) {
        const remainingCents = Math.max(
          0,
          gift.targetAmountCents - gift.collectedAmountCents
        );

        if (remainingCents <= 0) {
          throw new DomainError(
            'CROWDFUNDING_COMPLETED',
            'Esta vaquinha já atingiu 100% da meta!',
            409
          );
        }

        if (input.amountCents > remainingCents) {
          throw new DomainError(
            'EXCEEDS_CROWDFUNDING_TARGET',
            `O valor máximo restante para completar esta vaquinha é ${formatCentsToBrl(remainingCents)}.`,
            400
          );
        }
      }

      amountCents = input.amountCents;
    } else {
      throw new DomainError(
        'UNSUPPORTED_GIFT_TYPE',
        'Este tipo de presente não utiliza pagamento via Pix.',
        400
      );
    }

    const txid = generatePixTxid('PRES');
    let brCode: string;

    try {
      brCode = generatePixBrCode({
        pixKey: giftList.pixKey,
        pixKeyType: giftList.pixKeyType,
        recipientName: giftList.pixRecipientName,
        recipientCity: giftList.pixRecipientCity,
        amountCents,
        txid,
        description: gift.title,
      });
    } catch (error) {
      console.error('[pixService.generatePixPayloadForGift] Invalid Pix config', {
        giftId: gift.id,
        giftListId: giftList.id,
        error,
      });
      throw new DomainError(
        'INVALID_GIFT_CONFIG',
        'A configuração de Pix desta lista está inválida no momento. Avise os anfitriões.',
        500
      );
    }

    return {
      giftId: gift.id,
      giftTitle: gift.title,
      brCode,
      txid,
      amountCents,
      recipientName: giftList.pixRecipientName,
      recipientCity: giftList.pixRecipientCity,
    };
  },
};
