export const GIFT_TYPES = [
  'CASH_PIX',
  'EXTERNAL_LINK',
  'CROWDFUNDING',
  'FREE_GIFT',
] as const;

export type GiftType = (typeof GIFT_TYPES)[number];

export const GIFT_STATUSES = [
  'AVAILABLE',
  'PARTIALLY_FUNDED',
  'RESERVED',
  'COMPLETED',
  'HIDDEN',
] as const;

export type GiftStatus = (typeof GIFT_STATUSES)[number];

export type GiftStatusFilter =
  | 'ALL'
  | 'AVAILABLE'
  | 'PARTIALLY_FUNDED'
  | 'UNAVAILABLE';

export type GiftTypeFilter = 'ALL' | GiftType;

export const CONTRIBUTION_STATUSES = [
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'CANCELLED',
] as const;

export type ContributionStatus = (typeof CONTRIBUTION_STATUSES)[number];

export const PIX_KEY_TYPES = ['CPF', 'CNPJ', 'EMAIL', 'PHONE', 'EVP'] as const;

export type PixKeyType = (typeof PIX_KEY_TYPES)[number];

export interface PublicGiftList {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  eventDate: string | null;
  coverImageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GiftList extends PublicGiftList {
  ownerId: string;
  pixKeyType: PixKeyType;
  pixKey: string;
  pixRecipientName: string;
  pixRecipientCity: string;
  defaultDeliveryAddressId: string | null;
}

export interface PublicGift {
  id: string;
  giftListId: string;
  type: GiftType;
  status: GiftStatus;
  title: string;
  description: string | null;
  category: string | null;
  imageUrl: string | null;
  priceCents: number | null;
  targetAmountCents: number | null;
  collectedAmountCents: number;
  minContributionCents: number | null;
  allowOverfunding: boolean;
  externalUrl: string | null;
  quantityTotal: number;
  quantityClaimed: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Gift extends PublicGift {
  deliveryAddressId: string | null;
}

export interface DeliveryAddress {
  id: string;
  ownerId: string;
  label: string;
  recipientName: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  referenceNotes: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RevealedDeliveryAddress {
  label: string;
  recipientName: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  referenceNotes: string | null;
  formattedText: string;
}

export interface Contribution {
  id: string;
  giftListId: string;
  giftId: string;
  guestName: string;
  guestContact: string | null;
  guestMessage: string | null;
  isMessagePublic: boolean;
  amountCents: number | null;
  quantity: number;
  pixTxid: string | null;
  status: ContributionStatus;
  confirmedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContributionReceipt {
  id: string;
  giftId: string;
  status: ContributionStatus;
  amountCents: number | null;
  quantity: number;
  pixTxid: string | null;
  createdAt: string;
}

export interface PublicGuestMessage {
  id: string;
  giftListId: string;
  giftId: string;
  giftTitle: string;
  guestName: string;
  guestMessage: string;
  createdAt: string;
}

export interface PixPayloadResult {
  giftId: string;
  giftTitle: string;
  brCode: string;
  txid: string;
  amountCents: number;
  recipientName: string;
  recipientCity: string;
}

export interface PublicGiftListPageData {
  giftList: PublicGiftList;
  gifts: PublicGift[];
  messages: PublicGuestMessage[];
  categories: string[];
}
