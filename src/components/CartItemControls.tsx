'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { removeCartItemAction, setCartQuantityAction } from '@/actions/cart';

export function CartItemControls({ bookId, quantity, stock }: { bookId: number; quantity: number; stock: number }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const router = useRouter();

  function update(next: number) {
    if (next === quantity || next > stock) return;
    setError('');
    startTransition(async () => {
      if (next <= 0) {
        const res = await removeCartItemAction(bookId);
        if (!res.ok) setError(res.message ?? 'تعذّر الحذف');
      } else {
        const res = await setCartQuantityAction(bookId, next);
        if (!res.ok) setError(res.message ?? 'تعذّر التحديث');
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="inline-flex items-center rounded-lg border border-line bg-white">
        <button
          type="button" disabled={pending || quantity <= 1} onClick={() => update(quantity - 1)}
          className="p-2 text-ink transition hover:bg-paper-warm disabled:opacity-30" aria-label="إنقاص الكمية"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[2.25rem] text-center text-sm font-semibold">{quantity}</span>
        <button
          type="button" disabled={pending || quantity >= stock} onClick={() => update(quantity + 1)}
          className="p-2 text-ink transition hover:bg-paper-warm disabled:opacity-30" aria-label="زيادة الكمية"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button" disabled={pending} onClick={() => update(0)}
          className="inline-flex items-center gap-1 text-xs text-red-700/80 transition hover:text-red-800"
        >
          <Trash2 className="h-3.5 w-3.5" /> إزالة
        </button>
        {error && <span className="text-xs text-red-700">{error}</span>}
      </div>
    </div>
  );
}
