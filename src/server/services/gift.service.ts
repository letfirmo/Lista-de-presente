import { giftIdParamSchema } from '@/lib/schemas';
import { giftRepository } from '@/server/repositories/gift.repository';
import type { PublicGift } from '@/types/domain';

export function getRemainingQuantity(gift: PublicGift): number {
  return Math.max(0, gift.quantityTotal - gift.quantityClaimed);
}

export function getRemainingFundingCents(gift: PublicGift): number | null {
  if (gift.type !== 'CROWDFUNDING' || gift.targetAmountCents === null) {
    return null;
  }

  return Math.max(0, gift.targetAmountCents - gift.collectedAmountCents);
}

export function isGiftInteractable(gift: PublicGift): boolean {
  if (gift.status === 'HIDDEN') {
    return false;
  }

  if (gift.type === 'CROWDFUNDING') {
    if (gift.allowOverfunding) {
      return true;
    }
    const remaining = getRemainingFundingCents(gift);
    return remaining !== null && remaining > 0;
  }

  return (
    gift.status !== 'RESERVED' &&
    gift.status !== 'COMPLETED' &&
    getRemainingQuantity(gift) > 0
  );
}

export const giftService = {
  async getPublicGiftById(rawGiftId: string): Promise<PublicGift | null> {
    const parsed = giftIdParamSchema.safeParse(rawGiftId);
    if (!parsed.success) {
      return null;
    }

    return giftRepository.findPublicGiftById(parsed.data);
  },
};
