import { listSlugParamSchema } from '@/lib/schemas';
import { contributionRepository } from '@/server/repositories/contribution.repository';
import { giftListRepository } from '@/server/repositories/gift-list.repository';
import { giftRepository } from '@/server/repositories/gift.repository';
import type {
  PublicGiftList,
  PublicGiftListPageData,
  PublicGuestMessage,
} from '@/types/domain';

export const giftListService = {
  async getActivePublicLists(): Promise<PublicGiftList[]> {
    return giftListRepository.findActivePublicLists();
  },

  async getPublicGiftListPageData(
    rawSlug: string
  ): Promise<PublicGiftListPageData | null> {
    const parsed = listSlugParamSchema.safeParse(rawSlug);
    if (!parsed.success) {
      return null;
    }

    const giftList = await giftListRepository.findActivePublicListBySlug(
      parsed.data
    );
    if (!giftList) {
      return null;
    }

    const [gifts, messages] = await Promise.all([
      giftRepository.findPublicGiftsByListId(giftList.id),
      contributionRepository.findPublicMessagesByListId(giftList.id, 30),
    ]);

    const categories = Array.from(
      new Set(
        gifts
          .map((gift) => gift.category?.trim())
          .filter((category): category is string => Boolean(category))
      )
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

    return {
      giftList,
      gifts,
      messages,
      categories,
    };
  },

  async getPublicGuestMessagesBySlug(
    rawSlug: string
  ): Promise<{ giftList: PublicGiftList; messages: PublicGuestMessage[] } | null> {
    const parsed = listSlugParamSchema.safeParse(rawSlug);
    if (!parsed.success) {
      return null;
    }

    const giftList = await giftListRepository.findActivePublicListBySlug(
      parsed.data
    );
    if (!giftList) {
      return null;
    }

    const messages = await contributionRepository.findPublicMessagesByListId(
      giftList.id,
      100
    );

    return { giftList, messages };
  },
};
