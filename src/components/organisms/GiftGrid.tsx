'use client';

import { SearchX } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';
import { useGiftFilters } from '@/features/gifts/hooks/useGiftFilters';
import type { SubmitContributionResult } from '@/features/gifts/hooks/useReserveGift';
import type { PublicGift } from '@/types/domain';

import { GiftCard } from './GiftCard';
import { GiftFilterBar } from './GiftFilterBar';
import { GiftInteractionModal } from './GiftInteractionModal';

export interface GiftGridProps {
  gifts: PublicGift[];
  categories: string[];
  onContributionSuccess: (result: SubmitContributionResult) => void;
}

export function GiftGrid({
  gifts,
  categories,
  onContributionSuccess,
}: GiftGridProps) {
  const filters = useGiftFilters(gifts);
  const [selectedGiftId, setSelectedGiftId] = useState<string | null>(null);

  const selectedGift = selectedGiftId
    ? (gifts.find((gift) => gift.id === selectedGiftId) ?? null)
    : null;

  return (
    <section aria-label="Lista de presentes" className="space-y-6">
      <GiftFilterBar
        categories={categories}
        search={filters.search}
        onSearchChange={filters.setSearch}
        selectedCategory={filters.selectedCategory}
        onCategoryChange={filters.setSelectedCategory}
        selectedStatus={filters.selectedStatus}
        onStatusChange={filters.setSelectedStatus}
        selectedType={filters.selectedType}
        onTypeChange={filters.setSelectedType}
        totalCount={gifts.length}
        filteredCount={filters.filteredGifts.length}
        hasActiveFilters={filters.hasActiveFilters}
        onResetFilters={filters.resetFilters}
      />

      {filters.filteredGifts.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
          title="Nenhum presente encontrado"
          description="Tente ajustar a busca ou limpar os filtros selecionados para ver todos os itens da lista."
          action={
            filters.hasActiveFilters ? (
              <Button variant="outline" onClick={filters.resetFilters}>
                Limpar filtros
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filters.filteredGifts.map((gift) => (
            <GiftCard
              key={gift.id}
              gift={gift}
              onSelect={(item) => setSelectedGiftId(item.id)}
            />
          ))}
        </div>
      )}

      <GiftInteractionModal
        gift={selectedGift}
        onClose={() => setSelectedGiftId(null)}
        onSuccess={onContributionSuccess}
      />
    </section>
  );
}
