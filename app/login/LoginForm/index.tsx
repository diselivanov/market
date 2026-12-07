'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Button from '@/app/components/Button';
import Input from '@/app/components/Input';
import FormPage from '@/app/components/FormPage';
import { useAlert } from '@/app/components/Alert';
import { loginSchema } from '@/app/lib/schemas/auth';
import type { LoginInput } from '@/app/lib/schemas/auth';

export default function LoginForm() {
  const router = useRouter();
  const { show } = useAlert();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка входа');
      return;
    }

    router.push('/');
    router.refresh();
  };

  return (
    <FormPage title="Вход" onSubmit={handleSubmit(onSubmit)}>
      <Input
        label="Email"
        placeholder="example@mail.com"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Пароль"
        placeholder="******"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" disabled={isSubmitting}>
        Войти
      </Button>
    </FormPage>
  );
}
