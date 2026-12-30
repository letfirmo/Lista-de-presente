'use client';

import { ShieldCheck } from 'lucide-react';
import Image from 'next/image';

import { Skeleton } from '@/components/atoms';
import { CopyButton, PriceDisplay } from '@/components/molecules';
import type { PixPayloadResult } from '@/types/domain';

export interface PixQrCodeBoxProps {
  payload: PixPayloadResult;
  qrCodeDataUrl: string | null;
  isGeneratingQr?: boolean;
}

export function PixQrCodeBox({
  payload,
  qrCodeDataUrl,
  isGeneratingQr = false,
}: PixQrCodeBoxProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/60 pb-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
            Valor do Pix
          </p>
          <PriceDisplay
            cents={payload.amountCents}
            size="xl"
            className="text-emerald-950"
          />
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-stone-700">
            {payload.recipientName}
          </p>
          <p className="text-xs text-stone-500">{payload.recipientCity}</p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl bg-white p-4 shadow-xs">
        {isGeneratingQr || !qrCodeDataUrl ? (
          <Skeleton className="aspect-square w-full max-w-[212px] rounded-xl" />
        ) : (
          <Image
            src={qrCodeDataUrl}
            alt={`QR Code Pix para ${payload.giftTitle}`}
            width={212}
            height={212}
            unoptimized
            className="aspect-square w-full max-w-[212px] rounded-lg"
          />
        )}
        <p className="mt-2 text-center text-xs text-stone-500">
          Escaneie com o aplicativo do seu banco ou copie o código abaixo
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-stone-700">Pix Copia e Cola</p>
        <div className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 font-mono text-[11px] leading-relaxed break-all text-stone-600">
          {payload.brCode}
        </div>
        <CopyButton
          textToCopy={payload.brCode}
          label="Copiar Pix Copia e Cola"
          copiedLabel="Pix copiado!"
          fullWidth
          size="lg"
        />
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-white/80 px-3 py-2.5 text-xs text-stone-600">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
          aria-hidden="true"
        />
        <div className="space-y-0.5">
          <p className="font-medium text-stone-800">
            Transferência direta com taxa zero
          </p>
          <p>
            Identificador para conferência:{' '}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[11px] text-stone-800">
              {payload.txid}
            </code>
          </p>
        </div>
      </div>
    </div>
  );
}
