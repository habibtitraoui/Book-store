import { requireRole } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import type { Category } from '@/lib/types';
import { BookForm } from '@/components/admin/BookForm';

export default async function NewBookPage() {
  await requireRole('ADMIN');
  const categories = queryAll<Category>('SELECT * FROM categories ORDER BY sort_order');
  return <BookForm categories={categories} />;
}
