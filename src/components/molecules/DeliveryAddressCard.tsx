'use client';

import { MapPin } from 'lucide-react';

import { CopyButton } from '@/components/atoms';
import type { RevealedDeliveryAddress } from '@/types/domain';

export interface DeliveryAddressCardProps {
  address: RevealedDeliveryAddress;
}

export function DeliveryAddressCard({ address }: DeliveryAddressCardProps) {
  return (
    <div className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/50 p-4">
      <div className="flex items-center gap-2 text-sky-900">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100">
          <MapPin className="h-4 w-4 text-sky-700" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-sky-700">
            Endereço para entrega
          </p>
          <p className="truncate text-sm font-semibold text-stone-900">
            {address.label}
          </p>
        </div>
      </div>

      <div className="space-y-1 rounded-xl bg-white p-3.5 text-sm leading-relaxed text-stone-700 shadow-xs">
        <p className="font-semibold text-stone-900">{address.recipientName}</p>
        <p>
          {address.street}, {address.number}
          {address.complement ? ` — ${address.complement}` : ''}
        </p>
        <p>
          {address.neighborhood} — {address.city}/{address.state}
        </p>
        <p className="font-medium text-stone-800">CEP: {address.postalCode}</p>
        {address.referenceNotes && (
          <p className="pt-1 text-xs text-stone-500">
            Obs.: {address.referenceNotes}
          </p>
        )}
      </div>

      <CopyButton
        textToCopy={address.formattedText}
        label="Copiar endereço completo"
        copiedLabel="Endereço copiado!"
        variant="outline"
        fullWidth
      />
    </div>
  );
}
