'use client';

import { RotateCcw, Search } from 'lucide-react';

import { Button, Input } from '@/components/atoms';
import type { GiftStatusFilter, GiftTypeFilter } from '@/types/domain';

export interface GiftFilterBarProps {
  categories: string[];
  search: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  selectedStatus: GiftStatusFilter;
  onStatusChange: (status: GiftStatusFilter) => void;
  selectedType: GiftTypeFilter;
  onTypeChange: (type: GiftTypeFilter) => void;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

const STATUS_OPTIONS: { value: GiftStatusFilter; label: string }[] = [
  { value: 'ALL', label: 'Todos' },
  { value: 'AVAILABLE', label: 'Disponíveis' },
  { value: 'PARTIALLY_FUNDED', label: 'Em andamento' },
  { value: 'UNAVAILABLE', label: 'Reservados / Concluídos' },
];

const TYPE_OPTIONS: { value: GiftTypeFilter; label: string }[] = [
  { value: 'ALL', label: 'Todos os tipos' },
  { value: 'CASH_PIX', label: 'Pix' },
  { value: 'EXTERNAL_LINK', label: 'Loja Online' },
  { value: 'CROWDFUNDING', label: 'Vaquinha' },
  { value: 'FREE_GIFT', label: 'Presente Livre' },
];

export function GiftFilterBar({
  categories,
  search,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedStatus,
  onStatusChange,
  selectedType,
  onTypeChange,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onResetFilters,
}: GiftFilterBarProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-white/95 p-4 shadow-xs backdrop-blur-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar presente por nome ou descrição..."
            className="pl-10"
            aria-label="Buscar presente"
          />
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs font-medium whitespace-nowrap text-stone-500">
            {filteredCount === totalCount
              ? `${totalCount} ${totalCount === 1 ? 'presente' : 'presentes'}`
              : `${filteredCount} de ${totalCount} presentes`}
          </span>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Limpar
            </Button>
          )}
        </div>
      </div>

      {categories.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
            Categorias
          </p>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {['ALL', ...categories].map((category) => {
              const isActive = selectedCategory === category;
              const label = category === 'ALL' ? 'Todas' : category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  className={[
                    'inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-full border px-3.5 py-2 text-sm font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1',
                    isActive
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-300 hover:bg-stone-100',
                  ].join(' ')}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 border-t border-stone-100 pt-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
            Status
          </p>
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
            {STATUS_OPTIONS.map((option) => {
              const isActive = selectedStatus === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onStatusChange(option.value)}
                  className={[
                    'inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1',
                    isActive
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
            Modalidade
          </p>
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
            {TYPE_OPTIONS.map((option) => {
              const isActive = selectedType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onTypeChange(option.value)}
                  className={[
                    'inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1',
                    isActive
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                      : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
