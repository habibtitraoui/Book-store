import { requireRole } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import { formatDate, formatNumber } from '@/lib/format';
import type { Book } from '@/lib/types';
import { InventoryAdjustForm } from '@/components/admin/InventoryAdjustForm';

type Movement = {
  id: number; book_id: number; delta: number; reason: string; reference: string; actor: string; created_at: string; title: string;
};

export default async function AdminInventoryPage() {
  await requireRole('ADMIN');
  const books = queryAll<Book>('SELECT * FROM books WHERE archived = 0 ORDER BY title');
  const movements = queryAll<Movement>(
    `SELECT m.*, b.title FROM inventory_movements m JOIN books b ON b.id = m.book_id ORDER BY m.id DESC LIMIT 40`,
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">المخزون وحركاته</p>
        <h1 className="font-serif text-3xl font-bold text-ink">إدارة المخزون</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <InventoryAdjustForm books={books} />

        <div className="card-surface overflow-hidden">
          <div className="border-b border-line p-5">
            <h2 className="font-serif text-xl font-bold text-ink">سجلّ حركات المخزون</h2>
            <p className="mt-1 text-xs text-ink-muted">تُسجَّل تلقائياً عند تأكيد الطلبات وإلغائها، وعند أيّ تعديل يدوي.</p>
          </div>
          <div className="max-h-[620px] overflow-auto">
            <table className="w-full min-w-[620px] text-right text-sm">
              <thead className="sticky top-0 bg-paper-warm text-xs text-ink-muted">
                <tr><th className="px-4 py-3 font-semibold">الكتاب</th><th className="px-4 py-3 font-semibold">التغيير</th><th className="px-4 py-3 font-semibold">السبب</th><th className="px-4 py-3 font-semibold">المرجع</th><th className="px-4 py-3 font-semibold">التاريخ</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3 font-semibold text-ink">{m.title}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${m.delta > 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
                        {m.delta > 0 ? '+' : ''}{formatNumber(m.delta)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-soft">{m.reason}</td>
                    <td className="px-4 py-3 text-xs text-ink-muted" dir="ltr">{m.reference || '—'}</td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(m.created_at, true)}</td>
                  </tr>
                ))}
                {movements.length === 0 && <tr><td colSpan={5} className="py-10 text-center text-sm text-ink-muted">لا توجد حركات بعد.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
