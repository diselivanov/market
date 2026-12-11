import type { Metadata } from 'next';
import { redirect, notFound } from 'next/navigation';
import { prisma } from '@/app/lib/prisma';
import { getCurrentUser } from '@/app/lib/auth/user';
import ProductEditForm from './ProductEditForm';

type Props = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: 'Редактировать товар',
};

export default async function EditProductPage({ params }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/');

  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: { images: { orderBy: { order: 'asc' } } },
  });

  if (!product) notFound();

  return (
    <ProductEditForm
      product={{
        id: product.id,
        title: product.title,
        description: product.description,
        price: product.price,
        images: product.images.map((img) => ({ id: img.id, url: img.url })),
      }}
    />
  );
}
