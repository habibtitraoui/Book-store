import Link from 'next/link';
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone, Clock } from 'lucide-react';
import { Logo } from './Header';
import { getCategories } from '@/lib/queries';
import type { SiteSettings } from '@/lib/settings';

export async function Footer({ settings }: { settings: SiteSettings }) {
  const categories = (await getCategories()).slice(0, 6);
  const whatsappUrl = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}` : '#';
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-line bg-ink text-paper/85">
      <div className="container-site grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo name={settings.store_name} tagline={settings.store_tagline} light />
          <p className="text-sm leading-relaxed text-paper/65">{settings.store_description}</p>
          <div className="flex items-center gap-2 pt-2">
            {settings.social_instagram && (
              <a href={settings.social_instagram} target="_blank" rel="noreferrer" aria-label="إنستغرام"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-paper/75 transition hover:border-saffron hover:text-saffron">
                <Instagram className="h-4 w-4" />
              </a>
            )}
            {settings.social_facebook && (
              <a href={settings.social_facebook} target="_blank" rel="noreferrer" aria-label="فيسبوك"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-paper/75 transition hover:border-saffron hover:text-saffron">
                <Facebook className="h-4 w-4" />
              </a>
            )}
            {whatsappUrl !== '#' && (
              <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="واتساب"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-paper/75 transition hover:border-saffron hover:text-saffron">
                <MessageCircle className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        <div>
          <h4 className="mb-4 font-serif text-lg font-bold text-paper">روابط سريعة</h4>
          <ul className="space-y-2.5 text-sm text-paper/65">
            <li><Link href="/" className="hover:text-saffron">الرئيسية</Link></li>
            <li><Link href="/books" className="hover:text-saffron">جميع الكتب</Link></li>
            <li><Link href="/articles" className="hover:text-saffron">المقالات والأدلة</Link></li>
            <li><Link href="/about" className="hover:text-saffron">عن المكتبة</Link></li>
            <li><Link href="/contact" className="hover:text-saffron">تواصل معنا</Link></li>
            <li><Link href="/account" className="hover:text-saffron">حسابي وطلباتي</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-serif text-lg font-bold text-paper">تصنيفات الكتب</h4>
          <ul className="space-y-2.5 text-sm text-paper/65">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/books?category=${c.slug}`} className="hover:text-saffron">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-serif text-lg font-bold text-paper">تواصل معنا</h4>
          <ul className="space-y-3 text-sm text-paper/65">
            {settings.address && (
              <li className="flex items-start gap-2.5"><MapPin className="mt-1 h-4 w-4 shrink-0 text-saffron" /><span>{settings.address}</span></li>
            )}
            {settings.phone && (
              <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0 text-saffron" /><span dir="ltr">{settings.phone}</span></li>
            )}
            {settings.email && (
              <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-saffron" /><span dir="ltr">{settings.email}</span></li>
            )}
            {settings.hours && (
              <li className="flex items-start gap-2.5"><Clock className="mt-1 h-4 w-4 shrink-0 text-saffron" /><span>{settings.hours}</span></li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-col items-center justify-between gap-2 py-5 text-xs text-paper/50 sm:flex-row">
          <span>© {year} {settings.store_name}. جميع الحقوق محفوظة.</span>
          <span>صُمّم لقرّاء الأردن · الأسعار بالدينار الأردني (د.أ)</span>
        </div>
      </div>
    </footer>
  );
}
