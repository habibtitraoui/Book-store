import type { MetadataRoute } from 'next';
import { queryAll } from '@/lib/db';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://alofoq-books.jo';
  const now = new Date();
  const staticRoutes = ['', '/books', '/articles', '/about', '/contact'].map((r) => ({
    url: `${base}${r}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: r === '' ? 1 : 0.7,
  }));
  const books = queryAll<{ slug: string; updated_at: string }>(
    "SELECT slug, updated_at FROM books WHERE published = 1 AND archived = 0",
  ).map((b) => ({
    url: `${base}/books/${b.slug}`,
    lastModified: new Date(b.updated_at.replace(' ', 'T') + 'Z'),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));
  const articles = queryAll<{ slug: string; updated_at: string }>(
    "SELECT slug, updated_at FROM articles WHERE status = 'PUBLISHED'",
  ).map((a) => ({
    url: `${base}/articles/${a.slug}`,
    lastModified: new Date(a.updated_at.replace(' ', 'T') + 'Z'),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));
  return [...staticRoutes, ...books, ...articles];
}
