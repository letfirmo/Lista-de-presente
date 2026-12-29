import { isSupabaseAdminConfigured } from '@/lib/supabase/config';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';
import type { DeliveryAddress } from '@/types/domain';

import { demoStore } from './demo-store';

type DeliveryAddressRow = Database['public']['Tables']['delivery_addresses']['Row'];

function mapDeliveryAddress(row: DeliveryAddressRow): DeliveryAddress {
  return {
    id: row.id,
    ownerId: row.owner_id,
    label: row.label,
    recipientName: row.recipient_name,
    street: row.street,
    number: row.number,
    complement: row.complement,
    neighborhood: row.neighborhood,
    city: row.city,
    state: row.state,
    postalCode: row.postal_code,
    referenceNotes: row.reference_notes,
    isDefault: row.is_default,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const deliveryAddressRepository = {
  async findById(addressId: string): Promise<DeliveryAddress | null> {
    if (!isSupabaseAdminConfigured()) {
      return demoStore.getAddressById(addressId);
    }

    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('delivery_addresses')
      .select('*')
      .eq('id', addressId)
      .maybeSingle();

    if (error) {
      throw new Error(`Erro ao buscar endereço de entrega: ${error.message}`);
    }

    return data ? mapDeliveryAddress(data) : null;
  },
};
