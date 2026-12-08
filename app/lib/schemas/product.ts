import { z } from 'zod';

export const productSchema = z.object({
  title: z.string().trim().min(1, 'Введите название'),
  description: z.string().trim().optional(),
  price: z.coerce.number().int().min(0, 'Цена не может быть отрицательной'),
  images: z
    .array(z.any())
    .min(1, 'Добавьте минимум 1 фото')
    .max(10, 'Максимум 10 фото'),
});

export type ProductInput = z.input<typeof productSchema>;
export type ProductOutput = z.output<typeof productSchema>;

export const MAX_IMAGES = 10;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
