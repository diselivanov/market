import { redirect } from 'next/navigation';
import { getSessionUserId } from '@/app/lib/auth/session';
import ProductForm from './ProductForm';

export default async function NewProductPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect('/login');

  return <ProductForm />;
}
