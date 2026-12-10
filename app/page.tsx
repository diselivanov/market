import { Prisma } from '@prisma/client';
import { prisma } from '@/app/lib/prisma';
import ProductFeed from '@/app/components/ProductFeed';
import styles from './page.module.css';

const PAGE_SIZE = 20;

const SORTS: Record<'new' | 'cheap' | 'expensive', Prisma.ProductOrderByWithRelationInput[]> = {
  new: [{ createdAt: 'desc' }, { id: 'desc' }],
  cheap: [{ price: 'asc' }, { id: 'asc' }],
  expensive: [{ price: 'desc' }, { id: 'desc' }],
};

type SortKey = keyof typeof SORTS;

function parseSort(raw: string | undefined): SortKey {
  return raw === 'cheap' || raw === 'expensive' ? raw : 'new';
}

type Props = {
  searchParams: Promise<{ q?: string; sort?: string }>;
};

export default async function Home({ searchParams }: Props) {
  const { q: rawQ, sort: rawSort } = await searchParams;
  const q = (rawQ ?? '').trim();
  const sort = parseSort(rawSort);
  const hasQuery = q.length >= 2;

  const where = hasQuery
    ? {
        OR: [
          { title: { contains: q } },
          { description: { contains: q } },
        ],
      }
    : {};

  const products = await prisma.product.findMany({
    where,
    orderBy: SORTS[sort],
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
        initialSort={sort}
      />
    </div>
  );
}