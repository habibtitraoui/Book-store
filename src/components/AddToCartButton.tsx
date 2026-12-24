'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ShoppingBag, ShoppingCart } from 'lucide-react';
import { addToCartAction } from '@/actions/cart';

type Props = {
  bookId: number;
  inStock: boolean;
  quantity?: number;
  variant?: 'primary' | 'card' | 'buy';
  className?: string;
};

export function AddToCartButton({ bookId, inStock, quantity = 1, variant = 'primary', className = '' }: Props) {
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const isBuy = variant === 'buy';
  const label = !inStock ? 'غير متوفر' : isBuy ? 'اشترِ الآن' : done ? 'أُضيف للسلة' : 'أضف إلى السلة';

  function onClick() {
    setError('');
    startTransition(async () => {
      const res = await addToCartAction(bookId, quantity);
      if (!res.ok) {
        setError(res.message ?? 'تعذّر الإضافة');
        return;
      }
      setDone(true);
      router.refresh();
      if (isBuy) router.push('/checkout');
      else setTimeout(() => setDone(false), 2200);
    });
  }

  const base = variant === 'card'
    ? 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-paper-card text-ink transition hover:border-amber hover:bg-amber hover:text-white disabled:opacity-40'
    : isBuy
      ? 'btn-accent w-full'
      : 'btn-primary w-full';

  return (
    <span className="inline-flex flex-col items-stretch gap-1">
      <button
        type="button"
        disabled={!inStock || pending}
        onClick={onClick}
        className={`${base} ${className}`}
        aria-label={label}
        title={error || label}
      >
        {pending ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : done && !isBuy ? (
          <Check className="h-4 w-4" />
        ) : variant === 'card' ? (
          <ShoppingCart className="h-4 w-4" />
        ) : isBuy ? (
          <ShoppingBag className="h-4 w-4" />
        ) : (
          <ShoppingCart className="h-4 w-4" />
        )}
        {variant !== 'card' && <span>{label}</span>}
      </button>
      {error && variant !== 'card' && <span className="text-xs text-red-700">{error}</span>}
    </span>
  );
}
