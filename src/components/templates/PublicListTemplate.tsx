import type { ReactNode } from 'react';
import { Heart } from 'lucide-react';

export interface PublicListTemplateProps {
  hero?: ReactNode;
  content?: ReactNode;
  mural?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
}

export function PublicListTemplate({
  hero,
  content,
  mural,
  children,
  footer,
}: PublicListTemplateProps) {
  return (
    <div className="min-h-dvh bg-[#FAF8F5] text-stone-900">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:px-6 sm:py-10">
        {hero}
        {content}
        {children}
        {mural}
      </main>

      <footer className="mt-8 border-t border-stone-200/80 bg-white/70">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-stone-500 sm:flex-row sm:px-6 sm:text-left">
          {footer ?? (
            <>
              <p className="inline-flex items-center gap-1.5">
                <span>Feito com carinho · Lista pessoal com taxa zero</span>
                <Heart className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              </p>
              <p>Pix direto para o anfitrião via padrão EMV (BR Code)</p>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
