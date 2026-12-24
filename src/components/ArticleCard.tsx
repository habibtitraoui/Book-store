import Link from 'next/link';
import { ArrowLeft, CalendarDays, PenLine } from 'lucide-react';
import { formatDate } from '@/lib/format';
import { COVER_THEMES } from '@/lib/format';
import type { Article } from '@/lib/types';

export function ArticleCard({ article }: { article: Article }) {
  const theme = COVER_THEMES[article.cover_style] ?? COVER_THEMES.emerald;
  return (
    <article className="card-surface group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-book">
      <Link href={`/articles/${article.slug}`} className="relative block h-44 overflow-hidden">
        {article.cover_image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.cover_image} alt={article.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div
            className="arabesque flex h-full items-center justify-center p-6 text-center"
            style={{ backgroundColor: theme.bg }}
          >
            <span className="font-serif text-xl font-bold leading-snug text-white drop-shadow">{article.category}</span>
          </div>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-paper/95 px-3 py-1 text-[11px] font-bold text-ink">
          {article.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-xl font-bold leading-snug text-ink">
          <Link href={`/articles/${article.slug}`} className="transition hover:text-amber-dark">{article.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{article.excerpt}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1"><PenLine className="h-3.5 w-3.5 text-amber" />{article.author}</span>
          <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5 text-amber" />{formatDate(article.published_at)}</span>
        </div>
        <Link href={`/articles/${article.slug}`} className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-amber-dark hover:gap-2 transition-all">
          اقرأ المقال <ArrowLeft className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
