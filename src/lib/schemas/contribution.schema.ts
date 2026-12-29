import { z } from 'zod';

import { CONTRIBUTION_STATUSES } from '@/types/domain';

export const contributionStatusSchema = z.enum(CONTRIBUTION_STATUSES, {
  errorMap: () => ({ message: 'Status de contribuição inválido.' }),
});

export const createContributionSchema = z.object({
  guestName: z
    .string({ required_error: 'Informe seu nome.' })
    .trim()
    .min(2, 'Informe seu nome com pelo menos 2 caracteres.')
    .max(100, 'O nome deve ter no máximo 100 caracteres.'),
  guestContact: z
    .string()
    .trim()
    .max(120, 'O contato deve ter no máximo 120 caracteres.')
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  guestMessage: z
    .string()
    .trim()
    .max(600, 'O recado deve ter no máximo 600 caracteres.')
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  isMessagePublic: z.boolean().default(true),
  amountCents: z
    .number({ invalid_type_error: 'Informe um valor válido.' })
    .int('O valor deve ser inteiro em centavos.')
    .positive('O valor deve ser maior que zero.')
    .max(100_000_000, 'O valor excede o limite permitido.')
    .optional(),
  quantity: z
    .number({ invalid_type_error: 'Informe uma quantidade válida.' })
    .int('A quantidade deve ser inteira.')
    .min(1, 'A quantidade mínima é 1.')
    .max(100, 'A quantidade máxima por reserva é 100.')
    .default(1),
  pixTxid: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]{4,25}$/, 'Identificador Pix (txid) inválido.')
    .optional(),
  website: z.string().max(200).optional(),
});

export type CreateContributionInput = z.infer<typeof createContributionSchema>;
