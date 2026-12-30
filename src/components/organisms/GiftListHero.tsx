'use client';

import { CalendarDays, HeartHandshake, MessageSquareHeart, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

import { CopyButton } from '@/components/molecules';
import { formatEventDatePtBr } from '@/lib/formatters/date';
import type { PublicGiftList } from '@/types/domain';

export interface GiftListHeroProps {
  giftList: PublicGiftList;
  totalGifts: number;
  availableGifts: number;
  messagesCount: number;
}

export function GiftListHero({
  giftList,
  totalGifts,
  availableGifts,
  messagesCount,
}: GiftListHeroProps) {
  const [shareUrl, setShareUrl] = useState(`/l/${giftList.slug}`);

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  return (
    <section className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-xs">
      {giftList.coverImageUrl ? (
        <div className="relative h-48 w-full sm:h-64">
          <Image
            src={giftList.coverImageUrl}
            alt={giftList.title}
            fill
            priority
            unoptimized
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-stone-950/20 to-transparent" />
        </div>
      ) : (
        <div className="relative h-28 w-full bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-700 sm:h-36">
          <div className="absolute inset-0 flex items-center justify-center opacity-15">
            <Sparkles className="h-24 w-24 text-white" aria-hidden="true" />
          </div>
        </div>
      )}

      <div className="space-y-5 p-5 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            {giftList.eventDate && (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                {formatEventDatePtBr(giftList.eventDate)}
              </p>
            )}
            <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              {giftList.title}
            </h1>
            {giftList.subtitle && (
              <p className="text-base font-medium text-emerald-800">
                {giftList.subtitle}
              </p>
            )}
            {giftList.description && (
              <p className="max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
                {giftList.description}
              </p>
            )}
          </div>

          <div className="shrink-0">
            <CopyButton
              textToCopy={shareUrl}
              label="Copiar link da lista"
              copiedLabel="Link copiado!"
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-stone-100 pt-4 sm:gap-4">
          <div className="rounded-xl bg-stone-50 p-2.5 text-center sm:p-3 sm:text-left">
            <p className="text-lg font-bold text-stone-900 sm:text-xl">
              {availableGifts}
            </p>
            <p className="text-[11px] font-medium text-stone-500 sm:text-xs">
              Disponíveis
            </p>
          </div>
          <div className="rounded-xl bg-stone-50 p-2.5 text-center sm:p-3 sm:text-left">
            <p className="text-lg font-bold text-stone-900 sm:text-xl">
              {totalGifts}
            </p>
            <p className="text-[11px] font-medium text-stone-500 sm:text-xs">
              No total
            </p>
          </div>
          <a
            href="#recados"
            className="rounded-xl bg-emerald-50/70 p-2.5 text-center transition-colors hover:bg-emerald-50 sm:p-3 sm:text-left"
          >
            <p className="inline-flex items-center justify-center gap-1 text-lg font-bold text-emerald-900 sm:justify-start sm:text-xl">
              <MessageSquareHeart
                className="h-4 w-4 text-emerald-700"
                aria-hidden="true"
              />
              {messagesCount}
            </p>
            <p className="text-[11px] font-medium text-emerald-800 sm:text-xs">
              Recados
            </p>
          </a>
        </div>

        <p className="inline-flex items-center gap-1.5 text-xs text-stone-500">
          <HeartHandshake
            className="h-4 w-4 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          Sem taxas e sem cadastro obrigatório: 100% direto para quem você ama.
        </p>
      </div>
    </section>
  );
}
