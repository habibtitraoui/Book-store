import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { queryAll, queryOne } from '@/lib/db';
import type { Book, Category } from '@/lib/types';
import { BookForm } from '@/components/admin/BookForm';

export default async function EditBookPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('ADMIN');
  const { id } = await params;
  const book = queryOne<Book>('SELECT * FROM books WHERE id = ?', Number(id));
  if (!book) notFound();
  const categories = queryAll<Category>('SELECT * FROM categories ORDER BY sort_order');
  return <BookForm book={book} categories={categories} />;
}
