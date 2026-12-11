import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSessionUserId } from '@/app/lib/auth/session';
import { getCart } from '@/app/lib/cart';
import CartView from './CartView';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Корзина',
  description: 'Корзина товаров',
};

export default async function CartPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect('/login');

  const items = await getCart(userId);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Корзина</h1>
      <CartView
        initialItems={items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
          product: {
            id: item.product.id,
            title: item.product.title,
            price: item.product.price,
            image: item.product.images[0]?.url ?? null,
          },
        }))}
      />
    </div>
  );
}
