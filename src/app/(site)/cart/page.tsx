import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShoppingCart, Truck } from 'lucide-react';
import { BookCover } from '@/components/BookCover';
import { CartItemControls } from '@/components/CartItemControls';
import { CouponForm } from '@/components/CouponForm';
import { calculateTotals, getCartLines } from '@/lib/cart';
import { COUPON_COOKIE } from '@/lib/constants';
import { formatJOD } from '@/lib/format';
import { getSettings } from '@/lib/settings';
import { cookies } from 'next/headers';

export const metadata: Metadata = { title: 'سلة التسوق', robots: { index: false, follow: false } };

export default async function CartPage() {
  const lines = await getCartLines();
  const couponCode = (await cookies()).get(COUPON_COOKIE)?.value ?? '';
  const totals = await calculateTotals(lines, couponCode);
  const settings = await getSettings();
  const progress = totals.freeShippingThreshold > 0
    ? Math.min(100, Math.round(((totals.subtotal - totals.discount) / totals.freeShippingThreshold) * 100)) : 100;

  return (
    <div className="container-site py-10">
      <div className="mb-8">
        <p className="eyebrow mb-1">خطوةٌ واحدة قبل القراءة</p>
        <h1 className="font-serif text-4xl font-bold text-ink">سلة التسوق</h1>
      </div>

      {lines.length === 0 ? (
        <div className="card-surface flex flex-col items-center py-20 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-paper-warm text-amber-dark">
            <ShoppingCart className="h-8 w-8" />
          </span>
          <h2 className="mt-5 font-serif text-2xl font-bold text-ink">سلتك فارغة الآن</h2>
          <p className="mt-2 text-sm text-ink-muted">ابدأ باختيار كتابٍ يثير فضولك، وأضفه إلى السلة.</p>
          <Link href="/books" className="btn-primary mt-6">تصفّح الكتب <ArrowLeft className="h-4 w-4" /></Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {settings.free_shipping_threshold_fils > 0 && (
              <div className="rounded-2xl border border-line bg-paper-card p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Truck className="h-4 w-4 text-amber" />
                  {totals.freeShippingRemaining === 0
                    ? 'أحسنت! حصلت على شحن مجاني لطلبك.'
                    : `أضف بقيمة ${formatJOD(totals.freeShippingRemaining)} لتحصل على شحن مجاني`}
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper-warm">
                  <div className="h-full rounded-full bg-amber transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {lines.map((l) => {
              const outOfStock = l.stock === 0 || !l.published || l.archived;
              const qtyExceeds = l.quantity > l.stock;
              return (
                <div key={l.bookId} className="card-surface flex gap-4 p-4 sm:p-5">
                  <Link href={`/books/${l.slug}`} className="w-20 shrink-0 sm:w-24">
                    <BookCover title={l.title} author={l.author} styleKey={l.cover_style} image={l.cover_image || undefined} size="sm" />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-ink">
                          <Link href={`/books/${l.slug}`} className="hover:text-amber-dark">{l.title}</Link>
                        </h3>
                        <p className="text-xs text-ink-muted">{l.author}</p>
                      </div>
                      <p className="text-base font-bold text-ink">{formatJOD(l.price_fils * l.quantity)}</p>
                    </div>
                    {(outOfStock || qtyExceeds) && (
                      <p className="text-xs font-semibold text-red-700">
                        {outOfStock ? 'هذا الكتاب غير متوفر حالياً، يرجى إزالته.' : `المتاح فقط ${l.stock} نسخة، يرجى تعديل الكمية.`}
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <CartItemControls bookId={l.bookId} quantity={l.quantity} stock={l.stock} />
                      <span className="text-xs text-ink-muted">{formatJOD(l.price_fils)} / نسخة</span>
                    </div>
                  </div>
                </div>
              );
            })}

            <Link href="/books" className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-dark hover:underline">
              <ArrowLeft className="h-4 w-4" /> متابعة التسوق
            </Link>
          </div>

          <aside className="h-fit card-surface space-y-5 p-6 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl font-bold text-ink">ملخّص الطلب</h2>
            <CouponForm initialCode={couponCode} />
            <div className="space-y-3 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><span className="text-ink-muted">المجموع الفرعي</span><span className="font-semibold">{formatJOD(totals.subtotal)}</span></div>
              {totals.discount > 0 && <div className="flex justify-between text-emerald-800"><span>الخصم</span><span className="font-semibold">− {formatJOD(totals.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-ink-muted">رسوم التوصيل</span><span className="font-semibold">{totals.shipping === 0 ? 'مجاني' : formatJOD(totals.shipping)}</span></div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink">
                <span>الإجمالي</span><span>{formatJOD(totals.total)}</span>
              </div>
            </div>
            {totals.error && <p className="rounded-xl bg-amber/10 px-3 py-2 text-xs text-red-700">{totals.error}</p>}
            <Link href="/checkout" className="btn-accent w-full">إتمام الطلب <ArrowLeft className="h-4 w-4" /></Link>
            <p className="text-center text-[11px] text-ink-muted">الدفع عند الاستلام أو التحويل البنكي متاح</p>
          </aside>
        </div>
      )}
    </div>
  );
}
