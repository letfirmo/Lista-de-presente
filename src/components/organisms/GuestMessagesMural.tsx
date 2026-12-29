import { ArrowRight, MessageSquareHeart } from 'lucide-react';
import Link from 'next/link';

import { EmptyState, GuestMessageCard } from '@/components/molecules';
import type { PublicGuestMessage } from '@/types/domain';

export interface GuestMessagesMuralProps {
  messages: PublicGuestMessage[];
  listSlug: string;
  maxItems?: number;
  showViewAllLink?: boolean;
}

export function GuestMessagesMural({
  messages,
  listSlug,
  maxItems = 6,
  showViewAllLink = true,
}: GuestMessagesMuralProps) {
  const visibleMessages = messages.slice(0, maxItems);

  return (
    <section id="recados" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
            Mural de recados
          </h2>
          <p className="text-sm text-stone-500">
            Mensagens carinhosas deixadas por quem já participou da lista
          </p>
        </div>

        {showViewAllLink && messages.length > maxItems && (
          <Link
            href={`/l/${listSlug}/recados`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800"
          >
            <span>Ver todos ({messages.length})</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {visibleMessages.length === 0 ? (
        <EmptyState
          icon={<MessageSquareHeart className="h-6 w-6" aria-hidden="true" />}
          title="Nenhum recado ainda"
          description="Ao reservar um presente ou contribuir em uma vaquinha, você pode deixar uma mensagem especial para aparecer aqui."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleMessages.map((message) => (
            <GuestMessageCard key={message.id} message={message} />
          ))}
        </div>
      )}
    </section>
  );
}
