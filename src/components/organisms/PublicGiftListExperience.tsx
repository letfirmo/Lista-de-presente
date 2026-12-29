'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { ToastBanner } from '@/components/molecules';
import type { SubmitContributionResult } from '@/features/gifts/hooks/useReserveGift';
import type { PublicGift, PublicGiftListPageData, PublicGuestMessage } from '@/types/domain';

import { GiftGrid } from './GiftGrid';
import { GiftListHero } from './GiftListHero';
import { GuestMessagesMural } from './GuestMessagesMural';

export interface PublicGiftListExperienceProps {
  initialData: PublicGiftListPageData;
}

export function PublicGiftListExperience({
  initialData,
}: PublicGiftListExperienceProps) {
  const router = useRouter();
  const [gifts, setGifts] = useState<PublicGift[]>(initialData.gifts);
  const [messages, setMessages] = useState<PublicGuestMessage[]>(
    initialData.messages
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  function handleContributionSuccess(result: SubmitContributionResult) {
    setGifts((current) =>
      current.map((gift) =>
        gift.id === result.updatedGift.id ? result.updatedGift : gift
      )
    );

    if (
      result.submittedGuest.isMessagePublic &&
      result.submittedGuest.guestMessage
    ) {
      const nextMessage: PublicGuestMessage = {
        id: result.contribution.id,
        giftListId: result.updatedGift.giftListId,
        giftId: result.contribution.giftId,
        giftTitle: result.updatedGift.title,
        guestName: result.submittedGuest.guestName,
        guestMessage: result.submittedGuest.guestMessage,
        createdAt: result.contribution.createdAt,
      };
      setMessages((current) => [
        nextMessage,
        ...current.filter((entry) => entry.id !== nextMessage.id),
      ]);
    }

    setToastMessage(
      `Obrigado, ${result.submittedGuest.guestName}! Sua participação em "${result.updatedGift.title}" foi registrada.`
    );
    router.refresh();
  }

  const availableCount = gifts.filter(
    (gift) =>
      gift.status === 'AVAILABLE' || gift.status === 'PARTIALLY_FUNDED'
  ).length;

  return (
    <div className="space-y-8">
      <GiftListHero
        giftList={initialData.giftList}
        totalGifts={gifts.length}
        availableGifts={availableCount}
        messagesCount={messages.length}
      />

      {toastMessage && (
        <ToastBanner
          variant="success"
          message={toastMessage}
          onDismiss={() => setToastMessage(null)}
        />
      )}

      <GiftGrid
        gifts={gifts}
        categories={initialData.categories}
        onContributionSuccess={handleContributionSuccess}
      />

      <GuestMessagesMural
        messages={messages}
        listSlug={initialData.giftList.slug}
      />
    </div>
  );
}
