'use client';

import { useActionState } from 'react';
import { adjustStockAction } from '@/actions/admin';
import type { Book } from '@/lib/types';
import { FormFeedback } from './FormFeedback';

export function InventoryAdjustForm({ books }: { books: Book[] }) {
  const [state, action, pending] = useActionState(adjustStockAction, {});
  return (
    <form action={action} className="card-surface h-fit space-y-4 p-6">
      <h2 className="font-serif text-xl font-bold text-ink">تعديل المخزون</h2>
      <div>
        <label htmlFor="inv-book" className="field-label">الكتاب</label>
        <select id="inv-book" name="book_id" required className="field-input">
          {books.map((b) => <option key={b.id} value={b.id}>{b.title} (المتاح: {b.stock})</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="inv-delta" className="field-label">التغيير (+ للإضافة / − للخصم)</label>
        <input id="inv-delta" name="delta" type="number" required defaultValue={5} className="field-input" />
      </div>
      <div>
        <label htmlFor="inv-reason" className="field-label">السبب</label>
        <input id="inv-reason" name="reason" defaultValue="توريد جديد / جرد" className="field-input" />
      </div>
      <FormFeedback state={state} />
      <button type="submit" disabled={pending} className="btn-primary w-full !py-2.5">تسجيل الحركة</button>
    </form>
  );
}
