'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function OrderLookupForm() {
  const [number, setNumber] = useState('');
  const router = useRouter();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/orders/${number.trim().toUpperCase()}`);
      }}
      className="card-surface mt-8 space-y-4 p-6"
    >
      <label htmlFor="order-number" className="field-label">رقم الطلب</label>
      <input id="order-number" value={number} onChange={(e) => setNumber(e.target.value)} required dir="ltr"
        placeholder="AF-2026-XXXXXX" className="field-input text-left" />
      <button type="submit" className="btn-primary w-full">عرض حالة الطلب</button>
    </form>
  );
}
