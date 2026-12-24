import { requireRole } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import type { Book } from '@/lib/types';
import { ArticleForm } from '@/components/admin/ArticleForm';

export default async function NewArticlePage() {
  await requireRole('ADMIN');
  const books = queryAll<Book>('SELECT * FROM books WHERE archived = 0 ORDER BY title');
  return <ArticleForm books={books} />;
}
