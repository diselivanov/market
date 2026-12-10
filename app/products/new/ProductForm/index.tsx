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

type FormValues = Omit<ProductInput, 'images'> & { images: UploaderImage[] };
type SubmitValues = Omit<ProductOutput, 'images'> & { images: UploaderImage[] };

export default function ProductForm() {
  const router = useRouter();
  const { show } = useAlert();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues, unknown, SubmitValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { images: [] },
  });

  const onSubmit = async (data: SubmitValues) => {
    const form = new FormData();
    form.append('title', data.title);
    if (data.description) form.append('description', data.description);
    form.append('price', String(data.price));

    for (const img of data.images) {
      if (img.kind === 'file') form.append('images', img.file);
    }

    const res = await fetch('/api/products', {
      method: 'POST',
      body: form,
    });

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка создания');
      return;
    }

    show('Товар создан');
    router.push('/');
    router.refresh();
  };

  return (
    <FormPage width="md" title="Новый товар" onSubmit={handleSubmit(onSubmit)}>
      <Input
        label="Название"
        placeholder="Например, Кружка"
        error={errors.title?.message}
        {...register('title')}
      />
      <Textarea
        label="Описание"
        placeholder="Описание товара"
        error={errors.description?.message}
        {...register('description')}
      />
      <Input
        label="Цена"
        type="number"
        placeholder="0"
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
        Создать
      </Button>
    </FormPage>
  );
}
