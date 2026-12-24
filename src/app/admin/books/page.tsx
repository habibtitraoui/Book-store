import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { requireRole } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import { formatJOD, formatNumber, normalizeArabic } from '@/lib/format';
import type { Book, Category } from '@/lib/types';
import { BookCover } from '@/components/BookCover';
import { ArchiveBookButton } from '@/components/admin/ArchiveBookButton';

export default async function AdminBooksPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireRole('ADMIN');
  const { q = '' } = await searchParams;
  const categories = queryAll<Category>('SELECT * FROM categories ORDER BY sort_order');
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  let books = queryAll<Book>('SELECT * FROM books WHERE archived = 0 ORDER BY updated_at DESC, id DESC');
  if (q.trim()) {
    const nq = normalizeArabic(q);
    books = books.filter((b) => normalizeArabic(`${b.title} ${b.author} ${b.isbn}`).includes(nq));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">الكتالوج</p>
          <h1 className="font-serif text-3xl font-bold text-ink">إدارة الكتب</h1>
        </div>
        <Link href="/admin/books/new" className="btn-accent !py-2.5"><Plus className="h-4 w-4" /> إضافة كتاب</Link>
      </div>

      <form action="/admin/books" className="card-surface flex max-w-lg gap-2 p-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input name="q" defaultValue={q} placeholder="ابحث بالعنوان أو المؤلف..." className="field-input pr-9" />
        </div>
        <button type="submit" className="btn-primary !py-2">بحث</button>
      </form>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-right text-sm">
            <thead className="bg-paper-warm text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">الكتاب</th>
                <th className="px-4 py-3 font-semibold">التصنيف</th>
                <th className="px-4 py-3 font-semibold">السعر</th>
                <th className="px-4 py-3 font-semibold">المخزون</th>
                <th className="px-4 py-3 font-semibold">الحالة</th>
                <th className="px-4 py-3 font-semibold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {books.map((b) => (
                <tr key={b.id} className="hover:bg-paper-warm/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 shrink-0"><BookCover title={b.title} author={b.author} styleKey={b.cover_style} image={b.cover_image || undefined} size="sm" /></div>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-ink">{b.title}</p>
                        <p className="truncate text-xs text-ink-muted">{b.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-soft">{b.category_id ? catMap.get(b.category_id) ?? '—' : '—'}</td>
                  <td className="px-4 py-3 font-semibold">{formatJOD(b.price_fils)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${b.stock === 0 ? 'bg-red-50 text-red-700' : b.stock <= 5 ? 'bg-amber-soft text-amber-dark' : 'bg-emerald-50 text-emerald-800'}`}>
                      {formatNumber(b.stock)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${b.published ? 'bg-emerald-50 text-emerald-800' : 'bg-paper-warm text-ink-muted'}`}>
                        {b.published ? 'منشور' : 'مخفي'}
                      </span>
                      {b.featured ? <span className="rounded-md bg-amber/10 px-2 py-0.5 text-[10px] font-semibold text-amber-dark">مميّز</span> : null}
                      {b.bestseller ? <span className="rounded-md bg-ink/10 px-2 py-0.5 text-[10px] font-semibold text-ink">الأكثر مبيعاً</span> : null}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link href={`/admin/books/${b.id}`} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:border-amber">تعديل</Link>
                      <ArchiveBookButton id={b.id} title={b.title} />
                    </div>
                  </td>
                </tr>
              ))}
              {books.length === 0 && <tr><td colSpan={6} className="py-12 text-center text-sm text-ink-muted">لا توجد كتب مطابقة.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
