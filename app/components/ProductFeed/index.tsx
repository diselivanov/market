'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Input from '@/app/components/Input';
import ProductCard from '@/app/components/ProductCard';
import Button from '../Button';
import Icon from '../Icon';
import Loader from '../Loader';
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
  initialMinPrice: number | null;
  initialMaxPrice: number | null;
};

const PAGE_SIZE = 20;
const DEBOUNCE_MS = 300;
const MIN_QUERY = 2;

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'new', label: 'Сначала новые' },
  { value: 'cheap', label: 'Сначала дешёвые' },
  { value: 'expensive', label: 'Сначала дорогие' },
];

type PricePreset = {
  id: string;
  label: string;
  min: number | null;
  max: number | null;
};

const PRICE_PRESETS: PricePreset[] = [
  { id: 'lt1000', label: 'до 1000 ₽', min: null, max: 1000 },
  { id: '1000-5000', label: '1000–5000 ₽', min: 1000, max: 5000 },
  { id: 'gt5000', label: 'от 5000 ₽', min: 5000, max: null },
];

function parsePriceInput(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.floor(n);
}

export default function ProductFeed({
  initial,
  initialHasMore,
  initialQuery,
  initialSort,
  initialMinPrice,
  initialMaxPrice,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortKey>(initialSort);
  const [sortOpen, setSortOpen] = useState(false);
  const [minPrice, setMinPrice] = useState<number | null>(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState<number | null>(initialMaxPrice);
  const [minPriceInput, setMinPriceInput] = useState(
    initialMinPrice != null ? String(initialMinPrice) : '',
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
    initialMaxPrice != null ? String(initialMaxPrice) : '',
  );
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
  const minPriceRef = useRef<number | null>(initialMinPrice);
  const maxPriceRef = useRef<number | null>(initialMaxPrice);
  const cursorRef = useRef<string | null>(
    initial[initial.length - 1]?.id ?? null,
  );
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const priceDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);

  const fetchPage = async (
    q: string,
    s: SortKey,
    mn: number | null,
    mx: number | null,
    cursor: string | null,
  ): Promise<{ items: Product[]; hasMore: boolean } | null> => {
    const params = new URLSearchParams();
    if (cursor) params.set('cursor', cursor);
    params.set('take', String(PAGE_SIZE));
    if (q) params.set('q', q);
    params.set('sort', s);
    if (mn != null) params.set('minPrice', String(mn));
    if (mx != null) params.set('maxPrice', String(mx));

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
      minPriceRef.current,
      maxPriceRef.current,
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
    async (q: string, s: SortKey, mn: number | null, mx: number | null) => {
      const id = ++requestIdRef.current;
      setSearching(true);

      const json = await fetchPage(q, s, mn, mx, null);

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

      const sp = new URLSearchParams();
      if (q) sp.set('q', q);
      if (s !== 'new') sp.set('sort', s);
      if (mn != null) sp.set('minPrice', String(mn));
      if (mx != null) sp.set('maxPrice', String(mx));
      const qs = sp.toString();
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
      reload(
        effective,
        sortRef.current,
        minPriceRef.current,
        maxPriceRef.current,
      );
    }, DEBOUNCE_MS);
  };

  const onSelectSort = (value: SortKey) => {
    setSortOpen(false);
    if (value === sortRef.current) return;
    setSort(value);
    sortRef.current = value;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    reload(queryRef.current, value, minPriceRef.current, maxPriceRef.current);
  };

  const applyPrice = (mn: number | null, mx: number | null) => {
    setMinPrice(mn);
    setMaxPrice(mx);
    minPriceRef.current = mn;
    maxPriceRef.current = mx;
    reload(queryRef.current, sortRef.current, mn, mx);
  };

  const onMinPriceChange = (value: string) => {
    setMinPriceInput(value);
    if (priceDebounceRef.current) clearTimeout(priceDebounceRef.current);
    priceDebounceRef.current = setTimeout(() => {
      const mn = parsePriceInput(value);
      let mx = maxPriceRef.current;
      if (mn != null && mx != null && mn > mx) mx = mn;
      applyPrice(mn, mx);
      if (mx !== maxPriceRef.current) {
        setMaxPriceInput(mx != null ? String(mx) : '');
      }
    }, DEBOUNCE_MS);
  };

  const onMaxPriceChange = (value: string) => {
    setMaxPriceInput(value);
    if (priceDebounceRef.current) clearTimeout(priceDebounceRef.current);
    priceDebounceRef.current = setTimeout(() => {
      const mx = parsePriceInput(value);
      let mn = minPriceRef.current;
      if (mn != null && mx != null && mn > mx) mn = mx;
      applyPrice(mn, mx);
      if (mn !== minPriceRef.current) {
        setMinPriceInput(mn != null ? String(mn) : '');
      }
    }, DEBOUNCE_MS);
  };

  const onPresetClick = (preset: PricePreset) => {
    const isActive = minPrice === preset.min && maxPrice === preset.max;
    if (isActive) {
      setMinPriceInput('');
      setMaxPriceInput('');
      applyPrice(null, null);
      return;
    }
    setMinPriceInput(preset.min != null ? String(preset.min) : '');
    setMaxPriceInput(preset.max != null ? String(preset.max) : '');
    applyPrice(preset.min, preset.max);
  };

  const hasFilters =
    activeQuery !== '' ||
    minPrice != null ||
    maxPrice != null ||
    sort !== 'new';

  const onReset = () => {
    setQuery('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setMinPrice(null);
    setMaxPrice(null);
    setSort('new');
    queryRef.current = '';
    minPriceRef.current = null;
    maxPriceRef.current = null;
    sortRef.current = 'new';
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (priceDebounceRef.current) clearTimeout(priceDebounceRef.current);
    reload('', 'new', null, null);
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
      if (priceDebounceRef.current) clearTimeout(priceDebounceRef.current);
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
              <Icon name="chevronDown" size={14} />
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

      <div className={styles.filters}>
        <div className={styles.priceGroup}>
          <div className={styles.priceRange}>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Цена от"
              value={minPriceInput}
              onChange={(e) => onMinPriceChange(e.target.value)}
              className={`${styles.priceInput} ${styles.priceInputLeft}`}
              aria-label="Минимальная цена"
            />
            <input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="до"
              value={maxPriceInput}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              className={`${styles.priceInput} ${styles.priceInputRight}`}
              aria-label="Максимальная цена"
            />
          </div>
        </div>

        <div className={styles.presets}>
          {PRICE_PRESETS.map((preset) => {
            const active = minPrice === preset.min && maxPrice === preset.max;
            return (
              <button
                key={preset.id}
                type="button"
                className={`${styles.preset} ${active ? styles.presetActive : ''}`}
                onClick={() => onPresetClick(preset)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {hasFilters && (
          <Button type="button" variant="secondary" onClick={onReset}>
            Сбросить
          </Button>
        )}
      </div>

      {products.length === 0 && !searching && (
        <div className={styles.empty}>
          {hasFilters ? 'Ничего не найдено' : 'Товаров пока нет'}
        </div>
      )}

      <div className={styles.grid}>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <div ref={sentinelRef} className={styles.sentinel}>
        {searching && <Loader />}
        {!searching && loading && <Loader />}
        {!searching && !hasMore && products.length > 0 && 'Больше товаров нет'}
      </div>
    </>
  );
}
