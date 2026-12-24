import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { AlertTriangle } from 'lucide-react';
import { CheckoutForm } from '@/components/CheckoutForm';
import { calculateTotals, validateCartForCheckout } from '@/lib/cart';
import { COUPON_COOKIE } from '@/lib/constants';
import { queryAll } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getSettings } from '@/lib/settings';

export const metadata: Metadata = { title: 'إتمام الطلب', robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const { lines, errors } = await validateCartForCheckout();
  if (lines.length === 0) redirect('/cart');
  const couponCode = (await cookies()).get(COUPON_COOKIE)?.value ?? '';
  const totals = calculateTotals(lines, couponCode);
  const settings = getSettings();
  const user = await getCurrentUser();
  const addresses = user
    ? queryAll<{ id: number; label: string; full_name: string; phone: string; city: string; area: string; details: string; notes: string }>(
        'SELECT id, label, full_name, phone, city, area, details, notes FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC', user.id)
    : [];

  return (
    <div className="container-site py-10">
      <div className="mb-8">
        <p className="eyebrow mb-1">آخر خطوة</p>
        <h1 className="font-serif text-4xl font-bold text-ink">إتمام الطلب</h1>
        <p className="mt-2 text-sm text-ink-muted">أكمل بيانات التوصيل وسنجهّز كتبك بعناية.</p>
      </div>

      {errors.length > 0 && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-red-800"><AlertTriangle className="h-4 w-4" /> يرجى مراجعة السلة قبل إتمام الطلب</div>
          <ul className="mt-2 list-disc pr-6 text-xs text-red-700">{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
          <Link href="/cart" className="mt-3 inline-block text-xs font-bold text-red-800 underline">تعديل السلة</Link>
        </div>
      )}

      <CheckoutForm
        lines={lines}
        totals={{ ...totals, error: totals.error }}
        couponCode={couponCode}
        settings={settings}
        addresses={addresses}
      />
    </div>
  );
}
