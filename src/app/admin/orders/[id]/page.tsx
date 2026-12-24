import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { queryAll, queryOne } from '@/lib/db';
import { formatDate, formatJOD, formatNumber, ORDER_STATUS } from '@/lib/format';
import type { Order, OrderItem } from '@/lib/types';
import { OrderNotesForm, OrderStatusForm, PaymentStatusForm } from '@/components/admin/OrderControls';

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('ADMIN', 'STAFF');
  const { id } = await params;
  const order = queryOne<Order>('SELECT * FROM orders WHERE id = ?', Number(id));
  if (!order) notFound();
  const items = queryAll<OrderItem>('SELECT * FROM order_items WHERE order_id = ? ORDER BY id', order.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">تفاصيل طلب</p>
          <h1 className="font-serif text-3xl font-bold text-ink" dir="ltr">{order.order_number}</h1>
          <p className="mt-1 text-xs text-ink-muted">{formatDate(order.created_at, true)}</p>
        </div>
        <Link href="/admin/orders" className="btn-outline !py-2 text-xs">العودة للطلبات</Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <div className="card-surface p-6">
            <h2 className="mb-4 font-serif text-xl font-bold text-ink">الكتب المطلوبة</h2>
            <div className="divide-y divide-line">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-bold text-ink">{item.title_snapshot}</p>
                    <p className="text-xs text-ink-muted">{item.author_snapshot} · {formatNumber(item.quantity)} × {formatJOD(item.unit_price_fils)}</p>
                  </div>
                  <span className="font-bold">{formatJOD(item.line_total_fils)}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><span className="text-ink-muted">المجموع الفرعي</span><span>{formatJOD(order.subtotal_fils)}</span></div>
              {order.discount_fils > 0 && <div className="flex justify-between text-emerald-800"><span>الخصم ({order.coupon_code})</span><span>− {formatJOD(order.discount_fils)}</span></div>}
              <div className="flex justify-between"><span className="text-ink-muted">التوصيل</span><span>{order.shipping_fils === 0 ? 'مجاني' : formatJOD(order.shipping_fils)}</span></div>
              <div className="flex justify-between text-base font-bold text-ink"><span>الإجمالي</span><span>{formatJOD(order.total_fils)}</span></div>
            </div>
          </div>

          <div className="card-surface p-6">
            <h2 className="mb-4 font-serif text-xl font-bold text-ink">بيانات العميل والتوصيل</h2>
            <dl className="grid gap-3 sm:grid-cols-2 text-sm">
              {[
                ['الاسم', order.customer_name],
                ['الهاتف', order.customer_phone],
                ['البريد الإلكتروني', order.customer_email || '—'],
                ['المدينة', order.city],
                ['المنطقة', order.area],
                ['طريقة الدفع', order.payment_method === 'COD' ? 'الدفع عند الاستلام' : 'تحويل بنكي'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-paper-warm/70 px-4 py-2.5">
                  <dt className="text-[11px] text-ink-muted">{k}</dt>
                  <dd className="font-semibold text-ink" dir={k === 'الهاتف' || k === 'البريد الإلكتروني' ? 'ltr' : undefined}>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 rounded-xl bg-paper-warm/70 px-4 py-3 text-sm">
              <p className="text-[11px] text-ink-muted">العنوان التفصيلي</p>
              <p className="font-semibold text-ink">{order.address}</p>
              {order.delivery_notes && <p className="mt-1 text-xs text-ink-muted">ملاحظات: {order.delivery_notes}</p>}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-surface space-y-5 p-6">
            <h2 className="font-serif text-xl font-bold text-ink">معالجة الطلب</h2>
            <div className="rounded-xl bg-paper-warm p-3 text-sm">
              <span className="text-ink-muted">الحالة الحالية: </span>
              <span className="font-bold text-amber-dark">{ORDER_STATUS[order.status as keyof typeof ORDER_STATUS] ?? order.status}</span>
            </div>
            <OrderStatusForm orderId={order.id} status={order.status} />
            <PaymentStatusForm orderId={order.id} status={order.payment_status} />
            <OrderNotesForm orderId={order.id} notes={order.internal_notes} />
          </div>
        </div>
      </div>
    </div>
  );
}
