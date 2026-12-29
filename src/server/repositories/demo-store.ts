import { DomainError } from '@/server/errors';
import type {
  Contribution,
  DeliveryAddress,
  Gift,
  GiftList,
  PublicGift,
  PublicGiftList,
  PublicGuestMessage,
} from '@/types/domain';

const DEMO_OWNER_ID = '00000000-0000-4000-8000-000000000001';
const DEMO_ADDRESS_ID = '11111111-1111-4111-8111-111111111101';
const DEMO_LIST_ID = '22222222-2222-4222-8222-222222222201';

const initialAddresses: DeliveryAddress[] = [
  {
    id: DEMO_ADDRESS_ID,
    ownerId: DEMO_OWNER_ID,
    label: 'Apartamento Marina & Lucas',
    recipientName: 'Marina Silva ou Lucas Souza',
    street: 'Rua das Palmeiras',
    number: '420',
    complement: 'Apto 84, Bloco B',
    neighborhood: 'Vila Madalena',
    city: 'São Paulo',
    state: 'SP',
    postalCode: '05442-000',
    referenceNotes: 'Portaria 24h — pode deixar com o zelador.',
    isDefault: true,
    createdAt: '2026-10-01T12:00:00.000Z',
    updatedAt: '2026-10-01T12:00:00.000Z',
  },
];

const initialLists: GiftList[] = [
  {
    id: DEMO_LIST_ID,
    ownerId: DEMO_OWNER_ID,
    slug: 'cha-de-casa-nova',
    title: 'Chá de Casa Nova — Marina & Lucas',
    subtitle: 'Nosso novo lar está ganhando forma com muito carinho',
    description:
      'Criamos esta lista sem taxas para facilitar quem quiser nos presentear. Escolha um item via Pix direto, loja online, contribuição na vaquinha ou presente livre.',
    eventDate: '2027-01-24',
    coverImageUrl: null,
    pixKeyType: 'EMAIL',
    pixKey: 'marina.lucas.demo@exemplo.com.br',
    pixRecipientName: 'MARINA SILVA',
    pixRecipientCity: 'SAO PAULO',
    defaultDeliveryAddressId: DEMO_ADDRESS_ID,
    isActive: true,
    createdAt: '2026-10-01T12:00:00.000Z',
    updatedAt: '2026-10-01T12:00:00.000Z',
  },
];

