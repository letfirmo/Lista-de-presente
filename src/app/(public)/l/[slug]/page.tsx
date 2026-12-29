import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PublicGiftListExperience } from '@/components/organisms';
import { PublicListTemplate } from '@/components/templates';
import { giftListService } from '@/server/services/gift-list.service';

export const dynamic = 'force-dynamic';

interface PublicGiftListPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PublicGiftListPageProps): Promise<Metadata> {
  const { slug } = await params;
  const pageData = await giftListService.getPublicGiftListPageData(slug);

  if (!pageData) {
    return {
      title: 'Lista não encontrada',
    };
  }

  const { giftList } = pageData;
  const description =
    giftList.subtitle ??
    giftList.description ??
    'Confira nossa lista de presentes pessoal com taxa zero.';

  return {
    title: giftList.title,
    description,
    openGraph: {
      title: giftList.title,
      description,
      type: 'website',
      locale: 'pt_BR',
      images: giftList.coverImageUrl ? [{ url: giftList.coverImageUrl }] : undefined,
    },
  };
}

export default async function PublicGiftListPage({ params }: PublicGiftListPageProps) {
  const { slug } = await params;
  const pageData = await giftListService.getPublicGiftListPageData(slug);

  if (!pageData) {
    notFound();
  }

  return (
    <PublicListTemplate>
      <PublicGiftListExperience initialData={pageData} />
    </PublicListTemplate>
  );
}
