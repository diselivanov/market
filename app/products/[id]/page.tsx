import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/app/lib/prisma';
import { getCurrentUser } from '@/app/lib/auth/user';
import ProductGallery from './ProductGallery';
import DeleteProductButton from './DeleteProductButton';
import AddToCartButton from './AddToCartButton';
import styles from './page.module.css';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: Props) {
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: { order: 'asc' } },
      author: { select: { id: true, name: true, avatar: true } },
    },
  });

  if (!product) notFound();

  const user = await getCurrentUser();
  const canEdit = user?.role === 'ADMIN';

  return (
    <div className={styles.page}>
      <ProductGallery images={product.images} title={product.title} />
      <div className={styles.info}>
        <div className={styles.header}>
          <h1 className={styles.title}>{product.title}</h1>
          {canEdit && (
            <div className={styles.actions}>
              <Link
                href={`/products/${product.id}/edit`}
                className={styles.editLink}
              >
                Редактировать
              </Link>
              <DeleteProductButton
                productId={product.id}
                productTitle={product.title}
              />
            </div>
          )}
          <AddToCartButton productId={product.id} />
        </div>
        <div className={styles.price}>
          {product.price.toLocaleString('ru-RU')} ₽
        </div>
        <div className={styles.date}>
          {product.createdAt.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </div>
        {product.description && (
          <p className={styles.description}>{product.description}</p>
        )}
        <div className={styles.author}>
          {product.author.avatar ? (
            <Image
              src={product.author.avatar}
              alt={product.author.name}
              width={40}
              height={40}
              className={styles.avatar}
              unoptimized
            />
          ) : (
            <div className={styles.avatarEmpty}>
              {product.author.name.charAt(0).toUpperCase()}
            </div>
          )}
          <span className={styles.authorName}>{product.author.name}</span>
        </div>
      </div>
    </div>
  );
}
