import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { GuestMessagesMural } from '@/components/organisms';
import { PublicListTemplate } from '@/components/templates';
import { giftListService } from '@/server/services/gift-list.service';

export const dynamic = 'force-dynamic';

interface GuestMessagesPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: GuestMessagesPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await giftListService.getPublicGuestMessagesBySlug(slug);

  if (!data) {
    return { title: 'Recados não encontrados' };
  }

  return {
    title: `Recados — ${data.giftList.title}`,
    description: `Mural de mensagens carinhosas para ${data.giftList.title}.`,
  };
}

export default async function GuestMessagesPage({
  params,
}: GuestMessagesPageProps) {
  const { slug } = await params;
  const data = await giftListService.getPublicGuestMessagesBySlug(slug);

  if (!data) {
    notFound();
  }

  return (
    <PublicListTemplate>
      <div className="space-y-6">
        <div className="space-y-2">
          <Link
            href={`/l/${data.giftList.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Voltar para a lista</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {data.giftList.title}
          </h1>
        </div>

        <GuestMessagesMural
          messages={data.messages}
          listSlug={data.giftList.slug}
          maxItems={100}
          showViewAllLink={false}
        />
      </div>
    </PublicListTemplate>
  );
}
