import {
  giftIdParamSchema,
  revealDeliveryAddressRequestSchema,
} from '@/lib/schemas';
import { DomainError } from '@/server/errors';
import { deliveryAddressRepository } from '@/server/repositories/delivery-address.repository';
import { giftListRepository } from '@/server/repositories/gift-list.repository';
import { giftRepository } from '@/server/repositories/gift.repository';
import type { DeliveryAddress, RevealedDeliveryAddress } from '@/types/domain';

function formatDeliveryAddressText(address: DeliveryAddress): string {
  const streetLine = address.complement
    ? `${address.street}, ${address.number} — ${address.complement}`
    : `${address.street}, ${address.number}`;

  const lines = [
    `Destinatário: ${address.recipientName}`,
    streetLine,
    `${address.neighborhood} — ${address.city}/${address.state}`,
    `CEP: ${address.postalCode}`,
  ];

  if (address.referenceNotes) {
    lines.push(`Observação: ${address.referenceNotes}`);
  }

  return lines.join('\n');
}

export const deliveryAddressService = {
  async revealDeliveryAddressForGift(
    rawGiftId: string,
    rawInput: unknown
  ): Promise<RevealedDeliveryAddress> {
    const giftId = giftIdParamSchema.parse(rawGiftId);
    revealDeliveryAddressRequestSchema.parse(rawInput);

    const gift = await giftRepository.findInternalGiftById(giftId);
    if (!gift || gift.status === 'HIDDEN') {
      throw new DomainError('GIFT_NOT_FOUND', 'Presente não encontrado.', 404);
    }

    if (gift.type !== 'EXTERNAL_LINK') {
      throw new DomainError(
        'ADDRESS_NOT_AVAILABLE_FOR_TYPE',
        'O endereço de entrega está disponível apenas para presentes de loja online.',
        400
      );
    }

    const giftList = await giftListRepository.findInternalListById(
      gift.giftListId
    );
    if (!giftList?.isActive) {
      throw new DomainError(
        'LIST_UNAVAILABLE',
        'Esta lista de presentes não está mais ativa.',
        404
      );
    }

    const addressId =
      gift.deliveryAddressId ?? giftList.defaultDeliveryAddressId;
    if (!addressId) {
      throw new DomainError(
        'ADDRESS_NOT_CONFIGURED',
        'Endereço de entrega não configurado para este presente.',
        404
      );
    }

    const address = await deliveryAddressRepository.findById(addressId);
    if (!address) {
      throw new DomainError(
        'ADDRESS_NOT_FOUND',
        'Endereço de entrega não encontrado.',
        404
      );
    }

    return {
      label: address.label,
      recipientName: address.recipientName,
      street: address.street,
      number: address.number,
      complement: address.complement,
      neighborhood: address.neighborhood,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      referenceNotes: address.referenceNotes,
      formattedText: formatDeliveryAddressText(address),
    };
  },
};
