'use client';

import { Gift, PiggyBank, QrCode, ShoppingBag } from 'lucide-react';
import Image from 'next/image';

import { Badge, Button } from '@/components/atoms';
import {
  CrowdfundingProgress,
  GiftStatusBadge,
  GiftTypeBadge,
  PriceDisplay,
} from '@/components/molecules';
import type { GiftType, PublicGift } from '@/types/domain';

export interface GiftCardProps {
  gift: PublicGift;
  onSelect: (gift: PublicGift) => void;
}

const PLACEHOLDER_STYLE: Record<
  GiftType,
  { bg: string; iconClass: string; Icon: typeof Gift }
> = {
  CASH_PIX: {
    bg: 'from-emerald-50 to-teal-100/80',
    iconClass: 'text-emerald-700/70',
    Icon: QrCode,
  },
  EXTERNAL_LINK: {
    bg: 'from-sky-50 to-indigo-100/70',
    iconClass: 'text-sky-700/70',
    Icon: ShoppingBag,
  },
  CROWDFUNDING: {
    bg: 'from-amber-50 to-orange-100/70',
    iconClass: 'text-amber-700/75',
    Icon: PiggyBank,
  },
  FREE_GIFT: {
    bg: 'from-rose-50 to-pink-100/70',
    iconClass: 'text-rose-700/70',
    Icon: Gift,
  },
};

function getActionLabel(gift: PublicGift): string {
  switch (gift.type) {
    case 'CASH_PIX':
      return 'Presentear via Pix';
    case 'EXTERNAL_LINK':
      return 'Ver loja e reservar';
    case 'CROWDFUNDING':
      return 'Contribuir na vaquinha';
    case 'FREE_GIFT':
      return 'Reservar presente';
  }
}

export function GiftCard({ gift, onSelect }: GiftCardProps) {
  const remainingQuantity = Math.max(
    0,
    gift.quantityTotal - gift.quantityClaimed
  );
  const isUnavailable =
    gift.status === 'RESERVED' ||
    gift.status === 'COMPLETED' ||
    (gift.type !== 'CROWDFUNDING' && remainingQuantity <= 0);

  const placeholder = PLACEHOLDER_STYLE[gift.type];
  const PlaceholderIcon = placeholder.Icon;

  return (
    <article
      className={[
        'group flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-all',
        isUnavailable
          ? 'border-stone-200/70 opacity-80'
          : 'border-stone-200/90 shadow-xs hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md',
      ].join(' ')}
    >
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br ${placeholder.bg}`}
      >
        {gift.imageUrl ? (
          <Image
            src={gift.imageUrl}
            alt={gift.title}
            fill
            unoptimized
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <PlaceholderIcon
              className={`h-14 w-14 ${placeholder.iconClass}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>
        )}

        <div className="absolute top-2.5 left-2.5">
          <GiftTypeBadge
            type={gift.type}
            className="text-[11px] shadow-xs backdrop-blur-xs sm:text-xs"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            {gift.category ? (
              <Badge variant="neutral" className="text-[11px]">
                {gift.category}
              </Badge>
            ) : (
              <span />
            )}
            <GiftStatusBadge
              status={gift.status}
              className="text-[11px] sm:text-xs"
            />
          </div>
          <h3 className="text-base font-semibold leading-snug text-stone-900">
            {gift.title}
          </h3>
          {gift.description && (
            <p className="line-clamp-2 text-sm leading-relaxed text-stone-600">
              {gift.description}
            </p>
          )}
        </div>

        <div className="mt-auto space-y-3 pt-2">
          {gift.type === 'CROWDFUNDING' && gift.targetAmountCents !== null ? (
            <CrowdfundingProgress
              collectedCents={gift.collectedAmountCents}
              targetCents={gift.targetAmountCents}
              title={`Progresso de ${gift.title}`}
            />
          ) : (
            <div className="flex items-end justify-between gap-2">
              <div>
                {gift.priceCents !== null ? (
                  <PriceDisplay
                    cents={gift.priceCents}
                    size="lg"
                    prefix={
                      gift.type === 'EXTERNAL_LINK' || gift.type === 'FREE_GIFT'
                        ? 'Sugerido'
                        : undefined
                    }
                  />
                ) : (
                  <span className="text-sm font-medium text-stone-500">
                    Escolha livre
                  </span>
                )}
              </div>

              {gift.quantityTotal > 1 && (
                <span className="text-xs font-medium text-stone-500">
                  {remainingQuantity > 0
                    ? `${remainingQuantity} de ${gift.quantityTotal} disp.`
                    : 'Esgotado'}
                </span>
              )}
            </div>
          )}

          <Button
            fullWidth
            variant={isUnavailable ? 'outline' : 'primary'}
            disabled={isUnavailable}
            onClick={() => onSelect(gift)}
          >
            {isUnavailable
              ? gift.status === 'COMPLETED'
                ? 'Meta concluída'
                : 'Já reservado'
              : getActionLabel(gift)}
          </Button>
        </div>
      </div>
    </article>
  );
}
