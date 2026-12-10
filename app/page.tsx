import { prisma } from '@/app/lib/prisma';
import ProductFeed from '@/app/components/ProductFeed';
import { buildProductQuery, getOrderBy } from '@/app/lib/products/query';
import styles from './page.module.css';

const PAGE_SIZE = 20;

type Props = {
  searchParams: Promise<{
    q?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
};

export default async function Home({ searchParams }: Props) {
  const sp = await searchParams;

  const { q, minPrice, maxPrice, sort, where } = buildProductQuery({
    q: sp.q,
    sort: sp.sort,
    minPrice: sp.minPrice,
    maxPrice: sp.maxPrice,
  });

  const products = await prisma.product.findMany({
    where,
    orderBy: getOrderBy(sort),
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
        initialQuery={q.length >= 2 ? q : ''}
        initialSort={sort}
        initialMinPrice={minPrice}
        initialMaxPrice={maxPrice}
      />
    </div>
  );
}
