'use client';

import { useMemo, useState } from 'react';

import type { GiftType, PublicGift } from '@/types/domain';

export type GiftStatusFilter =
  | 'ALL'
  | 'AVAILABLE'
  | 'PARTIALLY_FUNDED'
  | 'UNAVAILABLE';

export function useGiftFilters(gifts: PublicGift[]) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState<GiftStatusFilter>('ALL');
  const [selectedType, setSelectedType] = useState<'ALL' | GiftType>('ALL');

  const filteredGifts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return gifts.filter((gift) => {
      if (selectedCategory !== 'ALL' && gift.category !== selectedCategory) {
        return false;
      }

      if (selectedType !== 'ALL' && gift.type !== selectedType) {
        return false;
      }

      if (selectedStatus === 'AVAILABLE' && gift.status !== 'AVAILABLE') {
        return false;
      }

      if (
        selectedStatus === 'PARTIALLY_FUNDED' &&
        gift.status !== 'PARTIALLY_FUNDED'
      ) {
        return false;
      }

      if (
        selectedStatus === 'UNAVAILABLE' &&
        gift.status !== 'RESERVED' &&
        gift.status !== 'COMPLETED'
      ) {
        return false;
      }

      if (normalizedSearch) {
        const haystack = `${gift.title} ${gift.description ?? ''} ${gift.category ?? ''}`.toLowerCase();
        if (!haystack.includes(normalizedSearch)) {
          return false;
        }
      }

      return true;
    });
  }, [gifts, search, selectedCategory, selectedStatus, selectedType]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    selectedCategory !== 'ALL' ||
    selectedStatus !== 'ALL' ||
    selectedType !== 'ALL';

  function resetFilters() {
    setSearch('');
    setSelectedCategory('ALL');
    setSelectedStatus('ALL');
    setSelectedType('ALL');
  }

  return {
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
    selectedType,
    setSelectedType,
    filteredGifts,
    hasActiveFilters,
    resetFilters,
  };
}
