import { z } from 'zod';

import { GIFT_STATUSES, GIFT_TYPES } from '@/types/domain';

export const giftTypeSchema = z.enum(GIFT_TYPES, {
  errorMap: () => ({ message: 'Tipo de presente inválido.' }),
});

export const giftStatusSchema = z.enum(GIFT_STATUSES, {
  errorMap: () => ({ message: 'Status de presente inválido.' }),
});

export const giftIdParamSchema = z
  .string({ required_error: 'Identificador do presente é obrigatório.' })
  .uuid('Identificador do presente inválido.');

export const listSlugParamSchema = z
  .string()
  .trim()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'O slug deve conter apenas letras minúsculas, números e hífens.'
  );

export const giftInputSchema = z
  .object({
    giftListId: z.string().uuid('Lista inválida.'),
    type: giftTypeSchema,
    status: giftStatusSchema.default('AVAILABLE'),
    title: z
      .string()
      .trim()
      .min(2, 'O título deve ter pelo menos 2 caracteres.')
      .max(140, 'O título deve ter no máximo 140 caracteres.'),
    description: z
      .string()
      .trim()
      .max(800, 'A descrição deve ter no máximo 800 caracteres.')
      .nullable()
      .optional(),
    category: z
      .string()
      .trim()
      .max(60, 'A categoria deve ter no máximo 60 caracteres.')
      .nullable()
      .optional(),
    imageUrl: z
      .string()
      .trim()
      .url('Informe uma URL de imagem válida.')
      .nullable()
      .optional(),
    priceCents: z
      .number()
      .int('O valor deve ser inteiro em centavos.')
      .positive('O valor deve ser maior que zero.')
      .max(100_000_000, 'O valor excede o limite permitido.')
      .nullable()
      .optional(),
    targetAmountCents: z
      .number()
      .int('A meta deve ser inteira em centavos.')
      .positive('A meta deve ser maior que zero.')
      .max(100_000_000, 'O valor excede o limite permitido.')
      .nullable()
      .optional(),
    minContributionCents: z
      .number()
      .int('A contribuição mínima deve ser inteira em centavos.')
      .positive('A contribuição mínima deve ser maior que zero.')
      .max(100_000_000, 'O valor excede o limite permitido.')
      .nullable()
      .optional(),
    allowOverfunding: z.boolean().default(false),
    externalUrl: z
      .string()
      .trim()
      .url('Informe um link externo válido.')
      .refine((value) => /^https?:\/\//i.test(value), {
        message: 'O link deve começar com http:// ou https://.',
      })
      .nullable()
      .optional(),
    deliveryAddressId: z.string().uuid('Endereço inválido.').nullable().optional(),
    quantityTotal: z
      .number()
      .int('A quantidade deve ser um número inteiro.')
      .min(1, 'A quantidade mínima é 1.')
      .max(500, 'Quantidade máxima excedida.')
      .default(1),
    sortOrder: z.number().int().default(0),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'CASH_PIX' && !data.priceCents) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['priceCents'],
        message: 'Presentes via Pix exigem um valor definido.',
      });
    }

    if (data.type === 'EXTERNAL_LINK' && !data.externalUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['externalUrl'],
        message: 'Presentes de loja online exigem um link externo.',
      });
    }

    if (data.type === 'CROWDFUNDING' && !data.targetAmountCents) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['targetAmountCents'],
        message: 'Vaquinhas exigem um valor de meta.',
      });
    }

    if (
      data.type === 'CROWDFUNDING' &&
      data.minContributionCents &&
      data.targetAmountCents &&
      data.minContributionCents > data.targetAmountCents
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minContributionCents'],
        message: 'A contribuição mínima não pode ser maior que a meta.',
      });
    }
  });

export type GiftInput = z.infer<typeof giftInputSchema>;
