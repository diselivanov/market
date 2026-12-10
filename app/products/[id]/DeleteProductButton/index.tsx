'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/app/components/Button';
import { useAlert } from '@/app/components/Alert';

type Props = {
  productId: string;
  productTitle: string;
};

export default function DeleteProductButton({
  productId,
  productTitle,
}: Props) {
  const router = useRouter();
  const { show } = useAlert();
  const [deleting, setDeleting] = useState(false);

  const onClick = async () => {
    if (!window.confirm(`Удалить товар «${productTitle}»?`)) return;

    setDeleting(true);
    const res = await fetch(`/api/products/${productId}`, {
      method: 'DELETE',
    });
    setDeleting(false);

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка удаления');
      return;
    }

    show('Товар удалён');
    router.push('/');
    router.refresh();
  };

  return (
    <Button variant="secondary" onClick={onClick} disabled={deleting}>
      {deleting ? 'Удаление...' : 'Удалить'}
    </Button>
  );
}
