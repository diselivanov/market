import { prisma } from '@/app/lib/prisma';
import ProductFeed from '@/app/components/ProductFeed';
import styles from './page.module.css';

const PAGE_SIZE = 20;

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function Home({ searchParams }: Props) {
  const { q: rawQ } = await searchParams;
  const q = (rawQ ?? '').trim();
  const hasQuery = q.length >= 2;

  const where = hasQuery
    ? {
        OR: [{ title: { contains: q } }, { description: { contains: q } }],
      }
    : {};

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { images: { orderBy: { order: 'asc' } } },
    take: PAGE_SIZE,
  });

  const total = await prisma.product.count({ where });

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Товары</h1>
      <ProductFeed
        initial={products}
        initialHasMore={products.length < total}
        initialQuery={hasQuery ? q : ''}
      />
    </div>
  );
}
