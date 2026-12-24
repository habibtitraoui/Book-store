import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Compass, HeartHandshake, Sparkles } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { getSettings } from '@/lib/settings';

export const metadata: Metadata = {
  title: 'عن المكتبة',
  description: 'تعرّف على مكتبة الأفق، رسالتها، قيمها، وشغفها بالكتاب والثقافة في الأردن.',
};

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <div className="container-site py-10">
      <nav className="mb-8 text-xs text-ink-muted"><Link href="/" className="hover:text-amber-dark">الرئيسية</Link> / <span className="text-ink">عن المكتبة</span></nav>

      <section className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow mb-2">حكاية مكتبة</p>
          <h1 className="font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">نؤمن بالكتاب الذي يبقى</h1>
          <p className="mt-5 text-base leading-loose text-ink-muted">{s.store_description}</p>
          <p className="mt-4 text-sm leading-loose text-ink-muted">
            بدأت {s.store_name} بفكرة بسيطة: أن يصبح العثور على الكتاب الجيد تجربةً ممتعة، لا مهمةً مرهقة.
            من هنا جمعنا كتالوجاً منظّماً، ومحتوىً أدبياً يكتبه أشخاصٌ يقرؤون فعلاً، وتجربة شراءٍ سهلة تصل إلى باب بيتك في أيّ محافظة أردنية.
          </p>
          <Link href="/books" className="btn-primary mt-8">تصفّح الكتب <ArrowLeft className="h-4 w-4" /></Link>
        </div>
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/about-bookstore.png" alt="أجواء القراءة في مكتبة الأفق" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-book" />
        </div>
      </section>

      <section className="mt-20 grid gap-6 md:grid-cols-2">
        <div className="arabesque rounded-3xl bg-ink p-8 text-paper sm:p-10">
          <Compass className="h-8 w-8 text-saffron" />
          <h2 className="mt-4 font-serif text-3xl font-bold">رسالتنا</h2>
          <p className="mt-3 text-sm leading-loose text-paper/75">
            أن نقرّب الكتاب الجيد من كلّ بيت أردني، ونبني مساحةً ثقافيةً تجمع بين المعرفة الموثوقة وتجربة الشراء المريحة،
            لنكون مرجعاً للقارئ لا مجرد متجرٍ للكتب.
          </p>
        </div>
        <div className="rounded-3xl border border-line bg-paper-card p-8 sm:p-10">
          <Sparkles className="h-8 w-8 text-amber" />
          <h2 className="mt-4 font-serif text-3xl font-bold text-ink">رؤيتنا</h2>
          <p className="mt-3 text-sm leading-loose text-ink-muted">
            مكتبةٌ عربيةٌ رائدة تُعرف بجودة اختياراتها، ومحتواها الأدبي، وعلاقتها الوثيقة بقرّائها؛
            مكانٌ يبدأ فيه الفضول وينتهي بمعرفةٍ تُشارك.
          </p>
        </div>
      </section>

      <section className="mt-20">
        <SectionHeading eyebrow="ما يميّزنا" title="قيمٌ نلتزم بها" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: BookOpen, title: 'اختيارٌ تحريري', desc: 'لا نضع عنواناً على الرفّ إلا بعد قراءته والتأكد من قيمته.' },
            { icon: HeartHandshake, title: 'قربٌ من القارئ', desc: 'ننصح ونجيب ونساعدك في اختيار الكتاب المناسب لكل مرحلة.' },
            { icon: Compass, title: 'معرفةٌ لا مجرد بيع', desc: 'مقالات ومراجعات وقوائم قراءة تُثري تجربتك.' },
            { icon: Sparkles, title: 'تفاصيلٌ تُحسّن', desc: 'تغليفٌ عناية، توصيلٌ موثوق، وخدمةٌ تحترم وقتك.' },
          ].map((v) => (
            <div key={v.title} className="card-surface p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-soft text-amber-dark">
                <v.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-serif text-xl font-bold text-ink">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 rounded-3xl border border-line bg-paper-warm p-8 text-center sm:p-12">
        <h2 className="font-serif text-3xl font-bold text-ink">لديك سؤال أو اقتراح؟</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-ink-muted">
          يسعدنا الحديث معك حول الكتب، أو الطلبات الخاصة، أو التعاون الثقافي. تواصل معنا مباشرةً.
        </p>
        <Link href="/contact" className="btn-accent mt-6">تواصل معنا <ArrowLeft className="h-4 w-4" /></Link>
      </section>
    </div>
  );
}
