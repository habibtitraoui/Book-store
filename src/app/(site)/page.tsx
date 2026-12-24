import Link from 'next/link';
import {
  ArrowLeft, BookOpen, Compass, Gift, HeartHandshake, PackageCheck, ShieldCheck, Sparkles, Truck,
} from 'lucide-react';
import { BookCard } from '@/components/BookCard';
import { ArticleCard } from '@/components/ArticleCard';
import { SectionHeading } from '@/components/SectionHeading';
import { Newsletter } from '@/components/Newsletter';
import { getBooks, getCategories, getPublishedArticles } from '@/lib/queries';
import { getSettings } from '@/lib/settings';

export default async function HomePage() {
  const settings = await getSettings();
  const categories = await getCategories();
  const [featuredRes, newArrivalsRes, bestsellersRes, articles] = await Promise.all([
    getBooks({ featured: true, perPage: 4 }),
    getBooks({ sort: 'newest', perPage: 4 }),
    getBooks({ bestseller: true, perPage: 4 }),
    getPublishedArticles(3),
  ]);
  const featured = featuredRes.items;
  const newArrivals = newArrivalsRes.items;
  const bestsellers = bestsellersRes.items;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero-library.png" alt="" className="h-full w-full object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-l from-ink via-ink/90 to-ink/25" />
        </div>
        <div className="container-site relative grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div className="max-w-xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-saffron/40 bg-saffron/10 px-4 py-1.5 text-xs font-semibold text-saffron">
              <Sparkles className="h-3.5 w-3.5" /> {settings.store_tagline}
            </span>
            <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.3] text-white sm:text-5xl lg:text-6xl">
              {settings.hero_title}
            </h1>
            <p className="mt-5 text-base leading-loose text-paper/80 sm:text-lg">
              {settings.hero_subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/books" className="btn-accent !px-7 !py-3.5 !text-base">
                {settings.hero_cta} <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link href="/about" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/15">
                تعرّف على المكتبة
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-white/15 pt-6 text-center">
              <div>
                <p className="font-serif text-2xl font-bold text-saffron">+١٨</p>
                <p className="mt-1 text-[11px] text-paper/70">عنواناً مختاراً</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-saffron">١٢</p>
                <p className="mt-1 text-[11px] text-paper/70">محافظةً نوصّل إليها</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-saffron">COD</p>
                <p className="mt-1 text-[11px] text-paper/70">الدفع عند الاستلام</p>
              </div>
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="relative mx-auto max-w-sm rounded-3xl border border-saffron/25 bg-ink/60 p-6 backdrop-blur-sm">
              <div className="arabesque rounded-2xl border border-white/10 p-7 text-center">
                <BookOpen className="mx-auto h-10 w-10 text-saffron" />
                <p className="mt-4 font-serif text-2xl font-bold text-white">«الكتاب خليلٌ لا يُملّ»</p>
                <p className="mt-2 text-xs leading-relaxed text-paper/65">
                  في مكتبة الأفق نختار كلّ عنوانٍ بعناية، لنضع بين يديك معرفةً تُقرأ مرتين.
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-paper/75">
                <span className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4 text-saffron" /> توصيل سريع</span>
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-saffron" /> تغليف عناية</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-b border-line bg-paper-card">
        <div className="container-site grid grid-cols-2 gap-4 py-5 sm:grid-cols-4">
          {[
            { icon: Truck, title: 'توصيل لكل الأردن', desc: 'مجاني فوق ٣٥ د.أ' },
            { icon: PackageCheck, title: 'الدفع عند الاستلام', desc: 'أو التحويل البنكي' },
            { icon: BookOpen, title: 'كتب مختارة بعناية', desc: 'طبعات موثوقة' },
            { icon: HeartHandshake, title: 'خدمة قرّاء مميزة', desc: 'استشارة عبر واتساب' },
          ].map((f) => (
            <div key={f.title} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper-warm text-amber-dark">
                <f.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-ink sm:text-sm">{f.title}</p>
                <p className="text-[11px] text-ink-muted">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="container-site space-y-20 py-16">
        {/* Categories */}
        <section>
          <SectionHeading eyebrow="تصفّح حسب الاهتمام" title="تصنيفات الكتب" subtitle="من الرواية إلى الفلسفة والعلوم، اختر ما يفتح لك باباً جديداً." href="/books" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/books?category=${c.slug}`}
                className="group relative overflow-hidden rounded-2xl p-5 text-white shadow-soft transition hover:-translate-y-1 hover:shadow-book"
                style={{ backgroundColor: c.color }}
              >
                <div className="arabesque absolute inset-0 opacity-40 transition group-hover:opacity-60" />
                <div className="relative">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    <Compass className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-serif text-lg font-bold">{c.name}</h3>
                  <p className="mt-1 text-[11px] text-white/75">{c.book_count ?? 0} كتاباً</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured */}
        <section>
          <SectionHeading eyebrow="اختيارات المحرّرين" title="كتب مميّزة" subtitle="عناوين وقفنا عندها طويلاً لنوصي بها قرّاءنا." href="/books?featured=1" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((b) => <BookCard key={b.id} book={b} />)}
          </div>
        </section>

        {/* Promo banner */}
        <section className="relative overflow-hidden rounded-3xl bg-amber px-6 py-10 text-white sm:px-12 sm:py-12">
          <div className="arabesque absolute inset-0 opacity-30" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                <Gift className="h-3.5 w-3.5" /> عرض خاص للقرّاء
              </span>
              <h2 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">خصم ١٠٪ على طلبك الأول</h2>
              <p className="mt-2 max-w-xl text-sm text-white/85">
                استخدم رمز <span className="rounded-md bg-white/20 px-2 py-0.5 font-bold tracking-wider" dir="ltr">AFOQ10</span>
                عند إتمام الطلب على الكتب بقيمة ٢٠ د.أ فأكثر.
              </p>
            </div>
            <Link href="/books" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-amber-dark transition hover:bg-paper">
              استفد من العرض <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* New arrivals */}
        <section>
          <SectionHeading eyebrow="حديثاً على الرفّ" title="وصلتنا مؤخراً" href="/books?sort=newest" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((b) => <BookCard key={b.id} book={b} />)}
          </div>
        </section>

        {/* Bestsellers */}
        <section className="rounded-3xl border border-line/80 bg-paper-warm/70 p-6 sm:p-10">
          <SectionHeading eyebrow="اختيار القرّاء" title="الأكثر مبيعاً" href="/books?sort=popular" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {bestsellers.map((b) => <BookCard key={b.id} book={b} />)}
          </div>
        </section>

        {/* Articles */}
        {articles.length > 0 && (
          <section>
            <SectionHeading eyebrow="من مدوّنة المكتبة" title="مقالات وتوصيات قراءة" subtitle="محتوى أدبي يرافقك في اختيار كتابك القادم." href="/articles" />
            <div className="grid gap-5 md:grid-cols-3">
              {articles.map((a) => <ArticleCard key={a.id} article={a} />)}
            </div>
          </section>
        )}

        {/* About preview */}
        <section className="grid items-center gap-10 overflow-hidden rounded-3xl border border-line bg-paper-card p-6 sm:p-10 lg:grid-cols-2">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/about-bookstore.png" alt="من داخل مكتبة الأفق" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-soft" />
            <span className="absolute -bottom-4 right-6 rounded-xl bg-ink px-5 py-3 font-serif text-lg font-bold text-saffron shadow-book">
              {settings.store_name}
            </span>
          </div>
          <div>
            <p className="eyebrow mb-2">حكايتنا</p>
            <h2 className="section-title">أكثر من مكتبة… مساحةٌ للاكتشاف</h2>
            <p className="mt-4 text-sm leading-loose text-ink-muted">
              {settings.store_description} نؤمن أنّ الكتاب الجيد لا يكتفي بإيصال المعلومة، بل يفتح سؤالاً جديداً،
              ولهذا نجمع بين بيع الكتب المختارة ونشر المحتوى الأدبي الذي يساعد القارئ على اختيار ما يليق به.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ink">
              <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-amber" /> اختيار تحريري دقيق لكل عنوان</li>
              <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-amber" /> تغليف آمن وتوصيل إلى جميع المحافظات</li>
              <li className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-amber" /> مقالات ومراجعات وقراءةٍ تُثري التجربة</li>
            </ul>
            <Link href="/about" className="btn-outline mt-8">اقرأ قصّتنا <ArrowLeft className="h-4 w-4" /></Link>
          </div>
        </section>

        <Newsletter />
      </div>
    </>
  );
}
