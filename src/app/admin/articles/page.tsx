import Link from 'next/link';
import { PenLine, Plus, Trash2 } from 'lucide-react';
import { requireRole } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import { ARTICLE_STATUS, formatDate } from '@/lib/format';
import type { Article } from '@/lib/types';
import { DeleteArticleButton } from '@/components/admin/DeleteArticleButton';

export default async function AdminArticlesPage() {
  await requireRole('ADMIN');
  const articles = queryAll<Article>('SELECT * FROM articles ORDER BY updated_at DESC, id DESC');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">المحتوى التحريري</p>
          <h1 className="font-serif text-3xl font-bold text-ink">إدارة المقالات والمحتوى</h1>
        </div>
        <Link href="/admin/articles/new" className="btn-accent !py-2.5"><Plus className="h-4 w-4" /> مقال جديد</Link>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-right text-sm">
            <thead className="bg-paper-warm text-xs text-ink-muted">
              <tr><th className="px-4 py-3 font-semibold">العنوان</th><th className="px-4 py-3 font-semibold">التصنيف</th><th className="px-4 py-3 font-semibold">الكاتب</th><th className="px-4 py-3 font-semibold">التاريخ</th><th className="px-4 py-3 font-semibold">الحالة</th><th className="px-4 py-3 font-semibold">إجراءات</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-paper-warm/40">
                  <td className="px-4 py-3">
                    <p className="font-bold text-ink">{a.title}</p>
                    <p className="line-clamp-1 text-xs text-ink-muted">{a.excerpt}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{a.category}</td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{a.author}</td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(a.published_at ?? a.created_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${a.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-soft text-amber-dark'}`}>
                      {ARTICLE_STATUS[a.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link href={`/admin/articles/${a.id}`} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:border-amber"><PenLine className="inline h-3.5 w-3.5" /> تعديل</Link>
                      <DeleteArticleButton id={a.id} title={a.title} />
                    </div>
                  </td>
                </tr>
              ))}
              {articles.length === 0 && <tr><td colSpan={6} className="py-12 text-center text-sm text-ink-muted">لا توجد مقالات بعد.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
