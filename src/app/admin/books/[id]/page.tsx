import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { getAdminCategories, getBookById } from '@/lib/queries';
import { BookForm } from '@/components/admin/BookForm';

export default async function EditBookPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('ADMIN');
  const { id } = await params;
  const book = await getBookById(Number(id));
  if (!book) notFound();
  const categories = await getAdminCategories();
  return <BookForm book={book} categories={categories} />;
}
