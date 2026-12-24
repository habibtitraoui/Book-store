import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://alofoq-books.jo';
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/account', '/cart', '/checkout', '/orders', '/login', '/register', '/api/'],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
