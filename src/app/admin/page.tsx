import Link from 'next/link';
import {
  AlertTriangle, BookOpen, CheckCircle2, Clock, DollarSign, Package, ShoppingBag, Users,
} from 'lucide-react';
import { requireRole } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import { formatDate, formatJOD, formatNumber, ORDER_STATUS } from '@/lib/format';
import { getDashboardStats } from '@/lib/queries';
import type { Book, Order } from '@/lib/types';

export default async function AdminOverview() {
  await requireRole('ADMIN', 'STAFF');
  const stats = getDashboardStats();
  const recentOrders = queryAll<Order>('SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT 6');
  const lowStock = queryAll<Book>('SELECT * FROM books WHERE stock <= 5 AND archived = 0 ORDER BY stock ASC LIMIT 6');
  const maxDay = Math.max(1, ...stats.salesByDay.map((d) => d.total));

  const cards = [
    { label: 'إجمالي الإيرادات', value: formatJOD(stats.revenueFils), icon: DollarSign, tone: 'bg-amber-soft text-amber-dark' },
    { label: 'إجمالي الطلبات', value: formatNumber(stats.totalOrders), icon: ShoppingBag, tone: 'bg-emerald-50 text-emerald-800' },
    { label: 'طلبات قيد الانتظار', value: formatNumber(stats.pendingOrders), icon: Clock, tone: 'bg-amber/10 text-amber-dark' },
    { label: 'طلبات مكتملة', value: formatNumber(stats.completedOrders), icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-800' },
    { label: 'العملاء المسجّلون', value: formatNumber(stats.customers), icon: Users, tone: 'bg-sky-50 text-sky-800' },
    { label: 'الكتب المتاحة', value: formatNumber(stats.books), icon: BookOpen, tone: 'bg-violet-50 text-violet-800' },
    { label: 'مخزون منخفض', value: formatNumber(stats.lowStock), icon: AlertTriangle, tone: 'bg-red-50 text-red-700' },
    { label: 'نفد من المخزون', value: formatNumber(stats.outOfStock), icon: Package, tone: 'bg-red-50 text-red-700' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-1">لوحة التحكم</p>
        <h1 className="font-serif text-3xl font-bold text-ink">نظرة عامة على المكتبة</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card-surface flex items-center gap-4 p-5">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.tone}`}>
              <c.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-ink-muted">{c.label}</p>
              <p className="mt-0.5 font-serif text-2xl font-bold text-ink">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="card-surface p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-ink">أداء المبيعات (آخر ١٤ يوماً)</h2>
            <span className="text-xs text-ink-muted">بالدينار الأردني</span>
          </div>
          {stats.salesByDay.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-muted">لا توجد مبيعات مسجّلة بعد.</p>
          ) : (
            <div className="flex h-56 items-end gap-2">
              {stats.salesByDay.map((d) => (
                <div key={d.day} className="group flex flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-[10px] font-semibold text-ink-muted opacity-0 transition group-hover:opacity-100">
                    {formatJOD(d.total)}
                  </span>
                  <div
                    className="w-full max-w-[36px] rounded-t-lg bg-ink transition group-hover:bg-amber"
                    style={{ height: `${Math.max(6, Math.round((d.total / maxDay) * 100))}%` }}
                    title={`${d.day}: ${formatJOD(d.total)} (${d.count} طلبات)`}
                  />
                  <span className="text-[9px] text-ink-muted" dir="ltr">{d.day.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-ink">كتب تحتاج انتباهاً</h2>
            <Link href="/admin/inventory" className="text-xs font-bold text-amber-dark hover:underline">إدارة المخزون</Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">كل الكتب متوفرة بكميات جيدة.</p>
          ) : (
            <ul className="divide-y divide-line">
              {lowStock.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{b.title}</p>
                    <p className="text-xs text-ink-muted">{b.author}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${b.stock === 0 ? 'bg-red-50 text-red-700' : 'bg-amber-soft text-amber-dark'}`}>
                    {b.stock === 0 ? 'نفد' : `${formatNumber(b.stock)} نسخ`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-line p-6">
          <h2 className="font-serif text-xl font-bold text-ink">أحدث الطلبات</h2>
          <Link href="/admin/orders" className="text-xs font-bold text-amber-dark hover:underline">عرض جميع الطلبات</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-right text-sm">
            <thead className="bg-paper-warm text-xs text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">رقم الطلب</th>
                <th className="px-5 py-3 font-semibold">العميل</th>
                <th className="px-5 py-3 font-semibold">التاريخ</th>
                <th className="px-5 py-3 font-semibold">الإجمالي</th>
                <th className="px-5 py-3 font-semibold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {recentOrders.map((o) => (
                <tr key={o.id} className="hover:bg-paper-warm/50">
                  <td className="px-5 py-3 font-semibold" dir="ltr"><Link href={`/admin/orders/${o.id}`} className="text-amber-dark hover:underline">{o.order_number}</Link></td>
                  <td className="px-5 py-3">{o.customer_name}</td>
                  <td className="px-5 py-3 text-xs text-ink-muted">{formatDate(o.created_at)}</td>
                  <td className="px-5 py-3 font-semibold">{formatJOD(o.total_fils)}</td>
                  <td className="px-5 py-3"><span className="rounded-full bg-paper-warm px-3 py-1 text-xs font-semibold text-ink-soft">{ORDER_STATUS[o.status as keyof typeof ORDER_STATUS] ?? o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
