import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import type { SiteSettings } from '@/lib/settings';

export function WhatsAppFloat({ settings }: { settings: SiteSettings }) {
  if (!settings.whatsapp) return null;
  const url = `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('مرحباً، أودّ الاستفسار عن الكتب المتوفرة في المكتبة')}`;
  return (
    <Link
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label="تواصل عبر واتساب"
      className="fixed bottom-5 left-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:shadow-xl"
    >
      <MessageCircle className="h-6 w-6" />
    </Link>
  );
}
