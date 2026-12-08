import { prisma } from '@/app/lib/prisma';
import ProductFeed from '@/app/components/ProductFeed';
import styles from './page.module.css';

const PAGE_SIZE = 20;

export default async function Home() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: { images: { orderBy: { order: 'asc' } } },
    take: PAGE_SIZE,
  });

  const total = await prisma.product.count();

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Товары</h1>
      {products.length === 0 ? (
        <div className={styles.empty}>Товаров пока нет</div>
      ) : (
        <ProductFeed
          initial={products}
          initialHasMore={products.length < total}
        />
      )}
    </div>
  );
}
