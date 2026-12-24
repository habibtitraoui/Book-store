import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { getArticleForAdmin, getNonArchivedBooksByTitle } from '@/lib/queries';
import { ArticleForm } from '@/components/admin/ArticleForm';

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('ADMIN');
  const { id } = await params;
  const article = await getArticleForAdmin(Number(id));
  if (!article) notFound();
  const books = await getNonArchivedBooksByTitle();
  return <ArticleForm article={article} books={books} />;
}
