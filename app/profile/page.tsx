import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/app/lib/auth/user';
import ProfileForm from './ProfileForm';

export const metadata: Metadata = {
  title: 'Профиль',
  description: 'Настройки профиля',
};

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  return <ProfileForm user={user} />;
}
