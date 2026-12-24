'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Save } from 'lucide-react';
import { saveBookAction } from '@/actions/admin';
import { COVER_LABELS, COVER_THEMES, formatJOD } from '@/lib/format';
import type { Book, Category } from '@/lib/types';
import { CoverUpload } from './CoverUpload';
import { FormFeedback } from './FormFeedback';

export function BookForm({ book, categories }: { book?: Book; categories: Category[] }) {
  const [state, action, pending] = useActionState(saveBookAction, {});
  const price = (fils: number) => (fils / 1000).toFixed(3);

  return (
    <form action={action} className="space-y-6">
      {book && <input type="hidden" name="id" value={book.id} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">{book ? `تعديل: ${book.title}` : 'إضافة كتاب جديد'}</h1>
          <p className="mt-1 text-xs text-ink-muted">تُحفظ الأسعار بالدينار الأردني بدقّة ٣ خانات عشرية (الفلس).</p>
        </div>
        <Link href="/admin/books" className="btn-outline !py-2 text-xs">العودة للقائمة</Link>
      </div>

      <FormFeedback state={state} />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <div className="card-surface space-y-4 p-6">
            <h2 className="font-serif text-xl font-bold text-ink">البيانات الأساسية</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="b-title" className="field-label">عنوان الكتاب *</label>
                <input id="b-title" name="title" required defaultValue={book?.title} className="field-input" />
              </div>
              <div>
                <label htmlFor="b-author" className="field-label">المؤلف *</label>
                <input id="b-author" name="author" required defaultValue={book?.author} className="field-input" />
              </div>
              <div>
                <label htmlFor="b-translator" className="field-label">المترجم</label>
                <input id="b-translator" name="translator" defaultValue={book?.translator} className="field-input" />
              </div>
              <div>
                <label htmlFor="b-publisher" className="field-label">الناشر</label>
                <input id="b-publisher" name="publisher" defaultValue={book?.publisher} className="field-input" />
              </div>
              <div>
                <label htmlFor="b-category" className="field-label">التصنيف</label>
                <select id="b-category" name="category_id" defaultValue={book?.category_id ?? ''} className="field-input">
                  <option value="">بدون تصنيف</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="b-isbn" className="field-label">ISBN</label>
                <input id="b-isbn" name="isbn" dir="ltr" defaultValue={book?.isbn} className="field-input text-left" />
              </div>
              <div>
                <label htmlFor="b-pages" className="field-label">عدد الصفحات</label>
                <input id="b-pages" name="pages" type="number" min="0" defaultValue={book?.pages ?? 0} className="field-input" />
              </div>
              <div>
                <label htmlFor="b-lang" className="field-label">اللغة</label>
                <input id="b-lang" name="language" defaultValue={book?.language || 'العربية'} className="field-input" />
              </div>
              <div>
                <label htmlFor="b-pubdate" className="field-label">سنة النشر</label>
                <input id="b-pubdate" name="publication_date" defaultValue={book?.publication_date} className="field-input" />
              </div>
            </div>
            <div>
              <label htmlFor="b-short" className="field-label">وصف مختصر (يظهر في البطاقات)</label>
              <textarea id="b-short" name="short_description" rows={2} defaultValue={book?.short_description} className="field-input" />
            </div>
            <div>
              <label htmlFor="b-desc" className="field-label">الوصف التفصيلي</label>
              <textarea id="b-desc" name="description" rows={7} defaultValue={book?.description} className="field-input" />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-surface space-y-4 p-6">
            <h2 className="font-serif text-xl font-bold text-ink">السعر والمخزون</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="b-price" className="field-label">السعر (د.أ) *</label>
                <input id="b-price" name="price" type="number" step="0.001" min="0" required
                  defaultValue={book ? price(book.price_fils) : ''} className="field-input" />
              </div>
              <div>
                <label htmlFor="b-compare" className="field-label">السعر قبل الخصم (د.أ)</label>
                <input id="b-compare" name="compare_at" type="number" step="0.001" min="0"
                  defaultValue={book ? price(book.compare_at_fils) : ''} className="field-input" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="b-stock" className="field-label">الكمية المتوفرة *</label>
                <input id="b-stock" name="stock" type="number" min="0" required defaultValue={book?.stock ?? 10} className="field-input" />
                {book && <p className="mt-1 text-[11px] text-ink-muted">الرصيد الحالي: {formatJOD(book.price_fils)} · أي تعديل يُسجَّل في حركات المخزون.</p>}
              </div>
            </div>
            <div className="space-y-2 border-t border-line pt-4">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={book ? !!book.published : true} className="h-4 w-4 accent-[#172E28]" /> منشور في الموقع</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={!!book?.featured} className="h-4 w-4 accent-[#172E28]" /> كتاب مميّز (الرئيسية)</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="bestseller" defaultChecked={!!book?.bestseller} className="h-4 w-4 accent-[#172E28]" /> الأكثر مبيعاً</label>
            </div>
          </div>

          <div className="card-surface space-y-4 p-6">
            <h2 className="font-serif text-xl font-bold text-ink">الغلاف</h2>
            <div>
              <label htmlFor="b-style" className="field-label">نمط الغلاف التلقائي</label>
              <select id="b-style" name="cover_style" defaultValue={book?.cover_style ?? 'emerald'} className="field-input">
                {Object.keys(COVER_THEMES).map((k) => <option key={k} value={k}>{COVER_LABELS[k] ?? k}</option>)}
              </select>
            </div>
            <CoverUpload initialValue={book?.cover_image ?? ''} />
          </div>

          <button type="submit" disabled={pending} className="btn-accent w-full">
            <Save className="h-4 w-4" /> {pending ? 'جارٍ الحفظ...' : book ? 'حفظ التعديلات' : 'إضافة الكتاب'}
          </button>
        </div>
      </div>
    </form>
  );
}
