'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Button from '@/app/components/Button';
import Input from '@/app/components/Input';
import FormPage from '@/app/components/FormPage';
import { useAlert } from '@/app/components/Alert';
import { RegisterInput, registerSchema } from '@/app/lib/schemas/auth';

export default function RegisterForm() {
  const router = useRouter();
  const { show } = useAlert();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      show(json?.error ?? 'Ошибка регистрации');
      return;
    }

    router.push('/login');
    router.refresh();
  };

  return (
    <FormPage title="Регистрация" onSubmit={handleSubmit(onSubmit)}>
      <Input
        label="Имя"
        placeholder="Иван"
        autoComplete="name"
        error={errors.name?.message}
        {...register('name')}
      />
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
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" disabled={isSubmitting}>
        Зарегистрироваться
      </Button>
    </FormPage>
  );
}
