'use client';

import { useActionState, useState } from 'react';
import { Banknote, CreditCard, ShieldCheck, Truck } from 'lucide-react';
import { placeOrderAction } from '@/actions/checkout';
import { JORDAN_CITIES, formatJOD, formatNumber } from '@/lib/format';
import type { SiteSettings } from '@/lib/settings';
import type { CartLine, Totals } from '@/lib/types';

type SavedAddress = {
  id: number; label: string; full_name: string; phone: string; city: string; area: string; details: string; notes: string;
};

export function CheckoutForm({
  lines, totals, couponCode, settings, addresses = [],
}: {
  lines: CartLine[];
  totals: Totals & { error: string };
  couponCode: string;
  settings: SiteSettings;
  addresses?: SavedAddress[];
}) {
  const [state, action, pending] = useActionState(placeOrderAction, {});
  const [payment, setPayment] = useState<'COD' | 'BANK'>(settings.payment_cod ? 'COD' : 'BANK');

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <form action={action} className="space-y-6">
        {addresses.length > 0 && (
          <div className="card-surface p-5">
            <h2 className="mb-3 text-sm font-bold text-ink">عناوينك المحفوظة</h2>
            <div className="flex flex-wrap gap-2">
              {addresses.map((a) => (
                <button
                  key={a.id} type="button"
                  onClick={() => {
                    const form = document.querySelector('form') as HTMLFormElement | null;
                    if (!form) return;
                    (form.elements.namedItem('fullName') as HTMLInputElement).value = a.full_name;
                    (form.elements.namedItem('phone') as HTMLInputElement).value = a.phone;
                    (form.elements.namedItem('city') as HTMLSelectElement).value = a.city;
                    (form.elements.namedItem('area') as HTMLInputElement).value = a.area;
                    (form.elements.namedItem('address') as HTMLInputElement).value = a.details;
                    (form.elements.namedItem('notes') as HTMLTextAreaElement).value = a.notes;
                  }}
                  className="rounded-xl border border-line bg-paper-warm px-3 py-2 text-right text-xs transition hover:border-amber"
                >
                  <span className="font-bold text-ink">{a.label}</span> — {a.city}، {a.area}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="card-surface space-y-4 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-ink">بيانات المستلم</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="field-label">الاسم الكامل *</label>
              <input id="fullName" name="fullName" required className="field-input" placeholder="الاسم الثلاثي" />
            </div>
            <div>
              <label htmlFor="phone" className="field-label">رقم الهاتف *</label>
              <input id="phone" name="phone" required dir="ltr" className="field-input text-left" placeholder="0791234567" />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="field-label">البريد الإلكتروني (اختياري)</label>
            <input id="email" name="email" type="email" dir="ltr" className="field-input text-left" placeholder="name@example.com" />
          </div>
        </div>

        <div className="card-surface space-y-4 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-ink">عنوان التوصيل</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="field-label">المحافظة *</label>
              <select id="city" name="city" required defaultValue="" className="field-input">
                <option value="" disabled>اختر المحافظة</option>
                {JORDAN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="area" className="field-label">المنطقة / الحي *</label>
              <input id="area" name="area" required className="field-input" placeholder="مثال: عبدون، الصويفية..." />
            </div>
          </div>
          <div>
            <label htmlFor="address" className="field-label">العنوان بالتفصيل *</label>
            <textarea id="address" name="address" required rows={3} className="field-input" placeholder="الشارع، رقم البناية، الطابق، علامة مميّزة..." />
          </div>
          <div>
            <label htmlFor="notes" className="field-label">ملاحظات التوصيل (اختياري)</label>
            <textarea id="notes" name="notes" rows={2} className="field-input" placeholder="وقت مناسب للتوصيل أو تعليمات إضافية..." />
          </div>
        </div>

        <div className="card-surface space-y-4 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-ink">طريقة الدفع</h2>
          <div className="space-y-3">
            {settings.payment_cod && (
              <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${payment === 'COD' ? 'border-amber bg-amber-soft/50' : 'border-line bg-white'}`}>
                <input type="radio" name="paymentMethod" value="COD" checked={payment === 'COD'} onChange={() => setPayment('COD')} className="h-4 w-4 accent-[#B86B3A]" />
                <Truck className="h-5 w-5 text-amber-dark" />
                <span className="flex-1">
                  <span className="block text-sm font-bold text-ink">الدفع عند الاستلام (COD)</span>
                  <span className="text-xs text-ink-muted">ادفع نقداً للمندوب عند وصول طلبك</span>
                </span>
              </label>
            )}
            {settings.payment_bank && (
              <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${payment === 'BANK' ? 'border-amber bg-amber-soft/50' : 'border-line bg-white'}`}>
                <input type="radio" name="paymentMethod" value="BANK" checked={payment === 'BANK'} onChange={() => setPayment('BANK')} className="h-4 w-4 accent-[#B86B3A]" />
                <Banknote className="h-5 w-5 text-amber-dark" />
                <span className="flex-1">
                  <span className="block text-sm font-bold text-ink">تحويل بنكي</span>
                  <span className="text-xs text-ink-muted">
                    {settings.bank_name} {settings.bank_iban ? `• ${settings.bank_iban}` : ''} — يُؤكّد الطلب بعد استلام التحويل
                  </span>
                </span>
              </label>
            )}
          </div>
        </div>

        {state.error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{state.error}</p>
        )}

        <button type="submit" disabled={pending || lines.length === 0} className="btn-accent w-full !py-4 !text-base">
          <CreditCard className="h-5 w-5" /> {pending ? 'جارٍ تسجيل الطلب...' : `تأكيد الطلب · ${formatJOD(totals.total)}`}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-ink-muted">
          <ShieldCheck className="h-4 w-4 text-amber" /> بياناتك تُستخدم لتنفيذ الطلب فقط ولا نخزّن أيّ بيانات دفع حسّاسة.
        </p>
      </form>

      <aside className="h-fit card-surface space-y-5 p-6 lg:sticky lg:top-28">
        <h2 className="font-serif text-2xl font-bold text-ink">ملخّص السلة</h2>
        <div className="space-y-3 divide-y divide-line">
          {lines.map((l) => (
            <div key={l.bookId} className="flex items-start justify-between gap-3 pt-3 first:pt-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">{l.title}</p>
                <p className="text-xs text-ink-muted">{formatNumber(l.quantity)} × {formatJOD(l.price_fils)}</p>
              </div>
              <span className="shrink-0 text-sm font-semibold text-ink">{formatJOD(l.price_fils * l.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="space-y-3 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><span className="text-ink-muted">المجموع الفرعي</span><span className="font-semibold">{formatJOD(totals.subtotal)}</span></div>
          {totals.discount > 0 && <div className="flex justify-between text-emerald-800"><span>الخصم {couponCode ? `(${couponCode})` : ''}</span><span className="font-semibold">− {formatJOD(totals.discount)}</span></div>}
          <div className="flex justify-between"><span className="text-ink-muted">التوصيل</span><span className="font-semibold">{totals.shipping === 0 ? 'مجاني' : formatJOD(totals.shipping)}</span></div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-bold text-ink">
            <span>الإجمالي</span><span>{formatJOD(totals.total)}</span>
          </div>
        </div>
        {totals.error && <p className="rounded-xl bg-amber/10 px-3 py-2 text-xs text-red-700">{totals.error}</p>}
      </aside>
    </div>
  );
}
