'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Button from '@/app/components/Button';

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function Error({ error, reset }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--sp-3)',
        padding: 'var(--sp-5)',
        textAlign: 'center',
      }}
    >
      <h1
        style={{
          fontSize: 64,
          fontWeight: 700,
          lineHeight: 1,
          color: 'var(--primary)',
        }}
      >
        500
      </h1>
      <p style={{ fontSize: 'var(--fs-md)', color: 'var(--fg-secondary)' }}>
        Что-то пошло не так
      </p>
      <div
        style={{
          display: 'flex',
          gap: 'var(--sp-2)',
          alignItems: 'center',
          marginTop: 'var(--sp-3)',
        }}
      >
        <Button onClick={reset}>Попробовать снова</Button>
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--sp-2) var(--sp-3)',
            color: 'var(--fg)',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          На главную
        </Link>
      </div>
    </div>
  );
}
