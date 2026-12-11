import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { getCurrentUser } from '@/app/lib/auth/user';
import { getCartCount } from '@/app/lib/cart';
import LogoutButton from './LogoutButton';
import styles from './index.module.css';

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  const cartCount = user ? await getCartCount(user.id) : 0;

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          <Image
            src="/logo.png"
            alt="Лого"
            width={150}
            height={60}
            priority
            style={{ width: 'auto', height: '100%' }}
          />
        </Link>
        <nav className={styles.nav}>
          {user ? (
            <>
              {user.role === 'ADMIN' && (
                <Link className={styles.link} href="/products/new">
                  Создать товар
                </Link>
              )}
              <Link className={styles.link} href="/cart">
                Корзина{cartCount > 0 ? ` (${cartCount})` : ''}
              </Link>
              <Link className={styles.link} href="/profile">
                Профиль
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link className={styles.link} href="/register">
                Регистрация
              </Link>
              <Link className={styles.link} href="/login">
                Войти
              </Link>
            </>
          )}
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}