import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookOpen, Calendar, FileText, Globe, Languages, Library, Package, Tag, Truck } from 'lucide-react';
import { BookCover } from '@/components/BookCover';
import { BookCard } from '@/components/BookCard';
import { QuantityPurchase } from '@/components/QuantityPurchase';
import { getBookBySlug, getRelatedBooks } from '@/lib/queries';
import { formatJOD, formatNumber } from '@/lib/format';
import { getSettings } from '@/lib/settings';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book) return { title: 'الكتاب غير موجود' };
  const title = `${book.title} — ${book.author}`;
  return {
    title,
    description: book.short_description || book.description.slice(0, 160),
    alternates: { canonical: `/books/${book.slug}` },
    openGraph: { title, description: book.short_description, type: 'article' },
  };
}

export default async function BookDetailsPage({ params }: Props) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book) notFound();
  const related = await getRelatedBooks(book, 4);
  const settings = await getSettings();
  const discount = book.compare_at_fils > book.price_fils
    ? Math.round((1 - book.price_fils / book.compare_at_fils) * 100) : 0;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.title,
    author: { '@type': 'Person', name: book.author },
    inLanguage: book.language,
    isbn: book.isbn || undefined,
    numberOfPages: book.pages || undefined,
    publisher: { '@type': 'Organization', name: book.publisher || settings.store_name },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'JOD',
      price: (book.price_fils / 1000).toFixed(3),
      availability: book.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://alofoq-books.jo'}/books/${book.slug}`,
    },
  };

  return (
    <div className="container-site py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="mb-8 text-xs text-ink-muted" aria-label="مسار الصفحة">
        <Link href="/" className="hover:text-amber-dark">الرئيسية</Link> /{' '}
        <Link href="/books" className="hover:text-amber-dark">الكتب</Link>
        {book.category_slug && <> / <Link href={`/books?category=${book.category_slug}`} className="hover:text-amber-dark">{book.category_name}</Link></>}{' '}
        / <span className="text-ink">{book.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[380px_1fr] lg:gap-14">
        <div className="mx-auto w-full max-w-sm lg:sticky lg:top-28 lg:self-start">
          <div className="relative">
            <BookCover title={book.title} author={book.author} styleKey={book.cover_style} image={book.cover_image || undefined} size="lg" />
            {discount > 0 && (
              <span className="absolute right-3 top-3 rounded-lg bg-amber px-3 py-1 text-xs font-bold text-white shadow">
                وفّر {discount}%
              </span>
            )}
          </div>
          <div className="mt-5 flex items-center justify-center gap-4 rounded-xl bg-paper-warm px-4 py-3 text-xs font-medium text-ink-soft">
            <span className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4 text-amber" /> توصيل لجميع الدول</span>
            <span className="inline-flex items-center gap-1.5"><Package className="h-4 w-4 text-amber" /> تغليف آمن</span>
          </div>
        </div>

        <div>
          {book.category_name && (
            <Link href={`/books?category=${book.category_slug}`} className="inline-block rounded-full bg-amber-soft px-3 py-1 text-xs font-bold text-amber-dark">
              {book.category_name}
            </Link>
          )}
          <h1 className="mt-3 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">{book.title}</h1>
          <p className="mt-2 text-lg font-medium text-ink-soft">تأليف: {book.author}</p>
          {book.translator && <p className="text-sm text-ink-muted">ترجمة: {book.translator}</p>}

          <div className="mt-6 flex flex-wrap items-baseline gap-3 rounded-2xl border border-line bg-paper-card p-5">
            <span className="font-serif text-4xl font-bold text-ink">{formatJOD(book.price_fils)}</span>
            {book.compare_at_fils > book.price_fils && (
              <>
                <span className="text-base text-ink-muted line-through">{formatJOD(book.compare_at_fils)}</span>
                <span className="rounded-full bg-amber/10 px-2.5 py-0.5 text-xs font-bold text-amber-dark">خصم {formatNumber(discount)}%</span>
              </>
            )}
            <span className="mr-auto text-xs text-ink-muted">السعر شامل، دون رسوم التوصيل</span>
          </div>

          <div className="mt-6">
            <QuantityPurchase bookId={book.id} stock={book.stock} />
          </div>

          <div className="mt-8 border-t border-line pt-7">
            <h2 className="mb-3 font-serif text-2xl font-bold text-ink">عن هذا الكتاب</h2>
            <p className="mb-4 text-sm font-semibold text-ink-soft">{book.short_description}</p>
            <div className="space-y-4 text-sm leading-loose text-ink-muted">
              {book.description.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}
            </div>
          </div>

          <div className="mt-8 border-t border-line pt-7">
            <h2 className="mb-4 font-serif text-2xl font-bold text-ink">بيانات الكتاب</h2>
            <dl className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: BookOpen, label: 'المؤلف', value: book.author },
                { icon: Library, label: 'الناشر', value: book.publisher || '—' },
                { icon: Tag, label: 'التصنيف', value: book.category_name || '—' },
                { icon: Languages, label: 'اللغة', value: book.language },
                { icon: FileText, label: 'عدد الصفحات', value: book.pages ? formatNumber(book.pages) : '—' },
                { icon: Globe, label: 'ISBN', value: book.isbn || '—' },
                { icon: Calendar, label: 'سنة النشر', value: book.publication_date || '—' },
              ].map((d) => (
                <div key={d.label} className="flex items-start gap-3 rounded-xl bg-paper-warm/70 px-4 py-3">
                  <d.icon className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
                  <div>
                    <dt className="text-[11px] text-ink-muted">{d.label}</dt>
                    <dd className="text-sm font-semibold text-ink">{d.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-line pt-12">
          <h2 className="section-title mb-7">قد يعجبك أيضاً</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((b) => <BookCard key={b.id} book={b} />)}
          </div>
        </section>
      )}
    </div>
  );
}
