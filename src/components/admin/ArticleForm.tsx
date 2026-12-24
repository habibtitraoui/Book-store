'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Save } from 'lucide-react';
import { saveArticleAction } from '@/actions/admin';
import { COVER_LABELS, COVER_THEMES } from '@/lib/format';
import type { Article, Book } from '@/lib/types';
import { CoverUpload } from './CoverUpload';
import { FormFeedback } from './FormFeedback';

export function ArticleForm({ article, books }: { article?: Article; books: Book[] }) {
  const [state, action, pending] = useActionState(saveArticleAction, {});
  let selected: string[] = [];
  try { selected = JSON.parse(article?.related_book_ids ?? '[]'); } catch { selected = []; }

  return (
    <form action={action} className="space-y-6">
      {article && <input type="hidden" name="id" value={article.id} />}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">{article ? `تعديل: ${article.title}` : 'مقال جديد'}</h1>
          <p className="mt-1 text-xs text-ink-muted">افصل بين الفقرات بسطر فارغ لتنسيقها تلقائياً.</p>
        </div>
        <Link href="/admin/articles" className="btn-outline !py-2 text-xs">العودة للمقالات</Link>
      </div>

      <FormFeedback state={state} />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="card-surface space-y-4 p-6">
          <div>
            <label className="field-label">العنوان *</label>
            <input name="title" required defaultValue={article?.title} className="field-input" />
          </div>
          <div>
            <label className="field-label">وصف مختصر</label>
            <textarea name="excerpt" rows={2} defaultValue={article?.excerpt} className="field-input" />
          </div>
          <div>
            <label className="field-label">نص المقال</label>
            <textarea name="content" rows={16} defaultValue={article?.content} className="field-input leading-loose" />
          </div>
        </div>

        <div className="card-surface h-fit space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label">تصنيف المقال</label>
              <input name="category" defaultValue={article?.category ?? 'مقال أدبي'} className="field-input" />
            </div>
            <div>
              <label className="field-label">الكاتب / المحرّر</label>
              <input name="author" defaultValue={article?.author ?? 'هيئة تحرير مكتبة الأفق'} className="field-input" />
            </div>
          </div>
          <div>
            <label className="field-label">حالة النشر</label>
            <select name="status" defaultValue={article?.status ?? 'DRAFT'} className="field-input">
              <option value="DRAFT">مسودة</option>
              <option value="PUBLISHED">منشور</option>
              <option value="SCHEDULED">مجدول</option>
            </select>
          </div>
          <div>
            <label className="field-label">تاريخ النشر المجدول</label>
            <input name="scheduled_at" type="datetime-local" defaultValue={article?.scheduled_at?.replace(' ', 'T') ?? ''} className="field-input" />
          </div>
          <div>
            <label className="field-label">نمط الغلاف</label>
            <select name="cover_style" defaultValue={article?.cover_style ?? 'emerald'} className="field-input">
              {Object.keys(COVER_THEMES).map((k) => <option key={k} value={k}>{COVER_LABELS[k] ?? k}</option>)}
            </select>
          </div>
          <CoverUpload initialValue={article?.cover_image ?? ''} />
          <div>
            <label className="field-label">عنوان SEO</label>
            <input name="seo_title" defaultValue={article?.seo_title} className="field-input" />
          </div>
          <div>
            <label className="field-label">وصف SEO</label>
            <textarea name="seo_description" rows={2} defaultValue={article?.seo_description} className="field-input" />
          </div>
          <div>
            <label className="field-label">كتب ذات صلة</label>
            <div className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-line bg-white p-3">
              {books.map((b) => (
                <label key={b.id} className="flex cursor-pointer items-center gap-2 text-xs">
                  <input type="checkbox" name="related_book_ids" value={b.slug} defaultChecked={selected.includes(b.slug)} className="h-3.5 w-3.5 accent-[#172E28]" />
                  <span className="truncate">{b.title}</span>
                </label>
              ))}
            </div>
          </div>
          <button type="submit" disabled={pending} className="btn-accent w-full">
            <Save className="h-4 w-4" /> {pending ? 'جارٍ الحفظ...' : 'حفظ المقال'}
          </button>
        </div>
      </div>
    </form>
  );
}
