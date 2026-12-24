import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LayoutDashboard, Package } from 'lucide-react';
import { AddressesSection, LogoutButton, ProfileForm } from '@/components/AccountForms';
import { getCurrentUser } from '@/lib/auth';
import { queryAll } from '@/lib/db';
import { formatDate, formatJOD, ORDER_STATUS } from '@/lib/format';
import type { Order } from '@/lib/types';

export const metadata: Metadata = { title: 'حسابي', robots: { index: false, follow: false } };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account');
  const addresses = queryAll<{ id: number; label: string; full_name: string; phone: string; city: string; area: string; details: string }>(
    'SELECT id, label, full_name, phone, city, area, details FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC', user.id);
  const orders = queryAll<Order>('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 30', user.id);

  return (
    <div className="container-site py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">مساحتك الخاصة</p>
          <h1 className="font-serif text-4xl font-bold text-ink">أهلاً، {user.name}</h1>
          <p className="mt-1 text-sm text-ink-muted">من هنا تتابع طلباتك وتدير بياناتك وعناوين التوصيل.</p>
        </div>
        <div className="flex items-center gap-4">
          {(user.role === 'ADMIN' || user.role === 'STAFF') && (
            <Link href="/admin" className="btn-outline !py-2 text-xs"><LayoutDashboard className="h-4 w-4" /> لوحة الإدارة</Link>
          )}
          <LogoutButton />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-8">
          <ProfileForm user={{ name: user.name, email: user.email, phone: user.phone }} />
          <AddressesSection addresses={addresses} />
        </div>

        <div className="card-surface h-fit p-6">
          <h2 className="mb-5 flex items-center gap-2 font-serif text-xl font-bold text-ink"><Package className="h-5 w-5 text-amber" /> سجلّ الطلبات</h2>
          {orders.length === 0 ? (
            <div className="py-10 text-center text-sm text-ink-muted">
              لم تُسجّل أيّ طلبات بعد. <Link href="/books" className="font-bold text-amber-dark underline">ابدأ التصفّح</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <Link key={o.id} href={`/orders/${o.order_number}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper p-4 transition hover:border-amber">
                  <div>
                    <p className="text-sm font-bold text-ink" dir="ltr">{o.order_number}</p>
                    <p className="text-xs text-ink-muted">{formatDate(o.created_at)}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-ink">{formatJOD(o.total_fils)}</p>
                    <p className="text-[11px] font-semibold text-amber-dark">{ORDER_STATUS[o.status as keyof typeof ORDER_STATUS] ?? o.status}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <div className="mt-6 border-t border-line pt-4 text-center">
            <Link href="/orders" className="text-xs font-bold text-amber-dark hover:underline">تتبّع طلب برقمه</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
