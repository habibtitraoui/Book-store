'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { verifyOrderTracking } from '@/actions/checkout';

export function OrderVerification({ orderNumber }: { orderNumber: string }) {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await verifyOrderTracking(orderNumber, phone);
      if (!res.ok) setError(res.error ?? 'تعذّر التحقق');
      else router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-8 max-w-md card-surface space-y-4 p-6 text-center">
      <Lock className="mx-auto h-8 w-8 text-amber-dark" />
      <h2 className="font-serif text-xl font-bold text-ink">تحقّق من ملكية الطلب</h2>
      <p className="text-xs text-ink-muted">أدخل رقم الهاتف المستخدم عند إتمام الطلب لعرض تفاصيله.</p>
      <input value={phone} onChange={(e) => setPhone(e.target.value)} required dir="ltr"
        placeholder="0791234567" className="field-input text-left" />
      {error && <p className="text-xs text-red-700">{error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? 'جارٍ التحقق...' : 'عرض تفاصيل الطلب'}
      </button>
    </form>
  );
}
