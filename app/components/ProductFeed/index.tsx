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

type SortKey = 'new' | 'cheap' | 'expensive';

type Props = {
  initial: Product[];
  initialHasMore: boolean;
  initialQuery: string;
  initialSort: SortKey;
};

const PAGE_SIZE = 20;
const DEBOUNCE_MS = 300;
const MIN_QUERY = 2;

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'new', label: 'Сначала новые' },
  { value: 'cheap', label: 'Сначала дешёвые' },
  { value: 'expensive', label: 'Сначала дорогие' },
];

export default function ProductFeed({
  initial,
  initialHasMore,
  initialQuery,
  initialSort,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortKey>(initialSort);
  const [sortOpen, setSortOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>(initial);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const sortWrapRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(initialHasMore);
  const queryRef = useRef(initialQuery);
  const sortRef = useRef<SortKey>(initialSort);
  const cursorRef = useRef<string | null>(
    initial[initial.length - 1]?.id ?? null,
  );
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);

  const fetchPage = async (
    q: string,
    s: SortKey,
    cursor: string | null,
  ): Promise<{ items: Product[]; hasMore: boolean } | null> => {
    const params = new URLSearchParams();
    if (cursor) params.set('cursor', cursor);
    params.set('take', String(PAGE_SIZE));
    if (q) params.set('q', q);
    params.set('sort', s);

    const res = await fetch(`/api/products?${params.toString()}`);
    if (!res.ok) return null;
    return res.json();
  };

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;
    loadingRef.current = true;
    setLoading(true);

    const json = await fetchPage(
      queryRef.current,
      sortRef.current,
      cursorRef.current,
    );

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

  const reload = useCallback(
    async (q: string, s: SortKey) => {
      const id = ++requestIdRef.current;
      setSearching(true);

      const json = await fetchPage(q, s, null);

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

      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (s !== 'new') params.set('sort', s);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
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
      reload(effective, sortRef.current);
    }, DEBOUNCE_MS);
  };

  const onSelectSort = (value: SortKey) => {
    setSortOpen(false);
    if (value === sortRef.current) return;
    setSort(value);
    sortRef.current = value;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    reload(queryRef.current, value);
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
    if (!sortOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (!sortWrapRef.current) return;
      if (!sortWrapRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [sortOpen]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const currentLabel =
    SORT_OPTIONS.find((o) => o.value === sort)?.label ?? 'Сортировка';

  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Input
            placeholder="Поиск по названию и описанию"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            aria-label="Поиск товаров"
          />
        </div>

        <div className={styles.sortWrap} ref={sortWrapRef}>
          <button
            type="button"
            className={styles.sortButton}
            onClick={() => setSortOpen((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={sortOpen}
          >
            <span>{currentLabel}</span>
            <span
              className={`${styles.chevron} ${sortOpen ? styles.chevronOpen : ''}`}
              aria-hidden
            >
              ▾
            </span>
          </button>

          {sortOpen && (
            <ul className={styles.menu} role="listbox">
              {SORT_OPTIONS.map((o) => (
                <li key={o.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={o.value === sort}
                    className={`${styles.option} ${
                      o.value === sort ? styles.optionActive : ''
                    }`}
                    onClick={() => onSelectSort(o.value)}
                  >
                    {o.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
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
        {searching && 'Загрузка...'}
        {!searching && loading && 'Загрузка...'}
        {!searching && !hasMore && products.length > 0 && 'Больше товаров нет'}
      </div>
    </>
  );
}
