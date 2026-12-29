import { createContributionSchema, giftIdParamSchema } from '@/lib/schemas';
import { DomainError } from '@/server/errors';
import { contributionRepository } from '@/server/repositories/contribution.repository';
import { giftRepository } from '@/server/repositories/gift.repository';
import type { ContributionReceipt, PublicGift } from '@/types/domain';

export interface CreateContributionResult {
  contribution: ContributionReceipt;
  updatedGift: PublicGift;
}

export const contributionService = {
  async createContribution(
    rawGiftId: string,
    rawInput: unknown
  ): Promise<CreateContributionResult> {
    const giftId = giftIdParamSchema.parse(rawGiftId);
    const input = createContributionSchema.parse(rawInput);

    // Lightweight honeypot check against automated bots
    if (input.website && input.website.trim().length > 0) {
      throw new DomainError(
        'INVALID_SUBMISSION',
        'Não foi possível processar o envio.',
        400
      );
    }

    const gift = await giftRepository.findPublicGiftById(giftId);
    if (!gift) {
      throw new DomainError('GIFT_NOT_FOUND', 'Presente não encontrado.', 404);
    }

    if (gift.type === 'CROWDFUNDING' && !input.amountCents) {
      throw new DomainError(
        'AMOUNT_REQUIRED',
        'Informe o valor da sua contribuição na vaquinha.',
        400
      );
    }

    const contribution = await contributionRepository.claimOrContributeGift({
      giftId,
      guestName: input.guestName,
      guestContact: input.guestContact,
      guestMessage: input.guestMessage,
      isMessagePublic: input.isMessagePublic,
      amountCents:
        gift.type === 'CROWDFUNDING' ? input.amountCents : undefined,
      quantity: gift.type === 'CROWDFUNDING' ? 1 : input.quantity,
      pixTxid:
        gift.type === 'CASH_PIX' || gift.type === 'CROWDFUNDING'
          ? input.pixTxid
          : undefined,
    });

    const updatedGift =
      (await giftRepository.findPublicGiftById(giftId)) ?? gift;

    const receipt: ContributionReceipt = {
      id: contribution.id,
      giftId: contribution.giftId,
      status: contribution.status,
      amountCents: contribution.amountCents,
      quantity: contribution.quantity,
      pixTxid: contribution.pixTxid,
      createdAt: contribution.createdAt,
    };

    return { contribution: receipt, updatedGift };
  },
};
