import { prisma } from '@/app/lib/prisma';
import ProductCard from '@/app/components/ProductCard';
import styles from './page.module.css';

export default async function Home() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: { images: { orderBy: { order: 'asc' } } },
  });

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Товары</h1>
      {products.length === 0 ? (
        <div className={styles.empty}>Товаров пока нет</div>
      ) : (
        <div className={styles.grid}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
