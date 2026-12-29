'use client';

import type { SubmitContributionResult } from '@/features/gifts/hooks/useReserveGift';
import type { PublicGift } from '@/types/domain';

import { CashPixModal } from './CashPixModal';
import { CrowdfundingModal } from './CrowdfundingModal';
import { ExternalLinkModal } from './ExternalLinkModal';
import { FreeGiftModal } from './FreeGiftModal';

export interface GiftInteractionModalProps {
  gift: PublicGift | null;
  onClose: () => void;
  onSuccess: (result: SubmitContributionResult) => void;
}

export function GiftInteractionModal({
  gift,
  onClose,
  onSuccess,
}: GiftInteractionModalProps) {
  if (!gift) {
    return null;
  }

  switch (gift.type) {
    case 'CASH_PIX':
      return (
        <CashPixModal
          key={gift.id}
          gift={gift}
          isOpen
          onClose={onClose}
          onSuccess={onSuccess}
        />
      );
    case 'EXTERNAL_LINK':
      return (
        <ExternalLinkModal
          key={gift.id}
          gift={gift}
          isOpen
          onClose={onClose}
          onSuccess={onSuccess}
        />
      );
    case 'CROWDFUNDING':
      return (
        <CrowdfundingModal
          key={gift.id}
          gift={gift}
          isOpen
          onClose={onClose}
          onSuccess={onSuccess}
        />
      );
    case 'FREE_GIFT':
      return (
        <FreeGiftModal
          key={gift.id}
          gift={gift}
          isOpen
          onClose={onClose}
          onSuccess={onSuccess}
        />
      );
  }
}
