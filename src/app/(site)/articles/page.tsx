import type { Metadata } from 'next';
import Link from 'next/link';
import { ArticleCard } from '@/components/ArticleCard';
import { getPublishedArticles } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'المقالات والأدلة',
  description: 'مراجعات كتب، توصيات قراءة، وأدلة أدبية من مكتبة الأفق.',
};

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const all = await getPublishedArticles();
  const categories = Array.from(new Set(all.map((a) => a.category)));
  const articles = category ? all.filter((a) => a.category === category) : all;

  return (
    <div className="container-site py-10">
      <div className="mb-10 max-w-2xl">
        <p className="eyebrow mb-1">مدوّنة المكتبة</p>
        <h1 className="font-serif text-4xl font-bold text-ink sm:text-5xl">مقالاتٌ وتوصياتُ قراءة</h1>
        <p className="mt-3 text-sm leading-loose text-ink-muted">
          نكتب عن الكتب التي نحبّها، ونشارك أدلةً تساعدك على اختيار ما يليق بوقتك وفضولك.
          هنا تبدأ الرحلة قبل أن تفتح الغلاف الأول.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <Link href="/articles" className={`rounded-full px-4 py-2 text-xs font-semibold transition ${!category ? 'bg-ink text-paper' : 'border border-line bg-paper-card text-ink hover:border-amber'}`}>
          جميع المقالات
        </Link>
        {categories.map((c) => (
          <Link key={c} href={`/articles?category=${encodeURIComponent(c)}`}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${category === c ? 'bg-ink text-paper' : 'border border-line bg-paper-card text-ink hover:border-amber'}`}>
            {c}
          </Link>
        ))}
      </div>

      {articles.length === 0 ? (
        <div className="card-surface py-16 text-center text-sm text-ink-muted">لا توجد مقالات في هذا القسم بعد.</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => <ArticleCard key={a.id} article={a} />)}
        </div>
      )}
    </div>
  );
}
