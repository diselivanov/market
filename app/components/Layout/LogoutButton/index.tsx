'use client';

import { useRouter } from 'next/navigation';
import Button from '@/app/components/Button';

export default function LogoutButton() {
  const router = useRouter();

  const onClick = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.refresh();
  };

  return (
    <Button variant="secondary" onClick={onClick}>
      Выйти
    </Button>
  );
}
