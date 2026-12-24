'use client';

import { useActionState, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { deleteCategoryAction, saveCategoryAction } from '@/actions/admin';
import type { Category } from '@/lib/types';
import { FormFeedback } from './FormFeedback';

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [state, action, pending] = useActionState(saveCategoryAction, {});
  const [editing, setEditing] = useState<Category | null>(null);
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <form key={editing?.id ?? 'new'} action={action} className="card-surface h-fit space-y-4 p-6">
        <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-ink">
          {editing ? <Pencil className="h-4 w-4 text-amber" /> : <Plus className="h-4 w-4 text-amber" />}
          {editing ? 'تعديل التصنيف' : 'تصنيف جديد'}
        </h2>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div>
          <label className="field-label">الاسم *</label>
          <input name="name" required defaultValue={editing?.name} className="field-input" />
        </div>
        <div>
          <label className="field-label">الوصف</label>
          <textarea name="description" rows={3} defaultValue={editing?.description} className="field-input" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label">لون البطاقة</label>
            <input name="color" type="color" defaultValue={editing?.color ?? '#173C33'} className="h-10 w-full cursor-pointer rounded-xl border border-line bg-white p-1" />
          </div>
          <div>
            <label className="field-label">ترتيب العرض</label>
            <input name="sort_order" type="number" defaultValue={editing?.sort_order ?? categories.length} className="field-input" />
          </div>
        </div>
        <FormFeedback state={state} />
        <div className="flex gap-2">
          <button type="submit" disabled={pending} className="btn-primary flex-1 !py-2.5">{editing ? 'حفظ التعديل' : 'إضافة'}</button>
          {editing && <button type="button" onClick={() => setEditing(null)} className="btn-outline !py-2.5">إلغاء</button>}
        </div>
      </form>

      <div className="card-surface overflow-hidden">
        <table className="w-full text-right text-sm">
          <thead className="bg-paper-warm text-xs text-ink-muted">
            <tr><th className="px-5 py-3 font-semibold">التصنيف</th><th className="px-5 py-3 font-semibold">عدد الكتب</th><th className="px-5 py-3 font-semibold">إجراءات</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-paper-warm/40">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="h-8 w-8 rounded-lg" style={{ backgroundColor: c.color }} />
                    <div>
                      <p className="font-bold text-ink">{c.name}</p>
                      <p className="text-xs text-ink-muted">{c.description}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 font-semibold">{c.book_count ?? 0}</td>
                <td className="px-5 py-3">
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setEditing(c)} className="rounded-lg border border-line p-2 text-ink hover:border-amber" aria-label="تعديل">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" disabled={busy} onClick={() => {
                      if (!confirm(`حذف تصنيف «${c.name}»؟ ستبقى الكتب دون تصنيف.`)) return;
                      startTransition(async () => { await deleteCategoryAction(c.id); router.refresh(); });
                    }} className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50" aria-label="حذف">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
