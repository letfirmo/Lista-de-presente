import { shouldUseDemoFallback } from '@/lib/supabase/config';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { DomainError } from '@/server/errors';
import type { Database } from '@/types/database';
import type { GiftList, PublicGiftList } from '@/types/domain';

import { demoStore } from './demo-store';

type GiftListRow = Database['public']['Tables']['gift_lists']['Row'];
type PublicGiftListRow = Pick<
  GiftListRow,
  | 'id'
  | 'slug'
  | 'title'
  | 'subtitle'
  | 'description'
  | 'event_date'
  | 'cover_image_url'
  | 'is_active'
  | 'created_at'
  | 'updated_at'
>;

const PUBLIC_GIFT_LIST_COLUMNS =
  'id, slug, title, subtitle, description, event_date, cover_image_url, is_active, created_at, updated_at';

function mapPublicGiftList(row: PublicGiftListRow): PublicGiftList {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    eventDate: row.event_date,
    coverImageUrl: row.cover_image_url,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapGiftList(row: GiftListRow): GiftList {
  return {
    ...mapPublicGiftList(row),
    ownerId: row.owner_id,
    pixKeyType: row.pix_key_type,
    pixKey: row.pix_key,
    pixRecipientName: row.pix_recipient_name,
    pixRecipientCity: row.pix_recipient_city,
    defaultDeliveryAddressId: row.default_delivery_address_id,
  };
}

export const giftListRepository = {
  async findActivePublicLists(): Promise<PublicGiftList[]> {
    if (shouldUseDemoFallback(false)) {
      return demoStore.getActivePublicLists();
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('gift_lists')
      .select(PUBLIC_GIFT_LIST_COLUMNS)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[giftListRepository.findActivePublicLists]', {
        code: error.code,
        message: error.message,
      });
      throw new DomainError(
        'GIFT_LIST_FETCH_ERROR',
        'Não foi possível carregar as listas públicas no momento.',
        500
      );
    }

    return (data ?? []).map(mapPublicGiftList);
  },

  async findActivePublicListBySlug(slug: string): Promise<PublicGiftList | null> {
    if (shouldUseDemoFallback(false)) {
      return demoStore.getActivePublicListBySlug(slug);
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('gift_lists')
      .select(PUBLIC_GIFT_LIST_COLUMNS)
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      console.error('[giftListRepository.findActivePublicListBySlug]', {
        code: error.code,
        message: error.message,
      });
      throw new DomainError(
        'GIFT_LIST_FETCH_ERROR',
        'Não foi possível carregar a lista de presentes no momento.',
        500
      );
    }

    return data ? mapPublicGiftList(data) : null;
  },

  async findInternalListById(id: string): Promise<GiftList | null> {
    if (shouldUseDemoFallback(true)) {
      return demoStore.getInternalListById(id);
    }

    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('gift_lists')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('[giftListRepository.findInternalListById]', {
        code: error.code,
        message: error.message,
      });
      throw new DomainError(
        'GIFT_LIST_FETCH_ERROR',
        'Não foi possível carregar as configurações da lista no momento.',
        500
      );
    }

    return data ? mapGiftList(data) : null;
  },
};
