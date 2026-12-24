'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { AddToCartButton } from './AddToCartButton';

export function QuantityPurchase({ bookId, stock }: { bookId: number; stock: number }) {
  const [qty, setQty] = useState(1);
  const inStock = stock > 0;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-sm font-semibold text-ink">الكمية:</span>
        <div className="inline-flex items-center rounded-xl border border-line bg-white">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={!inStock || qty <= 1}
            className="p-2.5 text-ink hover:bg-paper-warm disabled:opacity-30" aria-label="إنقاص">
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-[3rem] text-center text-sm font-bold">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(stock, 99, q + 1))} disabled={!inStock || qty >= Math.min(stock, 99)}
            className="p-2.5 text-ink hover:bg-paper-warm disabled:opacity-30" aria-label="زيادة">
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <span className="text-xs text-ink-muted">{inStock ? `متوفر: ${stock} نسخة` : 'غير متوفر حالياً'}</span>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <AddToCartButton bookId={bookId} inStock={inStock} quantity={qty} variant="primary" className="flex-1" />
        <AddToCartButton bookId={bookId} inStock={inStock} quantity={qty} variant="buy" className="flex-1" />
      </div>
    </div>
  );
}
