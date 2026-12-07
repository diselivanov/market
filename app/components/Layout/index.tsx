import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./index.module.css";

export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          Лого
        </Link>
        <nav className={styles.nav}>
          <Link className={styles.link} href="/register">
            Регистрация
          </Link>
          <Link className={styles.link} href="/login">
            Войти
          </Link>
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
