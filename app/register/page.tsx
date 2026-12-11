import type { Metadata } from 'next';
import RegisterForm from './RegisterForm';

export const metadata: Metadata = {
  title: 'Регистрация',
  description: 'Регистрация аккаунта',
};

export default function RegisterPage() {
  return <RegisterForm />;
}
