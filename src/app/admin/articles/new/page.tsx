import { requireRole } from '@/lib/auth';
import { getNonArchivedBooksByTitle } from '@/lib/queries';
import { ArticleForm } from '@/components/admin/ArticleForm';

export default async function NewArticlePage() {
  await requireRole('ADMIN');
  const books = await getNonArchivedBooksByTitle();
  return <ArticleForm books={books} />;
}
