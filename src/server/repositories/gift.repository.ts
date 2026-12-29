import { isSupabaseAdminConfigured, isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database';
import type { Gift, PublicGift } from '@/types/domain';

import { demoStore } from './demo-store';

type GiftRow = Database['public']['Tables']['gifts']['Row'];
type PublicGiftRow = Omit<GiftRow, 'delivery_address_id'>;

const PUBLIC_GIFT_COLUMNS =
  'id, gift_list_id, type, status, title, description, category, image_url, price_cents, target_amount_cents, collected_amount_cents, min_contribution_cents, allow_overfunding, external_url, quantity_total, quantity_claimed, sort_order, created_at, updated_at';

function mapPublicGift(row: PublicGiftRow): PublicGift {
  return {
    id: row.id,
    giftListId: row.gift_list_id,
    type: row.type,
    status: row.status,
    title: row.title,
    description: row.description,
    category: row.category,
    imageUrl: row.image_url,
    priceCents: row.price_cents,
    targetAmountCents: row.target_amount_cents,
    collectedAmountCents: row.collected_amount_cents,
    minContributionCents: row.min_contribution_cents,
    allowOverfunding: row.allow_overfunding,
    externalUrl: row.external_url,
    quantityTotal: row.quantity_total,
    quantityClaimed: row.quantity_claimed,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapGift(row: GiftRow): Gift {
  return {
    ...mapPublicGift(row),
    deliveryAddressId: row.delivery_address_id,
  };
}

export const giftRepository = {
  async findPublicGiftsByListId(giftListId: string): Promise<PublicGift[]> {
    if (!isSupabaseConfigured()) {
      return demoStore.getPublicGiftsByListId(giftListId);
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('gifts')
      .select(PUBLIC_GIFT_COLUMNS)
      .eq('gift_list_id', giftListId)
      .neq('status', 'HIDDEN')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Erro ao carregar presentes da lista: ${error.message}`);
    }

    return (data ?? []).map(mapPublicGift);
  },

  async findPublicGiftById(giftId: string): Promise<PublicGift | null> {
    if (!isSupabaseConfigured()) {
      return demoStore.getPublicGiftById(giftId);
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('gifts')
      .select(PUBLIC_GIFT_COLUMNS)
      .eq('id', giftId)
      .neq('status', 'HIDDEN')
      .maybeSingle();

    if (error) {
      throw new Error(`Erro ao buscar presente: ${error.message}`);
    }

    return data ? mapPublicGift(data) : null;
  },

  async findInternalGiftById(giftId: string): Promise<Gift | null> {
    if (!isSupabaseAdminConfigured()) {
      return demoStore.getInternalGiftById(giftId);
    }

    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('gifts')
      .select('*')
      .eq('id', giftId)
      .maybeSingle();

    if (error) {
      throw new Error(`Erro ao buscar dados internos do presente: ${error.message}`);
    }

    return data ? mapGift(data) : null;
  },
};
