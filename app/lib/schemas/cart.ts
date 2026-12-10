import { z } from 'zod';

export const addToCartSchema = z.object({
  productId: z.string().min(1, 'Не указан товар'),
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1, 'Минимум 1').max(99, 'Максимум 99'),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
