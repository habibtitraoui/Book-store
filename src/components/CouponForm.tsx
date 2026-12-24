'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Tag } from 'lucide-react';
import { applyCouponAction } from '@/actions/cart';

export function CouponForm({ initialCode = '' }: { initialCode?: string }) {
  const [code, setCode] = useState(initialCode);
  const [message, setMessage] = useState('');
  const [ok, setOk] = useState(true);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await applyCouponAction(code);
      setOk(res.ok);
      setMessage(res.message);
      if (res.ok) setCode(res.code);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <label htmlFor="coupon" className="field-label">هل لديك رمز خصم؟</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            id="coupon" value={code} onChange={(e) => setCode(e.target.value)}
            placeholder="مثال: AFOQ10" dir="ltr"
            className="field-input pr-9 text-left uppercase"
          />
        </div>
        <button type="submit" disabled={pending} className="btn-outline shrink-0 !py-2.5">
          {pending ? '...' : 'تطبيق'}
        </button>
      </div>
      {message && <p className={`text-xs ${ok ? 'text-emerald-700' : 'text-red-700'}`}>{message}</p>}
    </form>
  );
}
