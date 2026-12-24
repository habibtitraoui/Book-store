import type { Metadata } from 'next';
import './globals.css';
import { getSettings } from '@/lib/settings';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { default: s.seo_title, template: `%s | ${s.store_name}` },
    description: s.seo_description,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      locale: 'ar_JO',
      siteName: s.store_name,
      title: s.seo_title,
      description: s.seo_description,
    },
    robots: { index: true, follow: true },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-paper text-ink">{children}</body>
    </html>
  );
}