const initialGifts: Gift[] = [
  {
    id: '33333333-3333-4333-8333-333333333301',
    giftListId: DEMO_LIST_ID,
    type: 'CASH_PIX',
    status: 'AVAILABLE',
    title: 'Jantar especial na primeira noite',
    description:
      'Ajude a comemorar a primeira noite no apartamento novo com um jantar inesquecível.',
    category: 'Experiências',
    imageUrl: null,
    priceCents: 18000,
    targetAmountCents: null,
    collectedAmountCents: 0,
    minContributionCents: null,
    allowOverfunding: false,
    externalUrl: null,
    deliveryAddressId: null,
    quantityTotal: 1,
    quantityClaimed: 0,
    sortOrder: 1,
    createdAt: '2026-10-02T12:00:00.000Z',
    updatedAt: '2026-10-02T12:00:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333302',
    giftListId: DEMO_LIST_ID,
    type: 'CROWDFUNDING',
    status: 'PARTIALLY_FUNDED',
    title: 'Geladeira Frost Free Inverse',
    description:
      'Nosso grande sonho para a cozinha! Você pode contribuir com qualquer valor a partir de R$ 50,00.',
    category: 'Cozinha',
    imageUrl: null,
    priceCents: null,
    targetAmountCents: 420000,
    collectedAmountCents: 165000,
    minContributionCents: 5000,
    allowOverfunding: false,
    externalUrl: null,
    deliveryAddressId: null,
    quantityTotal: 1,
    quantityClaimed: 0,
    sortOrder: 2,
    createdAt: '2026-10-02T12:05:00.000Z',
    updatedAt: '2026-10-05T14:20:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333303',
    giftListId: DEMO_LIST_ID,
    type: 'EXTERNAL_LINK',
    status: 'AVAILABLE',
    title: 'Cafeteira de Prensa Francesa 600ml',
    description:
      'Ideal para os cafés da manhã de domingo. Clique em "Ver endereço de entrega" para enviar direto para nossa casa.',
    category: 'Cozinha',
    imageUrl: null,
    priceCents: 14990,
    targetAmountCents: null,
    collectedAmountCents: 0,
    minContributionCents: null,
    allowOverfunding: false,
    externalUrl: 'https://www.amazon.com.br',
    deliveryAddressId: DEMO_ADDRESS_ID,
    quantityTotal: 1,
    quantityClaimed: 0,
    sortOrder: 3,
    createdAt: '2026-10-02T12:10:00.000Z',
    updatedAt: '2026-10-02T12:10:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333304',
    giftListId: DEMO_LIST_ID,
    type: 'FREE_GIFT',
    status: 'AVAILABLE',
    title: 'Jogo de taças para vinho (6 peças)',
    description:
      'Escolha a marca e o modelo que preferir! É só reservar aqui para ninguém comprar repetido.',
    category: 'Cozinha',
    imageUrl: null,
    priceCents: 16000,
    targetAmountCents: null,
    collectedAmountCents: 0,
    minContributionCents: null,
    allowOverfunding: false,
    externalUrl: null,
    deliveryAddressId: null,
    quantityTotal: 2,
    quantityClaimed: 1,
    sortOrder: 4,
    createdAt: '2026-10-02T12:15:00.000Z',
    updatedAt: '2026-10-02T12:15:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333305',
    giftListId: DEMO_LIST_ID,
    type: 'CASH_PIX',
    status: 'AVAILABLE',
    title: 'Cota para kit de plantas da sala',
    description:
      'Para deixar a sala mais viva e aconchegante com folhagens e vasos de cerâmica.',
    category: 'Sala',
    imageUrl: null,
    priceCents: 9500,
    targetAmountCents: null,
    collectedAmountCents: 0,
    minContributionCents: null,
    allowOverfunding: false,
    externalUrl: null,
    deliveryAddressId: null,
    quantityTotal: 4,
    quantityClaimed: 1,
    sortOrder: 5,
    createdAt: '2026-10-02T12:20:00.000Z',
    updatedAt: '2026-10-02T12:20:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333306',
    giftListId: DEMO_LIST_ID,
    type: 'CROWDFUNDING',
    status: 'AVAILABLE',
    title: 'Sofá retrátil 3 lugares em linho',
    description:
      'O lugar oficial de maratonar séries com os amigos! Contribua com o valor que sentir no coração.',
    category: 'Sala',
    imageUrl: null,
    priceCents: null,
    targetAmountCents: 280000,
    collectedAmountCents: 0,
    minContributionCents: 4000,
    allowOverfunding: false,
    externalUrl: null,
    deliveryAddressId: null,
    quantityTotal: 1,
    quantityClaimed: 0,
    sortOrder: 6,
    createdAt: '2026-10-02T12:25:00.000Z',
    updatedAt: '2026-10-02T12:25:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333307',
    giftListId: DEMO_LIST_ID,
    type: 'EXTERNAL_LINK',
    status: 'AVAILABLE',
    title: 'Jogo de lençol 400 fios Queen',
    description:
      'Toque macio em algodão egípcio, em tom neutro (branco, areia ou cinza claro).',
    category: 'Quarto',
    imageUrl: null,
    priceCents: 32900,
    targetAmountCents: null,
    collectedAmountCents: 0,
    minContributionCents: null,
    allowOverfunding: false,
    externalUrl: 'https://www.tokstok.com.br',
    deliveryAddressId: null,
    quantityTotal: 1,
    quantityClaimed: 0,
    sortOrder: 7,
    createdAt: '2026-10-02T12:30:00.000Z',
    updatedAt: '2026-10-02T12:30:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333308',
    giftListId: DEMO_LIST_ID,
    type: 'FREE_GIFT',
    status: 'RESERVED',
    title: 'Kit de toalhas de banho (4 peças)',
    description:
      'Toalhas felpudas em cores claras para o banheiro principal.',
    category: 'Quarto',
    imageUrl: null,
    priceCents: 18000,
    targetAmountCents: null,
    collectedAmountCents: 0,
    minContributionCents: null,
    allowOverfunding: false,
    externalUrl: null,
    deliveryAddressId: null,
    quantityTotal: 1,
    quantityClaimed: 1,
    sortOrder: 8,
    createdAt: '2026-10-02T12:35:00.000Z',
    updatedAt: '2026-10-03T18:00:00.000Z',
  },
];

