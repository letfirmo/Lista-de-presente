import { z } from 'zod';

export const revealDeliveryAddressRequestSchema = z.object({
  confirmationIntent: z.literal(true, {
    errorMap: () => ({
      message: 'Confirme a visualização para exibir o endereço de entrega.',
    }),
  }),
});

export const deliveryAddressInputSchema = z.object({
  label: z
    .string()
    .trim()
    .min(2, 'O rótulo deve ter pelo menos 2 caracteres.')
    .max(80, 'O rótulo deve ter no máximo 80 caracteres.'),
  recipientName: z
    .string()
    .trim()
    .min(2, 'O nome do destinatário deve ter pelo menos 2 caracteres.')
    .max(120, 'O nome do destinatário deve ter no máximo 120 caracteres.'),
  street: z
    .string()
    .trim()
    .min(2, 'Informe o logradouro.')
    .max(160, 'Logradouro muito longo.'),
  number: z
    .string()
    .trim()
    .min(1, 'Informe o número.')
    .max(20, 'Número muito longo.'),
  complement: z
    .string()
    .trim()
    .max(100, 'Complemento muito longo.')
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
  neighborhood: z
    .string()
    .trim()
    .min(2, 'Informe o bairro.')
    .max(100, 'Bairro muito longo.'),
  city: z
    .string()
    .trim()
    .min(2, 'Informe a cidade.')
    .max(100, 'Cidade muito longa.'),
  state: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, 'Informe a sigla do estado com 2 letras (ex.: SP).'),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}-?\d{3}$/, 'Informe um CEP válido (ex.: 01310-100).'),
  referenceNotes: z
    .string()
    .trim()
    .max(240, 'Observações muito longas.')
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
  isDefault: z.boolean().default(false),
});

export type RevealDeliveryAddressRequestInput = z.infer<
  typeof revealDeliveryAddressRequestSchema
>;
export type DeliveryAddressInput = z.infer<typeof deliveryAddressInputSchema>;
