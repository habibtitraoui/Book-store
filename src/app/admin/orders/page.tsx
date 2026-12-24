import Link from 'next/link';
import { Search } from 'lucide-react';
import { requireRole } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import { formatDate, formatJOD, ORDER_STATUS } from '@/lib/format';
import type { Order } from '@/lib/types';

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requireRole('ADMIN', 'STAFF');
  const { q = '', status = '' } = await searchParams;
  const where: string[] = [];
  const params: unknown[] = [];
  if (status && ORDER_STATUS[status as keyof typeof ORDER_STATUS]) {
    where.push('status = ?'); params.push(status);
  }
  if (q.trim()) {
    where.push('(order_number LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ?)');
    const like = `%${q.trim()}%`;
    params.push(like, like, like);
  }
  const orders = queryAll<Order>(
    `SELECT * FROM orders ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC, id DESC LIMIT 100`,
    ...params,
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">معالجة الطلبات</p>
        <h1 className="font-serif text-3xl font-bold text-ink">إدارة الطلبات</h1>
      </div>

      <form action="/admin/orders" className="card-surface flex flex-wrap gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input name="q" defaultValue={q} placeholder="رقم الطلب، اسم العميل، أو الهاتف..." className="field-input pr-9" />
        </div>
        <select name="status" defaultValue={status} className="field-input !w-auto min-w-[160px]">
          <option value="">كل الحالات</option>
          {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button type="submit" className="btn-primary !py-2">تصفية</button>
        {(q || status) && <Link href="/admin/orders" className="btn-outline !py-2">مسح</Link>}
      </form>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-right text-sm">
            <thead className="bg-paper-warm text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">رقم الطلب</th>
                <th className="px-4 py-3 font-semibold">العميل</th>
                <th className="px-4 py-3 font-semibold">المدينة</th>
                <th className="px-4 py-3 font-semibold">التاريخ</th>
                <th className="px-4 py-3 font-semibold">الإجمالي</th>
                <th className="px-4 py-3 font-semibold">الحالة</th>
                <th className="px-4 py-3 font-semibold">تفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-paper-warm/40">
                  <td className="px-4 py-3 font-semibold text-amber-dark" dir="ltr">{o.order_number}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{o.customer_name}</p>
                    <p className="text-xs text-ink-muted" dir="ltr">{o.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{o.city} — {o.area}</td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(o.created_at, true)}</td>
                  <td className="px-4 py-3 font-semibold">{formatJOD(o.total_fils)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      o.status === 'CANCELLED' ? 'bg-red-50 text-red-700' :
                      o.status === 'DELIVERED' ? 'bg-emerald-50 text-emerald-800' :
                      'bg-amber-soft text-amber-dark'
                    }`}>{ORDER_STATUS[o.status as keyof typeof ORDER_STATUS] ?? o.status}</span>
                  </td>
                  <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="text-xs font-bold text-ink underline hover:text-amber-dark">فتح</Link></td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={7} className="py-12 text-center text-sm text-ink-muted">لا توجد طلبات مطابقة.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
