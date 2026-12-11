import Link from 'next/link';

export default function NotFound() {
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
        404
      </h1>
      <p style={{ fontSize: 'var(--fs-md)', color: 'var(--fg-secondary)' }}>
        Страница не найдена
      </p>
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
  );
}
