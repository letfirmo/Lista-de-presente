import { isSupabaseAdminConfigured, isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { DomainError } from '@/server/errors';
import type { Database } from '@/types/database';
import type { Contribution, PublicGuestMessage } from '@/types/domain';

import { demoStore } from './demo-store';

type ContributionRow = Database['public']['Tables']['contributions']['Row'];
type PublicGuestMessageRow =
  Database['public']['Views']['public_guest_messages']['Row'];

function mapContribution(row: ContributionRow): Contribution {
  return {
    id: row.id,
    giftListId: row.gift_list_id,
    giftId: row.gift_id,
    guestName: row.guest_name,
    guestContact: row.guest_contact,
    guestMessage: row.guest_message,
    isMessagePublic: row.is_message_public,
    amountCents: row.amount_cents,
    quantity: row.quantity,
    pixTxid: row.pix_txid,
    status: row.status,
    confirmedAt: row.confirmed_at,
    cancelledAt: row.cancelled_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPublicGuestMessage(row: PublicGuestMessageRow): PublicGuestMessage {
  return {
    id: row.id,
    giftListId: row.gift_list_id,
    giftId: row.gift_id,
    giftTitle: row.gift_title,
    guestName: row.guest_name,
    guestMessage: row.guest_message,
    createdAt: row.created_at,
  };
}

function mapRpcErrorToDomainError(message: string): DomainError {
  if (message.includes('GIFT_NOT_FOUND')) {
    return new DomainError('GIFT_NOT_FOUND', 'Presente não encontrado.', 404);
  }
  if (message.includes('GIFT_UNAVAILABLE')) {
    return new DomainError(
      'GIFT_UNAVAILABLE',
      'Este presente não está mais disponível.',
      400
    );
  }
  if (message.includes('GIFT_ALREADY_RESERVED')) {
    return new DomainError(
      'GIFT_ALREADY_RESERVED',
      'Que pena! Alguém acabou de reservar este presente antes de você.',
      409
    );
  }
  if (message.includes('INVALID_QUANTITY')) {
    return new DomainError(
      'INVALID_QUANTITY',
      'Informe uma quantidade válida para reservar.',
      400
    );
  }
  if (message.includes('INVALID_AMOUNT')) {
    return new DomainError(
      'INVALID_AMOUNT',
      'Informe um valor válido para contribuir na vaquinha.',
      400
    );
  }
  if (message.includes('AMOUNT_BELOW_MINIMUM')) {
    return new DomainError(
      'AMOUNT_BELOW_MINIMUM',
      'O valor informado está abaixo da contribuição mínima permitida.',
      400
    );
  }
  if (message.includes('EXCEEDS_CROWDFUNDING_TARGET')) {
    return new DomainError(
      'EXCEEDS_CROWDFUNDING_TARGET',
      'O valor informado ultrapassa o saldo restante da meta.',
      409
    );
  }
  if (message.includes('contributions_pix_txid_key')) {
    return new DomainError(
      'DUPLICATE_PIX_TXID',
      'Este pagamento Pix já foi registrado anteriormente.',
      409
    );
  }

  return new DomainError(
    'CONTRIBUTION_ERROR',
    'Não foi possível registrar sua reserva agora. Tente novamente.',
    500
  );
}

export interface ClaimOrContributeParams {
  giftId: string;
  guestName: string;
  guestContact?: string;
  guestMessage?: string;
  isMessagePublic: boolean;
  amountCents?: number;
  quantity: number;
  pixTxid?: string;
}

export const contributionRepository = {
  async findPublicMessagesByListId(
    giftListId: string,
    limit = 50
  ): Promise<PublicGuestMessage[]> {
    if (!isSupabaseConfigured()) {
      return demoStore.getPublicMessagesByListId(giftListId, limit);
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('public_guest_messages')
      .select('id, gift_list_id, gift_id, gift_title, guest_name, guest_message, created_at')
      .eq('gift_list_id', giftListId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(`Erro ao carregar mural de recados: ${error.message}`);
    }

    return (data ?? []).map(mapPublicGuestMessage);
  },

  async claimOrContributeGift(
    params: ClaimOrContributeParams
  ): Promise<Contribution> {
    if (!isSupabaseAdminConfigured()) {
      return demoStore.claimOrContribute(params);
    }

    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase.rpc('claim_or_contribute_gift', {
      p_gift_id: params.giftId,
      p_guest_name: params.guestName,
      p_guest_contact: params.guestContact ?? null,
      p_guest_message: params.guestMessage ?? null,
      p_is_message_public: params.isMessagePublic,
      p_amount_cents: params.amountCents ?? null,
      p_quantity: params.quantity,
      p_pix_txid: params.pixTxid ?? null,
    });

    if (error) {
      throw mapRpcErrorToDomainError(error.message);
    }

    if (!data) {
      throw new DomainError(
        'CONTRIBUTION_ERROR',
        'Resposta inesperada ao registrar contribuição.',
        500
      );
    }

    return mapContribution(data);
  },
};
