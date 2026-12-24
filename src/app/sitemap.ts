import type { MetadataRoute } from 'next';
import { getSitemapEntries } from '@/lib/queries';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://alofoq-books.jo';
  const now = new Date();
  const staticRoutes = ['', '/books', '/articles', '/about', '/contact'].map((r) => ({
    url: `${base}${r}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: r === '' ? 1 : 0.7,
  }));
  const { books, articles } = await getSitemapEntries();
  const bookRoutes = books.map((b) => ({
    url: `${base}/books/${b.slug}`,
    lastModified: b.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));
  const articleRoutes = articles.map((a) => ({
    url: `${base}/articles/${a.slug}`,
    lastModified: a.updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));
  return [...staticRoutes, ...bookRoutes, ...articleRoutes];
}
