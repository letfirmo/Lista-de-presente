import { AvatarInitials, Badge } from '@/components/atoms';
import { formatRelativeDatePtBr } from '@/lib/formatters/date';
import type { PublicGuestMessage } from '@/types/domain';

export interface GuestMessageCardProps {
  message: PublicGuestMessage;
}

export function GuestMessageCard({ message }: GuestMessageCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
      <div className="flex items-start gap-3">
        <AvatarInitials name={message.guestName} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="truncate text-sm font-semibold text-stone-900">
              {message.guestName}
            </h3>
            <time
              dateTime={message.createdAt}
              className="text-xs text-stone-400"
            >
              {formatRelativeDatePtBr(message.createdAt)}
            </time>
          </div>
          <Badge variant="neutral" className="mt-1 max-w-full truncate">
            {message.giftTitle}
          </Badge>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-stone-700">
        “{message.guestMessage}”
      </p>
    </article>
  );
}