const initialMessages: PublicGuestMessage[] = [
  {
    id: '44444444-4444-4444-8444-444444444401',
    giftListId: DEMO_LIST_ID,
    giftId: '33333333-3333-4333-8333-333333333302',
    giftTitle: 'Geladeira Frost Free Inverse',
    guestName: 'Tia Helena',
    guestMessage:
      'Que esse novo lar seja repleto de saúde, risadas e muitas receitas deliciosas!',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '44444444-4444-4444-8444-444444444402',
    giftListId: DEMO_LIST_ID,
    giftId: '33333333-3333-4333-8333-333333333308',
    giftTitle: 'Kit de toalhas de banho (4 peças)',
    guestName: 'Camila & Rafa',
    guestMessage:
      'Mal podemos esperar para conhecer o apê novo e brindar com vocês!',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '44444444-4444-4444-8444-444444444403',
    giftListId: DEMO_LIST_ID,
    giftId: '33333333-3333-4333-8333-333333333305',
    giftTitle: 'Cota para kit de plantas da sala',
    guestName: 'Bruno Mendes',
    guestMessage:
      'Garantindo o verdinho da sala! Muitas felicidades nessa nova fase.',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];

interface DemoStoreState {
  addresses: DeliveryAddress[];
  lists: GiftList[];
  gifts: Gift[];
  contributions: Contribution[];
  messages: PublicGuestMessage[];
}

const globalForDemo = globalThis as typeof globalThis & {
  __siteListasDemoStore?: DemoStoreState;
};

function getStore(): DemoStoreState {
  if (!globalForDemo.__siteListasDemoStore) {
    globalForDemo.__siteListasDemoStore = {
      addresses: structuredClone(initialAddresses),
      lists: structuredClone(initialLists),
      gifts: structuredClone(initialGifts),
      contributions: [],
      messages: structuredClone(initialMessages),
    };
  }
  return globalForDemo.__siteListasDemoStore;
}

export function toPublicGiftList(list: GiftList): PublicGiftList {
  return {
    id: list.id,
    slug: list.slug,
    title: list.title,
    subtitle: list.subtitle,
    description: list.description,
    eventDate: list.eventDate,
    coverImageUrl: list.coverImageUrl,
    isActive: list.isActive,
    createdAt: list.createdAt,
    updatedAt: list.updatedAt,
  };
}

export function toPublicGift(gift: Gift): PublicGift {
  return {
    id: gift.id,
    giftListId: gift.giftListId,
    type: gift.type,
    status: gift.status,
    title: gift.title,
    description: gift.description,
    category: gift.category,
    imageUrl: gift.imageUrl,
    priceCents: gift.priceCents,
    targetAmountCents: gift.targetAmountCents,
    collectedAmountCents: gift.collectedAmountCents,
    minContributionCents: gift.minContributionCents,
    allowOverfunding: gift.allowOverfunding,
    externalUrl: gift.externalUrl,
    quantityTotal: gift.quantityTotal,
    quantityClaimed: gift.quantityClaimed,
    sortOrder: gift.sortOrder,
    createdAt: gift.createdAt,
    updatedAt: gift.updatedAt,
  };
}

export const demoStore = {
  getActivePublicLists(): PublicGiftList[] {
    return getStore()
      .lists.filter((list) => list.isActive)
      .map(toPublicGiftList);
  },

  getActivePublicListBySlug(slug: string): PublicGiftList | null {
    const found = getStore().lists.find(
      (list) => list.isActive && list.slug === slug
    );
    return found ? toPublicGiftList(found) : null;
  },

  getInternalListById(id: string): GiftList | null {
    const found = getStore().lists.find((list) => list.id === id);
    return found ? structuredClone(found) : null;
  },

  getPublicGiftsByListId(giftListId: string): PublicGift[] {
    return getStore()
      .gifts.filter(
        (gift) => gift.giftListId === giftListId && gift.status !== 'HIDDEN'
      )
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(toPublicGift);
  },

  getPublicGiftById(giftId: string): PublicGift | null {
    const store = getStore();
    const gift = store.gifts.find(
      (item) => item.id === giftId && item.status !== 'HIDDEN'
    );
    if (!gift) {
      return null;
    }
    const list = store.lists.find(
      (entry) => entry.id === gift.giftListId && entry.isActive
    );
    return list ? toPublicGift(gift) : null;
  },

  getInternalGiftById(giftId: string): Gift | null {
    const gift = getStore().gifts.find((item) => item.id === giftId);
    return gift ? structuredClone(gift) : null;
  },

  getAddressById(addressId: string): DeliveryAddress | null {
    const address = getStore().addresses.find((item) => item.id === addressId);
    return address ? structuredClone(address) : null;
  },

  getPublicMessagesByListId(giftListId: string, limit = 50): PublicGuestMessage[] {
    return getStore()
      .messages.filter((message) => message.giftListId === giftListId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit)
      .map((message) => structuredClone(message));
  },

  claimOrContribute(params: {
    giftId: string;
    guestName: string;
    guestContact?: string;
    guestMessage?: string;
    isMessagePublic: boolean;
    amountCents?: number;
    quantity: number;
    pixTxid?: string;
  }): Contribution {
    const store = getStore();
    const gift = store.gifts.find((item) => item.id === params.giftId);
    if (!gift) {
      throw new DomainError('GIFT_NOT_FOUND', 'Presente não encontrado.', 404);
    }

    const list = store.lists.find((item) => item.id === gift.giftListId);
    if (!list?.isActive || gift.status === 'HIDDEN') {
      throw new DomainError(
        'GIFT_UNAVAILABLE',
        'Este presente não está mais disponível.',
        400
      );
    }

    if (
      params.pixTxid &&
      store.contributions.some((item) => item.pixTxid === params.pixTxid)
    ) {
      throw new DomainError(
        'DUPLICATE_PIX_TXID',
        'Este pagamento Pix já foi registrado anteriormente.',
        409
      );
    }

    const now = new Date().toISOString();
    let contribution: Contribution;

    if (gift.type === 'CROWDFUNDING') {
      if (!params.amountCents || params.amountCents <= 0) {
        throw new DomainError(
          'INVALID_AMOUNT',
          'Informe um valor válido para contribuir na vaquinha.',
          400
        );
      }

      if (
        gift.minContributionCents &&
        params.amountCents < gift.minContributionCents
      ) {
        throw new DomainError(
          'AMOUNT_BELOW_MINIMUM',
          'O valor informado está abaixo da contribuição mínima permitida.',
          400
        );
      }

      if (
        !gift.allowOverfunding &&
        gift.targetAmountCents !== null &&
        gift.collectedAmountCents + params.amountCents > gift.targetAmountCents
      ) {
        throw new DomainError(
          'EXCEEDS_CROWDFUNDING_TARGET',
          'O valor informado ultrapassa o saldo restante da meta.',
          409
        );
      }

      gift.collectedAmountCents += params.amountCents;
      gift.status =
        gift.targetAmountCents !== null &&
        gift.collectedAmountCents >= gift.targetAmountCents
          ? 'COMPLETED'
          : 'PARTIALLY_FUNDED';
      gift.updatedAt = now;

      contribution = {
        id: globalThis.crypto.randomUUID(),
        giftListId: gift.giftListId,
        giftId: gift.id,
        guestName: params.guestName.trim(),
        guestContact: params.guestContact?.trim() || null,
        guestMessage: params.guestMessage?.trim() || null,
        isMessagePublic: params.isMessagePublic,
        amountCents: params.amountCents,
        quantity: 1,
        pixTxid: params.pixTxid ?? null,
        status: 'PENDING_CONFIRMATION',
        confirmedAt: null,
        cancelledAt: null,
        createdAt: now,
        updatedAt: now,
      };
    } else {
      if (
        gift.status === 'RESERVED' ||
        gift.status === 'COMPLETED' ||
        gift.quantityClaimed + params.quantity > gift.quantityTotal
      ) {
        throw new DomainError(
          'GIFT_ALREADY_RESERVED',
          'Que pena! Alguém acabou de reservar este presente antes de você.',
          409
        );
      }

      const isPix = gift.type === 'CASH_PIX';
      const initialStatus = isPix ? 'PENDING_CONFIRMATION' : 'CONFIRMED';

      gift.quantityClaimed += params.quantity;
      gift.status =
        gift.quantityClaimed >= gift.quantityTotal ? 'RESERVED' : 'AVAILABLE';
      gift.updatedAt = now;

      contribution = {
        id: globalThis.crypto.randomUUID(),
        giftListId: gift.giftListId,
        giftId: gift.id,
        guestName: params.guestName.trim(),
        guestContact: params.guestContact?.trim() || null,
        guestMessage: params.guestMessage?.trim() || null,
        isMessagePublic: params.isMessagePublic,
        amountCents:
          isPix && gift.priceCents !== null
            ? gift.priceCents * params.quantity
            : null,
        quantity: params.quantity,
        pixTxid: params.pixTxid ?? null,
        status: initialStatus,
        confirmedAt: initialStatus === 'CONFIRMED' ? now : null,
        cancelledAt: null,
        createdAt: now,
        updatedAt: now,
      };
    }

    store.contributions.push(contribution);

    if (contribution.isMessagePublic && contribution.guestMessage) {
      store.messages.unshift({
        id: contribution.id,
        giftListId: contribution.giftListId,
        giftId: contribution.giftId,
        giftTitle: gift.title,
        guestName: contribution.guestName,
        guestMessage: contribution.guestMessage,
        createdAt: contribution.createdAt,
      });
    }

    return structuredClone(contribution);
  },
};
