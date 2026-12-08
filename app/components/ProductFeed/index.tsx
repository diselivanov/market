'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
};

const PAGE_SIZE = 20;

export default function ProductFeed({ initial, initialHasMore }: Props) {
  const [products, setProducts] = useState<Product[]>(initial);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(initialHasMore);
  const cursorRef = useRef<string | null>(
    initial[initial.length - 1]?.id ?? null,
  );

  const load = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;
    loadingRef.current = true;
    setLoading(true);

    const res = await fetch(
      `/api/products?cursor=${cursorRef.current ?? ''}&take=${PAGE_SIZE}`,
    );

    if (!res.ok) {
      loadingRef.current = false;
      setLoading(false);
      return;
    }

    const json = await res.json();

    setProducts((prev) => {
      const seen = new Set(prev.map((p) => p.id));
      const next = json.items.filter((p: Product) => !seen.has(p.id));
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

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) load();
      },
      { rootMargin: '200px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [load]);

  return (
    <>
      <div className={styles.grid}>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <div ref={sentinelRef} className={styles.sentinel}>
        {loading && 'Загрузка...'}
        {!hasMore && products.length > 0 && 'Больше товаров нет'}
      </div>
    </>
  );
}
