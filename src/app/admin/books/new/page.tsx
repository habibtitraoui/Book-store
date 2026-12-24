import { requireRole } from '@/lib/auth';
import { getAdminCategories } from '@/lib/queries';
import { BookForm } from '@/components/admin/BookForm';

export default async function NewBookPage() {
  await requireRole('ADMIN');
  const categories = await getAdminCategories();
  return <BookForm categories={categories} />;
}
