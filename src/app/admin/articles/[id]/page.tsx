import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { queryAll, queryOne } from '@/lib/db';
import type { Article, Book } from '@/lib/types';
import { ArticleForm } from '@/components/admin/ArticleForm';

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('ADMIN');
  const { id } = await params;
  const article = queryOne<Article>('SELECT * FROM articles WHERE id = ?', Number(id));
  if (!article) notFound();
  const books = queryAll<Book>('SELECT * FROM books WHERE archived = 0 ORDER BY title');
  return <ArticleForm article={article} books={books} />;
}
