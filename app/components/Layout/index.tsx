import Link from 'next/link';
import type { ReactNode } from 'react';
import { getCurrentUser } from '@/app/lib/auth/user';
import LogoutButton from './LogoutButton';
import styles from './index.module.css';

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          Лого
        </Link>
        <nav className={styles.nav}>
          {user ? (
            <>
              {user.role === 'ADMIN' && (
                <Link className={styles.link} href="/products/new">
                  Создать товар
                </Link>
              )}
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
