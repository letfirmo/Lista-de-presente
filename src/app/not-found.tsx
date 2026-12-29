import { Gift } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/molecules';
import { PublicListTemplate } from '@/components/templates';

export default function NotFoundPage() {
  return (
    <PublicListTemplate>
      <div className="py-12">
        <EmptyState
          icon={<Gift className="h-6 w-6" aria-hidden="true" />}
          title="Página não encontrada"
          description="Não encontramos a lista ou o presente que você procurou. Confira se o link está correto."
          action={
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
            >
              Ir para o início
            </Link>
          }
        />
      </div>
    </PublicListTemplate>
  );
}
