import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, CalendarHeart, Gift } from 'lucide-react';
import { EmptyState } from '@/components/molecules';
import { PublicListTemplate } from '@/components/templates';
import { formatEventDatePtBr } from '@/lib/formatters/date';
import { giftListService } from '@/server/services/gift-list.service';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const activeLists = await giftListService.getActivePublicLists();

  if (activeLists.length === 1 && activeLists[0]) {
    redirect(`/l/${activeLists[0].slug}`);
  }

  return (
    <PublicListTemplate
      hero={
        <header className="space-y-3 rounded-3xl border border-stone-200/80 bg-white px-6 py-8 shadow-xs sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <Gift className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Listas de Presentes · Zero Taxas</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Escolha uma lista para presentear
          </h1>
          <p className="max-w-2xl text-sm text-stone-600 sm:text-base">
            Presentes via Pix direto, vaquinhas colaborativas, links de lojas online e presentes
            livres — sem taxas de intermediação.
          </p>
        </header>
      }
      content={
        activeLists.length === 0 ? (
          <EmptyState
            title="Nenhuma lista ativa no momento"
            description="Quando uma lista de presentes for publicada, ela aparecerá automaticamente aqui."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {activeLists.map((list) => (
              <Link
                key={list.id}
                href={`/l/${list.slug}`}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition-all hover:border-emerald-300 hover:shadow-md"
              >
                <div className="space-y-2">
                  {list.eventDate ? (
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                      <CalendarHeart className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{formatEventDatePtBr(list.eventDate)}</span>
                    </p>
                  ) : null}
                  <h2 className="text-lg font-bold text-stone-900 group-hover:text-emerald-800">
                    {list.title}
                  </h2>
                  {list.subtitle ? (
                    <p className="text-sm text-stone-600">{list.subtitle}</p>
                  ) : null}
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                  <span>Abrir lista de presentes</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        )
      }
    />
  );
}
