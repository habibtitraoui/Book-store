import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { CheckCircle2, Circle, Package, Truck } from 'lucide-react';
import { OrderVerification } from '@/components/OrderVerification';
import { getCurrentUser } from '@/lib/auth';
import { formatDate, formatJOD, formatNumber, ORDER_STATUS } from '@/lib/format';
import { getOrderWithItems } from '@/lib/queries';
import { getSettings } from '@/lib/settings';

export const metadata: Metadata = { title: 'تفاصيل الطلب', robots: { index: false, follow: false } };

const STEPS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] as const;

export default async function OrderDetailPage({ params, searchParams }: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { number } = await params;
  const { new: isNew } = await searchParams;
  const data = await getOrderWithItems(number);
  if (!data) notFound();
  const { order, items } = data;
  const user = await getCurrentUser();
  const jar = await cookies();
  const owner = (user && (order.user_id === user.id || user.role === 'ADMIN' || user.role === 'STAFF'))
    || jar.has(`bs_order_${order.order_number}`)
    || isNew === '1';

  if (!owner) {
    return (
      <div className="container-site py-10">
        <h1 className="text-center font-serif text-3xl font-bold text-ink">الطلب {order.order_number}</h1>
        <OrderVerification orderNumber={order.order_number} />
      </div>
    );
  }

  const settings = await getSettings();
  const currentStep = STEPS.indexOf(order.status as (typeof STEPS)[number]);
  const stepIndex = currentStep === -1 ? 0 : currentStep;

  return (
    <div className="container-site max-w-4xl py-10">
      {isNew === '1' && (
        <div className="mb-8 flex flex-col items-center rounded-3xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-700" />
          <h1 className="mt-3 font-serif text-3xl font-bold text-ink">شكراً لك! تم استلام طلبك</h1>
          <p className="mt-2 text-sm text-ink-muted">
            سيتواصل معك فريق المكتبة لتأكيد الطلب وترتيب التوصيل. يمكنك متابعة الحالة من هذه الصفحة في أيّ وقت.
          </p>
        </div>
      )}

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">تفاصيل الطلب</p>
          <h1 className="font-serif text-3xl font-bold text-ink" dir="ltr">{order.order_number}</h1>
          <p className="mt-1 text-xs text-ink-muted">تاريخ الطلب: {formatDate(order.created_at, true)}</p>
        </div>
        <span className="rounded-full bg-amber-soft px-4 py-2 text-sm font-bold text-amber-dark">
          {ORDER_STATUS[order.status as keyof typeof ORDER_STATUS] ?? order.status}
        </span>
      </div>

      {order.status !== 'CANCELLED' && (
        <div className="card-surface mb-8 overflow-x-auto p-6">
          <div className="flex min-w-[560px] items-center justify-between gap-2">
            {STEPS.map((step, i) => {
              const done = i <= stepIndex;
              return (
                <div key={step} className="flex flex-1 flex-col items-center gap-2 text-center">
                  {done ? <CheckCircle2 className="h-7 w-7 text-amber" /> : <Circle className="h-7 w-7 text-line" />}
                  <span className={`text-xs font-semibold ${done ? 'text-ink' : 'text-ink-muted'}`}>
                    {ORDER_STATUS[step]}
                  </span>
                  {i < STEPS.length - 1 && <span className="-mt-6 hidden" />}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card-surface p-6">
          <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-bold text-ink"><Truck className="h-5 w-5 text-amber" /> بيانات التوصيل</h2>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-ink-muted">الاسم</dt><dd className="font-semibold">{order.customer_name}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-muted">الهاتف</dt><dd className="font-semibold" dir="ltr">{order.customer_phone}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-muted">المدينة</dt><dd className="font-semibold">{order.city}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-muted">المنطقة</dt><dd className="font-semibold">{order.area}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-muted">العنوان</dt><dd className="text-left font-semibold">{order.address}</dd></div>
            {order.delivery_notes && <div className="flex justify-between gap-4"><dt className="text-ink-muted">ملاحظات</dt><dd className="text-left">{order.delivery_notes}</dd></div>}
          </dl>
        </div>

        <div className="card-surface p-6">
          <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-bold text-ink"><Package className="h-5 w-5 text-amber" /> ملخص الدفع</h2>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between"><dt className="text-ink-muted">طريقة الدفع</dt><dd className="font-semibold">{order.payment_method === 'COD' ? 'الدفع عند الاستلام' : 'تحويل بنكي'}</dd></div>
            {order.payment_method === 'BANK' && (
              <div className="rounded-xl bg-paper-warm p-3 text-xs text-ink-soft">
                {settings.bank_name} — <span dir="ltr">{settings.bank_iban}</span>
              </div>
            )}
            <div className="flex justify-between"><dt className="text-ink-muted">المجموع الفرعي</dt><dd className="font-semibold">{formatJOD(order.subtotal_fils)}</dd></div>
            {order.discount_fils > 0 && <div className="flex justify-between text-emerald-800"><dt>الخصم {order.coupon_code && `(${order.coupon_code})`}</dt><dd className="font-semibold">− {formatJOD(order.discount_fils)}</dd></div>}
            <div className="flex justify-between"><dt className="text-ink-muted">التوصيل</dt><dd className="font-semibold">{order.shipping_fils === 0 ? 'مجاني' : formatJOD(order.shipping_fils)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink"><dt>الإجمالي</dt><dd>{formatJOD(order.total_fils)}</dd></div>
          </dl>
        </div>
      </div>

      <div className="card-surface mt-6 p-6">
        <h2 className="mb-4 font-serif text-xl font-bold text-ink">الكتب في هذا الطلب</h2>
        <div className="divide-y divide-line">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div>
                <p className="font-bold text-ink">{item.title_snapshot}</p>
                <p className="text-xs text-ink-muted">{item.author_snapshot} · {formatNumber(item.quantity)} × {formatJOD(item.unit_price_fils)}</p>
              </div>
              <span className="font-bold text-ink">{formatJOD(item.line_total_fils)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/books" className="btn-primary">متابعة التصفّح</Link>
        <Link href="/contact" className="btn-outline">لديك استفسار عن الطلب؟</Link>
      </div>
    </div>
  );
}
