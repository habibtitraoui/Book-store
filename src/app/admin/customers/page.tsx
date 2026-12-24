import Link from 'next/link';
import { Search } from 'lucide-react';
import { requireRole } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import { formatDate, formatJOD } from '@/lib/format';
import { CustomerToggle } from '@/components/admin/CustomerToggle';

type CustomerRow = {
  id: number; name: string; email: string; phone: string; active: number; created_at: string;
  order_count: number; total_spent: number;
};

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireRole('ADMIN', 'STAFF');
  const { q = '' } = await searchParams;
  const customers = queryAll<CustomerRow>(
    `SELECT u.id, u.name, u.email, u.phone, u.active, u.created_at,
       COUNT(o.id) AS order_count,
       COALESCE(SUM(CASE WHEN o.status != 'CANCELLED' THEN o.total_fils ELSE 0 END), 0) AS total_spent
     FROM users u LEFT JOIN orders o ON o.user_id = u.id
     WHERE u.role = 'CUSTOMER' AND (? = '' OR u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)
     GROUP BY u.id ORDER BY u.created_at DESC`,
    q, `%${q}%`, `%${q}%`, `%${q}%`,
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">قاعدة العملاء</p>
        <h1 className="font-serif text-3xl font-bold text-ink">إدارة العملاء</h1>
      </div>

      <form action="/admin/customers" className="card-surface flex max-w-lg gap-2 p-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input name="q" defaultValue={q} placeholder="ابحث بالاسم أو البريد أو الهاتف..." className="field-input pr-9" />
        </div>
        <button type="submit" className="btn-primary !py-2">بحث</button>
      </form>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-right text-sm">
            <thead className="bg-paper-warm text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">العميل</th>
                <th className="px-4 py-3 font-semibold">الهاتف</th>
                <th className="px-4 py-3 font-semibold">الطلبات</th>
                <th className="px-4 py-3 font-semibold">إجمالي الإنفاق</th>
                <th className="px-4 py-3 font-semibold">تاريخ التسجيل</th>
                <th className="px-4 py-3 font-semibold">الحالة</th>
                <th className="px-4 py-3 font-semibold">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-paper-warm/40">
                  <td className="px-4 py-3">
                    <p className="font-bold text-ink">{c.name}</p>
                    <p className="text-xs text-ink-muted" dir="ltr">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs" dir="ltr">{c.phone}</td>
                  <td className="px-4 py-3 font-semibold">{c.order_count}</td>
                  <td className="px-4 py-3 font-semibold">{formatJOD(c.total_spent)}</td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(c.created_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${c.active ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
                      {c.active ? 'نشط' : 'معطّل'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link href={`/admin/orders?q=${encodeURIComponent(c.phone)}`} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:border-amber">طلباته</Link>
                      <CustomerToggle id={c.id} active={c.active} />
                    </div>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && <tr><td colSpan={7} className="py-12 text-center text-sm text-ink-muted">لا يوجد عملاء مطابقون.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
