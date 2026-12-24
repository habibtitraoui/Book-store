import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { BookCard } from '@/components/BookCard';
import { getBooks, getCategories } from '@/lib/queries';
import { formatNumber } from '@/lib/format';

export const metadata: Metadata = {
  title: 'كتالوج الكتب',
  description: 'تصفّح وابحث عن الكتب العربية والعالمية حسب التصنيف والسعر والتوفر في مكتبة الأفق.',
};

type Params = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function param(sp: Record<string, string | string[] | undefined>, key: string): string {
  const v = sp[key];
  return Array.isArray(v) ? v[0] ?? '' : v ?? '';
}

function pageHref(sp: Record<string, string | string[] | undefined>, patch: Record<string, string | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (v && !Array.isArray(v)) p.set(k, v);
  }
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined || v === '') p.delete(k);
    else p.set(k, v);
  }
  const qs = p.toString();
  return `/books${qs ? `?${qs}` : ''}`;
}

export default async function BooksPage({ searchParams }: Params) {
  const sp = await searchParams;
  const q = param(sp, 'q');
  const category = param(sp, 'category');
  const minPrice = param(sp, 'min');
  const maxPrice = param(sp, 'max');
  const inStock = param(sp, 'stock') === '1';
  const sort = param(sp, 'sort') || 'newest';
  const featured = param(sp, 'featured') === '1';
  const page = Math.max(1, Number(param(sp, 'page') || 1));
  const categories = await getCategories();

  const result = await getBooks({
    q, category,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    inStock, sort, featured, page, perPage: 12,
  });

  const activeCategory = categories.find((c) => c.slug === category);
  const hasFilters = Boolean(q || category || minPrice || maxPrice || inStock || featured);

  return (
    <div className="container-site py-10">
      <nav className="mb-6 text-xs text-ink-muted" aria-label="مسار الصفحة">
        <Link href="/" className="hover:text-amber-dark">الرئيسية</Link> / <span className="text-ink">الكتب</span>
        {activeCategory && <> / <span className="text-amber-dark">{activeCategory.name}</span></>}
      </nav>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">كتالوج مكتبة الأفق</p>
          <h1 className="font-serif text-4xl font-bold text-ink">{activeCategory ? activeCategory.name : 'جميع الكتب'}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {activeCategory?.description || 'اكتشف مجموعتنا من الكتب المختارة، وابحث بالعنوان أو اسم المؤلف.'}
          </p>
        </div>
        <p className="rounded-full bg-paper-warm px-4 py-2 text-xs font-semibold text-ink-soft">
          {formatNumber(result.total)} كتاباً متاحاً
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Filters */}
        <aside className="h-fit card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-ink"><SlidersHorizontal className="h-4 w-4 text-amber" /> تصفية النتائج</h2>
            {hasFilters && <Link href="/books" className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline"><X className="h-3 w-3" /> مسح</Link>}
          </div>
          <form action="/books" method="get" className="space-y-5">
            {featured && <input type="hidden" name="featured" value="1" />}
            <div>
              <label htmlFor="q" className="field-label">بحث</label>
              <div className="relative">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input id="q" name="q" defaultValue={q} placeholder="العنوان أو المؤلف..." className="field-input pr-9" />
              </div>
            </div>
            <div>
              <label htmlFor="category" className="field-label">التصنيف</label>
              <select id="category" name="category" defaultValue={category} className="field-input">
                <option value="">كل التصنيفات</option>
                {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <span className="field-label">السعر (د.أ)</span>
              <div className="flex items-center gap-2">
                <input type="number" name="min" min="0" step="0.5" defaultValue={minPrice} placeholder="من" className="field-input !px-3" />
                <span className="text-ink-muted">–</span>
                <input type="number" name="max" min="0" step="0.5" defaultValue={maxPrice} placeholder="إلى" className="field-input !px-3" />
              </div>
            </div>
            <div>
              <label htmlFor="sort" className="field-label">الترتيب</label>
              <select id="sort" name="sort" defaultValue={sort} className="field-input">
                <option value="newest">الأحدث</option>
                <option value="popular">الأكثر شعبية</option>
                <option value="price_asc">السعر: من الأقل</option>
                <option value="price_desc">السعر: من الأعلى</option>
              </select>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
              <input type="checkbox" name="stock" value="1" defaultChecked={inStock} className="h-4 w-4 accent-[#172E28]" />
              المتوفر فقط
            </label>
            <button type="submit" className="btn-primary w-full">تطبيق الفلاتر</button>
          </form>
        </aside>

        {/* Results */}
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">عرض {formatNumber(result.items.length)} من {formatNumber(result.total)} كتاب</p>
            <div className="flex flex-wrap gap-2">
              {hasFilters && (
                <Link href={pageHref(sp, { page: undefined })} className="rounded-full border border-line bg-paper-card px-3 py-1 text-xs text-ink-soft hover:border-amber">
                  إزالة الفلاتر
                </Link>
              )}
            </div>
          </div>

          {result.items.length === 0 ? (
            <div className="card-surface flex flex-col items-center py-20 text-center">
              <Search className="h-10 w-10 text-ink-muted/50" />
              <h2 className="mt-4 font-serif text-2xl font-bold">لم نجد كتباً مطابقة</h2>
              <p className="mt-2 text-sm text-ink-muted">جرّب تعديل كلمات البحث أو إزالة بعض الفلاتر.</p>
              <Link href="/books" className="btn-primary mt-6">عرض جميع الكتب</Link>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((b) => <BookCard key={b.id} book={b} />)}
              </div>
              {result.pages > 1 && (
                <nav className="mt-10 flex items-center justify-center gap-2" aria-label="ترقيم الصفحات">
                  {result.page > 1 && (
                    <Link href={pageHref(sp, { page: String(result.page - 1) })} className="btn-outline !px-3 !py-2">
                      <ChevronRight className="h-4 w-4" /> السابق
                    </Link>
                  )}
                  {Array.from({ length: result.pages }, (_, i) => i + 1).map((p) => (
                    <Link key={p} href={pageHref(sp, { page: String(p) })}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold transition ${
                        p === result.page ? 'bg-ink text-paper' : 'border border-line bg-paper-card text-ink hover:border-amber'
                      }`}>{p}</Link>
                  ))}
                  {result.page < result.pages && (
                    <Link href={pageHref(sp, { page: String(result.page + 1) })} className="btn-outline !px-3 !py-2">
                      التالي <ChevronLeft className="h-4 w-4" />
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
