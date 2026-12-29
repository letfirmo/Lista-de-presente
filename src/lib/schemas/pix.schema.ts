import { z } from 'zod';

import { PIX_KEY_TYPES } from '@/types/domain';

export const pixKeyTypeSchema = z.enum(PIX_KEY_TYPES, {
  errorMap: () => ({ message: 'Selecione um tipo de chave Pix válido.' }),
});

export const pixPayloadRequestSchema = z.object({
  giftId: z
    .string({ required_error: 'Identificador do presente é obrigatório.' })
    .uuid('Identificador do presente inválido.'),
  amountCents: z
    .number({ invalid_type_error: 'Informe um valor válido em centavos.' })
    .int('O valor deve ser um número inteiro em centavos.')
    .positive('O valor deve ser maior que zero.')
    .max(100_000_000, 'O valor excede o limite permitido.')
    .optional(),
  quantity: z
    .number({ invalid_type_error: 'Informe uma quantidade válida.' })
    .int('A quantidade deve ser um número inteiro.')
    .min(1, 'A quantidade mínima é 1.')
    .max(100, 'A quantidade máxima por reserva é 100.')
    .default(1),
});

export type PixPayloadRequestInput = z.infer<typeof pixPayloadRequestSchema>;
