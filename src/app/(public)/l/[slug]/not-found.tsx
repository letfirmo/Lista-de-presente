import { Gift } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/molecules';
import { PublicListTemplate } from '@/components/templates';

export default function GiftListNotFound() {
  return (
    <PublicListTemplate>
      <div className="py-12">
        <EmptyState
          icon={<Gift className="h-6 w-6" aria-hidden="true" />}
          title="Lista de presentes não encontrada"
          description="O link pode estar incorreto ou esta lista não está mais ativa."
          action={
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
            >
              Ir para a página inicial
            </Link>
          }
        />
      </div>
    </PublicListTemplate>
  );
}
