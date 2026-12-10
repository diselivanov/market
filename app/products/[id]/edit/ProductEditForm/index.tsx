'use client';

import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Button from '@/app/components/Button';
import Input from '@/app/components/Input';
import Textarea from '@/app/components/Textarea';
import FormPage from '@/app/components/FormPage';
import ImageUploader from '@/app/components/ImageUploader';
import type { UploaderImage } from '@/app/components/ImageUploader';
import { useAlert } from '@/app/components/Alert';
import { productSchema } from '@/app/lib/schemas/product';
import type { ProductInput, ProductOutput } from '@/app/lib/schemas/product';

type Props = {
  product: {
    id: string;
    title: string;
    description: string | null;
    price: number;
    images: { id: string; url: string }[];
  };
};

type FormValues = Omit<ProductInput, 'images'> & { images: UploaderImage[] };
type SubmitValues = Omit<ProductOutput, 'images'> & { images: UploaderImage[] };

export default function ProductEditForm({ product }: Props) {
  const router = useRouter();
  const { show } = useAlert();

  const defaultImages: UploaderImage[] = product.images.map((img) => ({
    kind: 'url',
    id: img.id,
    url: img.url,
  }));

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues, unknown, SubmitValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: product.title,
      description: product.description ?? '',
      price: product.price,
      images: defaultImages,
    },
  });

  const onSubmit = async (data: SubmitValues) => {
    const form = new FormData();
    form.append('title', data.title);
    if (data.description) form.append('description', data.description);
    form.append('price', String(data.price));

    const keepIds: string[] = [];
    for (const img of data.images) {
      if (img.kind === 'file') form.append('images', img.file);
      else keepIds.push(img.id);
    }
    form.append('keepImageIds', keepIds.join(','));

    const res = await fetch(`/api/products/${product.id}`, {
      method: 'PUT',
      body: form,
    });

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка сохранения');
      return;
    }

    show('Товар обновлён');
    router.push(`/products/${product.id}`);
    router.refresh();
  };

  return (
    <FormPage
      title="Редактировать товар"
      width="md"
      onSubmit={handleSubmit(onSubmit)}
    >
      <Input
        label="Название"
        error={errors.title?.message}
        {...register('title')}
      />
      <Textarea
        label="Описание"
        error={errors.description?.message}
        {...register('description')}
      />
      <Input
        label="Цена"
        type="number"
        error={errors.price?.message}
        {...register('price')}
      />
      <Controller
        control={control}
        name="images"
        render={({ field }) => (
          <ImageUploader value={field.value} onChange={field.onChange} />
        )}
      />
      {errors.images?.message && (
        <span style={{ color: 'var(--danger)', fontSize: 'var(--fs-xs)' }}>
          {errors.images.message}
        </span>
      )}
      <Button type="submit" disabled={isSubmitting}>
        Сохранить
      </Button>
    </FormPage>
  );
}
