import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/app/lib/auth/user';
import ProductForm from './ProductForm';

export default async function NewProductPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/');

  return <ProductForm />;
}
