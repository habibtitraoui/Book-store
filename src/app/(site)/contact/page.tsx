import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ContactForm } from '@/components/ContactForm';
import { getSettings } from '@/lib/settings';

export const metadata: Metadata = {
  title: 'تواصل معنا',
  description: 'تواصل مع مكتبة الأفق عبر الهاتف أو واتساب أو البريد الإلكتروني، أو أرسل لنا رسالة.',
};

export default async function ContactPage() {
  const s = await getSettings();
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp.replace(/\D/g, '')}` : null;
  const mapUrl = s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : null;

  return (
    <div className="container-site py-10">
      <nav className="mb-8 text-xs text-ink-muted"><Link href="/" className="hover:text-amber-dark">الرئيسية</Link> / <span className="text-ink">تواصل معنا</span></nav>

      <div className="mb-10 max-w-2xl">
        <p className="eyebrow mb-1">نحن هنا لمساعدتك</p>
        <h1 className="font-serif text-4xl font-bold text-ink sm:text-5xl">تواصل مع مكتبة الأفق</h1>
        <p className="mt-3 text-sm leading-loose text-ink-muted">
          سواء كنت تبحث عن كتابٍ محدد، أو تحتاج مساعدةً في طلبك، أو ترغب في التعاون معنا،
          يسعدنا أن نسمع منك عبر أيّ قناة تفضّلها.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-5">
          <div className="card-surface space-y-5 p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-ink">معلومات التواصل</h2>
            {[
              { icon: Phone, label: 'الهاتف', value: s.phone, href: s.phone ? `tel:${s.phone.replace(/\s/g, '')}` : undefined, ltr: true },
              { icon: MessageCircle, label: 'واتساب', value: 'محادثة مباشرة مع فريق المكتبة', href: wa ?? undefined },
              { icon: Mail, label: 'البريد الإلكتروني', value: s.email, href: s.email ? `mailto:${s.email}` : undefined, ltr: true },
              { icon: MapPin, label: 'العنوان', value: s.address, href: mapUrl ?? undefined },
              { icon: Clock, label: 'ساعات العمل', value: s.hours },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-soft text-amber-dark">
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-ink-muted">{item.label}</p>
                  {item.href ? (
                    <a href={item.href} target={item.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
                      dir={item.ltr ? 'ltr' : undefined} className="text-sm font-semibold text-ink hover:text-amber-dark">
                      {item.value || '—'}
                    </a>
                  ) : (
                    <p className="text-sm font-semibold text-ink">{item.value || '—'}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {wa && (
            <a href={wa} target="_blank" rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-6 py-4 text-sm font-bold text-white shadow-soft transition hover:brightness-105">
              <MessageCircle className="h-5 w-5" /> راسلنا على واتساب الآن
            </a>
          )}

          {s.address && (
            <div className="card-surface overflow-hidden">
              <div className="arabesque flex h-44 flex-col items-center justify-center bg-paper-warm p-6 text-center">
                <MapPin className="h-9 w-9 text-amber-dark" />
                <p className="mt-2 font-serif text-lg font-bold text-ink">{s.address}</p>
                {mapUrl && (
                  <a href={mapUrl} target="_blank" rel="noreferrer" className="mt-3 text-xs font-bold text-amber-dark underline">
                    افتح الموقع على خرائط جوجل
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
