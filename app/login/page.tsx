import type { Metadata } from 'next';
import LoginForm from './LoginForm';

export const metadata: Metadata = {
  title: 'Вход',
  description: 'Вход в аккаунт',
};

export default function LoginPage() {
  return <LoginForm />;
}
