'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Button from '@/app/components/Button';
import Input from '@/app/components/Input';
import { useAlert } from '@/app/components/Alert';
import { passwordSchema, profileSchema } from '@/app/lib/schemas/profile';
import type { PasswordInput, ProfileInput } from '@/app/lib/schemas/profile';
import styles from './index.module.css';

type Props = {
  user: { id: string; name: string; email: string };
};

export default function ProfileForm({ user }: Props) {
  const router = useRouter();
  const { show } = useAlert();

  const profileForm = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
    },
  });

  const passwordForm = useForm<PasswordInput>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmitProfile = async (data: ProfileInput) => {
    const res = await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка сохранения');
      return;
    }

    show('Профиль обновлён');
    router.refresh();
  };

  const onSubmitPassword = async (data: PasswordInput) => {
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка сохранения');
      return;
    }

    passwordForm.reset();
    show('Пароль обновлён');
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Профиль</h1>
        <form
          className={styles.form}
          onSubmit={profileForm.handleSubmit(onSubmitProfile)}
        >
          <Input
            label="Имя"
            autoComplete="name"
            error={profileForm.formState.errors.name?.message}
            {...profileForm.register('name')}
          />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            error={profileForm.formState.errors.email?.message}
            {...profileForm.register('email')}
          />
          <Button type="submit" disabled={profileForm.formState.isSubmitting}>
            Сохранить
          </Button>
        </form>
      </div>

      <div className={styles.card}>
        <h1 className={styles.title}>Смена пароля</h1>
        <form
          className={styles.form}
          onSubmit={passwordForm.handleSubmit(onSubmitPassword)}
        >
          <Input
            label="Текущий пароль"
            type="password"
            autoComplete="current-password"
            error={passwordForm.formState.errors.currentPassword?.message}
            {...passwordForm.register('currentPassword')}
          />
          <Input
            label="Новый пароль"
            type="password"
            autoComplete="new-password"
            error={passwordForm.formState.errors.newPassword?.message}
            {...passwordForm.register('newPassword')}
          />
          <Input
            label="Повторите пароль"
            type="password"
            autoComplete="new-password"
            error={passwordForm.formState.errors.confirmPassword?.message}
            {...passwordForm.register('confirmPassword')}
          />
          <Button type="submit" disabled={passwordForm.formState.isSubmitting}>
            Сохранить
          </Button>
        </form>
      </div>
    </div>
  );
}
