'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/app/components/Button';
import { useAlert } from '@/app/components/Alert';

type Props = {
  productId: string;
};

export default function AddToCartButton({ productId }: Props) {
  const router = useRouter();
  const { show } = useAlert();
  const [busy, setBusy] = useState(false);

  const onClick = async () => {
    setBusy(true);
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity: 1 }),
    });
    setBusy(false);

    if (res.status === 401) {
      router.push('/login');
      return;
    }

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка');
      return;
    }

    show('Добавлено в корзину');
    router.refresh();
  };

  return (
    <Button onClick={onClick} disabled={busy}>
      {busy ? 'Добавление...' : 'В корзину'}
    </Button>
  );
}
