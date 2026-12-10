import { Prisma } from '@prisma/client';

const SORTS: Record<
  'new' | 'cheap' | 'expensive',
  Prisma.ProductOrderByWithRelationInput[]
> = {
  new: [{ createdAt: 'desc' }, { id: 'desc' }],
  cheap: [{ price: 'asc' }, { id: 'asc' }],
  expensive: [{ price: 'desc' }, { id: 'desc' }],
};

export type SortKey = keyof typeof SORTS;

export function parseSort(raw: string | null | undefined): SortKey {
  return raw === 'cheap' || raw === 'expensive' ? raw : 'new';
}

export function getOrderBy(
  sort: SortKey,
): Prisma.ProductOrderByWithRelationInput[] {
  return SORTS[sort];
}

function parsePrice(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.floor(n);
}

export type ProductQueryParams = {
  q?: string | null;
  minPrice?: string | null;
  maxPrice?: string | null;
  sort?: string | null;
};

export type ParsedProductQuery = {
  q: string;
  minPrice: number | null;
  maxPrice: number | null;
  sort: SortKey;
  where: Prisma.ProductWhereInput;
};

export function buildProductQuery(
  params: ProductQueryParams,
): ParsedProductQuery {
  const q = (params.q ?? '').trim();
  const sort = parseSort(params.sort ?? null);

  let minPrice = parsePrice(params.minPrice);
  let maxPrice = parsePrice(params.maxPrice);

  if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const and: Prisma.ProductWhereInput[] = [];

  if (q.length >= 2) {
    and.push({
      OR: [{ title: { contains: q } }, { description: { contains: q } }],
    });
  }

  if (minPrice != null || maxPrice != null) {
    and.push({
      price: {
        ...(minPrice != null ? { gte: minPrice } : {}),
        ...(maxPrice != null ? { lte: maxPrice } : {}),
      },
    });
  }

  const where: Prisma.ProductWhereInput = and.length > 0 ? { AND: and } : {};

  return { q, minPrice, maxPrice, sort, where };
}

export function buildProductsUrl(params: {
  q: string;
  sort: SortKey;
  minPrice: number | null;
  maxPrice: number | null;
}): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.sort !== 'new') sp.set('sort', params.sort);
  if (params.minPrice != null) sp.set('minPrice', String(params.minPrice));
  if (params.maxPrice != null) sp.set('maxPrice', String(params.maxPrice));
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}
