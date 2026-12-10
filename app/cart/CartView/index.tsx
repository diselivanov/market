'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@/app/components/Button';
import { useAlert } from '@/app/components/Alert';
import styles from './index.module.css';

export type CartItemView = {
  id: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    price: number;
    image: string | null;
  };
};

type Props = {
  initialItems: CartItemView[];
};

function formatPrice(price: number) {
  return price.toLocaleString('ru-RU');
}

export default function CartView({ initialItems }: Props) {
  const router = useRouter();
  const { show } = useAlert();
  const [items, setItems] = useState<CartItemView[]>(initialItems);
  const [busy, setBusy] = useState(false);

  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity < 1) return;
    setBusy(true);
    const res = await fetch(`/api/cart/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    });
    setBusy(false);

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка');
      return;
    }

    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, quantity } : it)),
    );
    router.refresh();
  };

  const remove = async (id: string) => {
    setBusy(true);
    const res = await fetch(`/api/cart/${id}`, { method: 'DELETE' });
    setBusy(false);

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка удаления');
      return;
    }

    setItems((prev) => prev.filter((it) => it.id !== id));
    router.refresh();
  };

  const clear = async () => {
    if (!window.confirm('Очистить корзину?')) return;
    setBusy(true);
    const res = await fetch('/api/cart/clear', { method: 'POST' });
    setBusy(false);

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка');
      return;
    }

    setItems([]);
    router.refresh();
  };

  if (items.length === 0) {
    return <div className={styles.empty}>Корзина пуста</div>;
  }

  return (
    <>
      <div className={styles.list}>
        {items.map((item) => (
          <div key={item.id} className={styles.item}>
            <Link
              href={`/products/${item.product.id}`}
              className={styles.imageWrap}
            >
              {item.product.image ? (
                <Image
                  src={item.product.image}
                  alt={item.product.title}
                  width={80}
                  height={80}
                  className={styles.image}
                  unoptimized
                />
              ) : (
                <div className={styles.imageEmpty} />
              )}
            </Link>

            <div className={styles.info}>
              <Link
                href={`/products/${item.product.id}`}
                className={styles.itemTitle}
              >
                {item.product.title}
              </Link>
              <div className={styles.itemPrice}>
                {formatPrice(item.product.price)} ₽
              </div>
            </div>

            <div className={styles.controls}>
              <Button
                variant="secondary"
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                disabled={busy || item.quantity <= 1}
              >
                −
              </Button>
              <span className={styles.qty}>{item.quantity}</span>
              <Button
                variant="secondary"
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                disabled={busy || item.quantity >= 99}
              >
                +
              </Button>
            </div>

            <div className={styles.sum}>
              {formatPrice(item.product.price * item.quantity)} ₽
            </div>

            <Button
              variant="secondary"
              onClick={() => remove(item.id)}
              disabled={busy}
            >
              Удалить
            </Button>
          </div>
        ))}
      </div>

      <div className={styles.summary}>
        <div className={styles.totalRow}>
          <span>Товаров {count} шт.</span>
          <span className={styles.total}>{formatPrice(total)} ₽</span>
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={clear} disabled={busy}>
            Очистить корзину
          </Button>
          <Button
            onClick={() => show('Оформление заказа в разработке')}
            disabled={busy}
          >
            Оформить заказ
          </Button>
        </div>
      </div>
    </>
  );
}
