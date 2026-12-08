'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Button from '@/app/components/Button';
import Input from '@/app/components/Input';
import Textarea from '@/app/components/Textarea';
import FormPage from '@/app/components/FormPage';
import { useAlert } from '@/app/components/Alert';
import { productSchema } from '@/app/lib/schemas/product';
import type { ProductInput, ProductOutput } from '@/app/lib/schemas/product';

export default function ProductForm() {
  const router = useRouter();
  const { show } = useAlert();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput, unknown, ProductOutput>({
    resolver: zodResolver(productSchema),
  });

  const onSubmit = async (data: ProductOutput) => {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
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
    <FormPage title="Новый товар" onSubmit={handleSubmit(onSubmit)}>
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
        placeholder="Укажите цену"
        error={errors.price?.message}
        {...register('price')}
      />
      <Button type="submit" disabled={isSubmitting}>
        Создать
      </Button>
    </FormPage>
  );
}
