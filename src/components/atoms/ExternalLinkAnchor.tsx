import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';

export interface ExternalLinkAnchorProps {
  href: string;
  children: ReactNode;
  className?: string;
}

export function ExternalLinkAnchor({
  href,
  children,
  className = '',
}: ExternalLinkAnchorProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={[
        'inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl',
        'border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900',
        'transition-colors hover:border-stone-400 hover:bg-stone-50',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span>{children}</span>
      <ExternalLink className="h-4 w-4 shrink-0 text-stone-500" aria-hidden="true" />
    </a>
  );
}
