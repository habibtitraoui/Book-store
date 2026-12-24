import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, PenLine, Tag } from 'lucide-react';
import { BookCard } from '@/components/BookCard';
import { getArticleBySlug, getArticlesBySlugs } from '@/lib/queries';
import { COVER_THEMES, formatDate } from '@/lib/format';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: 'المقال غير موجود' };
  return {
    title: article.seo_title || article.title,
    description: article.seo_description || article.excerpt,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: { title: article.title, description: article.excerpt, type: 'article' },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();
  const theme = COVER_THEMES[article.cover_style] ?? COVER_THEMES.emerald;
  let relatedSlugs: string[] = [];
  try { relatedSlugs = JSON.parse(article.related_book_ids || '[]'); } catch { relatedSlugs = []; }
  const relatedBooks = await getArticlesBySlugs(relatedSlugs);

  return (
    <article className="container-site max-w-4xl py-10">
      <nav className="mb-8 text-xs text-ink-muted">
        <Link href="/" className="hover:text-amber-dark">الرئيسية</Link> /{' '}
        <Link href="/articles" className="hover:text-amber-dark">المقالات</Link> /{' '}
        <span className="text-ink">{article.title}</span>
      </nav>

      <div className="mb-6 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-3 py-1 font-bold text-amber-dark">
          <Tag className="h-3 w-3" /> {article.category}
        </span>
        <span className="inline-flex items-center gap-1"><PenLine className="h-3.5 w-3.5 text-amber" /> {article.author}</span>
        <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5 text-amber" /> {formatDate(article.published_at)}</span>
      </div>

      <h1 className="font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">{article.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{article.excerpt}</p>

      <div className="my-8 h-64 overflow-hidden rounded-3xl shadow-soft sm:h-80">
        {article.cover_image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.cover_image} alt={article.title} className="h-full w-full object-cover" />
        ) : (
          <div className="arabesque flex h-full items-center justify-center" style={{ backgroundColor: theme.bg }}>
            <span className="px-8 text-center font-serif text-3xl font-bold text-white">{article.category}</span>
          </div>
        )}
      </div>

      <div className="space-y-6 text-base leading-[2.1] text-ink-soft">
        {article.content.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
      </div>

      <div className="mt-12 border-t border-line pt-6">
        <Link href="/articles" className="inline-flex items-center gap-2 text-sm font-semibold text-amber-dark hover:gap-3 transition-all">
          <ArrowLeft className="h-4 w-4" /> العودة إلى جميع المقالات
        </Link>
      </div>

      {relatedBooks.length > 0 && (
        <section className="mt-16 border-t border-line pt-10">
          <h2 className="section-title mb-7">كتب وردت في المقال</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedBooks.map((b) => <BookCard key={b.id} book={b} />)}
          </div>
        </section>
      )}
    </article>
  );
}
