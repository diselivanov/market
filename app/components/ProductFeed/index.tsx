'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Input from '@/app/components/Input';
import ProductCard from '@/app/components/ProductCard';
import styles from './index.module.css';

type Product = {
  id: string;
  title: string;
  price: number;
  images: { url: string }[];
};

type Props = {
  initial: Product[];
  initialHasMore: boolean;
  initialQuery: string;
};

const PAGE_SIZE = 20;
const DEBOUNCE_MS = 300;
const MIN_QUERY = 2;

export default function ProductFeed({
  initial,
  initialHasMore,
  initialQuery,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [products, setProducts] = useState<Product[]>(initial);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(initialHasMore);
  const queryRef = useRef(initialQuery);
  const cursorRef = useRef<string | null>(
    initial[initial.length - 1]?.id ?? null,
  );
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);

  const fetchPage = async (
    q: string,
    cursor: string | null,
  ): Promise<{ items: Product[]; hasMore: boolean } | null> => {
    const params = new URLSearchParams();
    if (cursor) params.set('cursor', cursor);
    params.set('take', String(PAGE_SIZE));
    if (q) params.set('q', q);

    const res = await fetch(`/api/products?${params.toString()}`);
    if (!res.ok) return null;
    return res.json();
  };

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;
    loadingRef.current = true;
    setLoading(true);

    const json = await fetchPage(queryRef.current, cursorRef.current);

    if (!json) {
      loadingRef.current = false;
      setLoading(false);
      return;
    }

    setProducts((prev) => {
      const seen = new Set(prev.map((p) => p.id));
      const next = json.items.filter((p) => !seen.has(p.id));
      return [...prev, ...next];
    });

    if (json.items.length > 0) {
      cursorRef.current = json.items[json.items.length - 1].id;
    }

    hasMoreRef.current = json.hasMore;
    setHasMore(json.hasMore);
    loadingRef.current = false;
    setLoading(false);
  }, []);

  const runSearch = useCallback(
    async (q: string) => {
      const id = ++requestIdRef.current;
      setSearching(true);

      const json = await fetchPage(q, null);

      if (id !== requestIdRef.current) return;

      if (!json) {
        setSearching(false);
        return;
      }

      setProducts(json.items);
      setHasMore(json.hasMore);
      hasMoreRef.current = json.hasMore;
      cursorRef.current =
        json.items.length > 0 ? json.items[json.items.length - 1].id : null;
      setActiveQuery(q);

      setSearching(false);
      router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  const onQueryChange = (value: string) => {
    setQuery(value);
    const q = value.trim();

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      const effective = q.length >= MIN_QUERY ? q : '';
      queryRef.current = effective;
      runSearch(effective);
    }, DEBOUNCE_MS);
  };

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: '200px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return (
    <>
      <div className={styles.search}>
        <Input
          placeholder="Поиск по названию и описанию"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          aria-label="Поиск товаров"
        />
      </div>

      {products.length === 0 && !searching && (
        <div className={styles.empty}>
          {activeQuery ? 'Ничего не найдено' : 'Товаров пока нет'}
        </div>
      )}

      <div className={styles.grid}>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <div ref={sentinelRef} className={styles.sentinel}>
        {searching && 'Поиск...'}
        {!searching && loading && 'Загрузка...'}
        {!searching && !hasMore && products.length > 0 && 'Больше товаров нет'}
      </div>
    </>
  );
}
