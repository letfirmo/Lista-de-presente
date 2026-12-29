import { formatCentsToDecimalString } from '@/lib/formatters/currency';
import type { PixKeyType } from '@/types/domain';

const PAYLOAD_FORMAT_INDICATOR = '01';
const PIX_GUI = 'br.gov.bcb.pix';
const MERCHANT_CATEGORY_CODE = '0000';
const TRANSACTION_CURRENCY_BRL = '986';
const COUNTRY_CODE_BR = 'BR';
const MAX_MERCHANT_ACCOUNT_VALUE_LENGTH = 99;
const MAX_MERCHANT_NAME_LENGTH = 25;
const MAX_MERCHANT_CITY_LENGTH = 15;
const MAX_TXID_LENGTH = 25;

export interface GeneratePixBrCodeInput {
  pixKey: string;
  pixKeyType: PixKeyType;
  recipientName: string;
  recipientCity: string;
  amountCents?: number;
  txid?: string;
  description?: string;
}

export function formatEmvField(tag: string, value: string): string {
  if (tag.length !== 2) {
    throw new Error(`Invalid EMV tag "${tag}": expected exactly 2 characters.`);
  }

  if (value.length > 99) {
    throw new Error(
      `EMV field "${tag}" value length (${value.length}) exceeds maximum of 99.`
    );
  }

  const length = value.length.toString().padStart(2, '0');
  return `${tag}${length}${value}`;
}

export function normalizeAsciiText(
  value: string,
  maxLength: number,
  uppercase = true
): string {
  const withoutDiacritics = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const cased = uppercase ? withoutDiacritics.toUpperCase() : withoutDiacritics;
  return cased.slice(0, maxLength).trim();
}

export function normalizePixKey(pixKey: string, pixKeyType: PixKeyType): string {
  const trimmed = pixKey.trim();

  switch (pixKeyType) {
    case 'CPF': {
      const digits = trimmed.replace(/\D/g, '');
      if (digits.length !== 11) {
        throw new Error('Chave Pix CPF inválida: informe 11 dígitos.');
      }
      return digits;
    }
    case 'CNPJ': {
      const digits = trimmed.replace(/\D/g, '');
      if (digits.length !== 14) {
        throw new Error('Chave Pix CNPJ inválida: informe 14 dígitos.');
      }
      return digits;
    }
    case 'PHONE': {
      const digits = trimmed.replace(/\D/g, '');
      if (trimmed.startsWith('+')) {
        if (digits.length < 10 || digits.length > 15) {
          throw new Error('Chave Pix telefone inválida.');
        }
        return `+${digits}`;
      }
      if (digits.length === 10 || digits.length === 11) {
        return `+55${digits}`;
      }
      if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
        return `+${digits}`;
      }
      throw new Error('Chave Pix telefone inválida: informe DDD + número.');
    }
    case 'EMAIL':
    case 'EVP':
      return trimmed.toLowerCase();
  }
}

export function normalizeTxid(txid?: string): string {
  if (!txid) {
    return '***';
  }

  const sanitized = txid
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, MAX_TXID_LENGTH);

  return sanitized.length > 0 ? sanitized : '***';
}

export function generatePixTxid(prefix = 'PRES'): string {
  const normalizedPrefix = prefix
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase()
    .slice(0, 6);

  const randomPart = globalThis.crypto
    .randomUUID()
    .replace(/-/g, '')
    .toUpperCase()
    .slice(0, Math.max(4, 16 - normalizedPrefix.length));

  return `${normalizedPrefix}${randomPart}`.slice(0, MAX_TXID_LENGTH);
}

export function calculateCrc16Ccitt(payload: string): string {
  let crc = 0xffff;

  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;

    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function verifyPixBrCodeCrc(brCode: string): boolean {
  const crcMarkerIndex = brCode.lastIndexOf('6304');
  if (crcMarkerIndex === -1 || crcMarkerIndex + 8 !== brCode.length) {
    return false;
  }

  const payloadWithoutChecksum = brCode.slice(0, crcMarkerIndex + 4);
  const providedChecksum = brCode.slice(crcMarkerIndex + 4).toUpperCase();
  const computedChecksum = calculateCrc16Ccitt(payloadWithoutChecksum);

  return providedChecksum === computedChecksum;
}

export function generatePixBrCode(input: GeneratePixBrCodeInput): string {
  const normalizedKey = normalizePixKey(input.pixKey, input.pixKeyType);
  const merchantName = normalizeAsciiText(
    input.recipientName,
    MAX_MERCHANT_NAME_LENGTH
  );
  const merchantCity = normalizeAsciiText(
    input.recipientCity,
    MAX_MERCHANT_CITY_LENGTH
  );

  if (!merchantName) {
    throw new Error('Nome do recebedor Pix é obrigatório.');
  }

  if (!merchantCity) {
    throw new Error('Cidade do recebedor Pix é obrigatória.');
  }

  const guiField = formatEmvField('00', PIX_GUI);
  const keyField = formatEmvField('01', normalizedKey);

  let merchantAccountValue = `${guiField}${keyField}`;

  if (input.description) {
    const remainingBudget =
      MAX_MERCHANT_ACCOUNT_VALUE_LENGTH - merchantAccountValue.length - 4;

    if (remainingBudget > 0) {
      const normalizedDescription = normalizeAsciiText(
        input.description,
        remainingBudget,
        false
      );

      if (normalizedDescription.length > 0) {
        merchantAccountValue += formatEmvField('02', normalizedDescription);
      }
    }
  }

  const txid = normalizeTxid(input.txid);
  const additionalDataField = formatEmvField('62', formatEmvField('05', txid));

  const fields: string[] = [
    formatEmvField('00', PAYLOAD_FORMAT_INDICATOR),
    formatEmvField('26', merchantAccountValue),
    formatEmvField('52', MERCHANT_CATEGORY_CODE),
    formatEmvField('53', TRANSACTION_CURRENCY_BRL),
  ];

  if (input.amountCents !== undefined) {
    if (!Number.isInteger(input.amountCents) || input.amountCents <= 0) {
      throw new Error('O valor Pix deve ser um inteiro positivo em centavos.');
    }

    fields.push(formatEmvField('54', formatCentsToDecimalString(input.amountCents)));
  }

  fields.push(
    formatEmvField('58', COUNTRY_CODE_BR),
    formatEmvField('59', merchantName),
    formatEmvField('60', merchantCity),
    additionalDataField,
    '6304'
  );

  const payloadWithoutChecksum = fields.join('');
  const crc = calculateCrc16Ccitt(payloadWithoutChecksum);

  return `${payloadWithoutChecksum}${crc}`;
}
