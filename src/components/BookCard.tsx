import Link from 'next/link';
import { BookCover } from './BookCover';
import { AddToCartButton } from './AddToCartButton';
import { formatJOD } from '@/lib/format';
import type { Book } from '@/lib/types';

export function BookCard({ book }: { book: Book }) {
  const discount = book.compare_at_fils > book.price_fils
    ? Math.round((1 - book.price_fils / book.compare_at_fils) * 100)
    : 0;
  const inStock = book.stock > 0 && book.published === 1 && book.archived === 0;

  return (
    <article className="group card-surface relative flex flex-col overflow-hidden p-4 transition duration-300 hover:-translate-y-1 hover:border-amber/40 hover:shadow-book">
      <div className="relative mb-4">
        <Link href={`/books/${book.slug}`} className="block">
          <BookCover
            title={book.title}
            author={book.author}
            styleKey={book.cover_style}
            image={book.cover_image || undefined}
            className="transition duration-500 group-hover:scale-[1.02]"
          />
        </Link>
        <div className="absolute right-2 top-2 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="rounded-md bg-amber px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
              خصم {discount}%
            </span>
          )}
          {book.bestseller === 1 && (
            <span className="rounded-md bg-ink/90 px-2 py-0.5 text-[11px] font-semibold text-paper">الأكثر مبيعاً</span>
          )}
        </div>
        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-paper/70 backdrop-blur-[1px]">
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-paper">نفد من المخزون</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col">
        {book.category_name && (
          <Link
            href={`/books?category=${book.category_slug}`}
            className="mb-1 text-[11px] font-semibold text-amber hover:underline"
          >
            {book.category_name}
          </Link>
        )}
        <h3 className="font-serif text-lg font-bold leading-snug text-ink">
          <Link href={`/books/${book.slug}`} className="transition hover:text-amber-dark">
            {book.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-xs font-medium text-ink-muted">{book.author}</p>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted/90">{book.short_description}</p>

        <div className="mt-auto flex flex-col gap-3 pt-4">
          <div className="flex items-end justify-between gap-2">
            <div className="flex flex-col">
              {book.compare_at_fils > book.price_fils && (
                <span className="text-xs text-ink-muted line-through">{formatJOD(book.compare_at_fils)}</span>
              )}
              <span className="text-base font-bold text-ink">{formatJOD(book.price_fils)}</span>
            </div>
            <AddToCartButton bookId={book.id} inStock={inStock} variant="card" />
          </div>
          <AddToCartButton bookId={book.id} inStock={inStock} variant="buy" />
        </div>
      </div>
    </article>
  );
}
