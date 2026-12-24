import { PrismaClient, type ArticleStatus, type OrderStatus, type PaymentStatus } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { hashPassword } from '../src/lib/crypto';
import { normalizeArabic } from '../src/lib/format';
import { ARTICLES, BOOKS, CATEGORIES } from './seed-data';

// When run directly (`npx tsx prisma/seed.ts`) load DATABASE_URL from .env;
// via `prisma db seed` the CLI already loads it.
try {
  process.loadEnvFile();
} catch {
  /* .env not found — rely on the environment (e.g. Vercel/CI) */
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

function daysAgo(days: number, hour = 10): Date {
  const d = new Date(Date.now() - days * 86400_000);
  d.setUTCHours(hour, 0, 0, 0);
  return d;
}

const SETTINGS: Record<string, unknown> = {
  store_name: 'مكتبة الأفق',
  store_tagline: 'حيث يلتقي الكتاب بالمعرفة',
  store_description: 'مكتبةٌ أردنية تهتمّ بالكتاب الجيد، والمعرفة الرصينة، وتجربة قراءةٍ تليق بقارئ اليوم.',
  announcement: 'شحن مجاني للطلبات فوق ٣٥ د.أ داخل الأردن  •  الدفع عند الاستلام متاح',
  phone: '+962 6 461 2299',
  whatsapp: '962791234567',
  email: 'hello@alofoq-books.jo',
  address: 'شارع الملك فيصل، وسط مدينة عمّان، المملكة الأردنية الهاشمية',
  hours: 'السبت – الخميس: ٩:٠٠ صباحاً – ٩:٠٠ مساءً',
  social_instagram: 'https://instagram.com',
  social_facebook: 'https://facebook.com',
  social_x: 'https://x.com',
  hero_title: 'اكتشف كتاباً يفتح لك العالم',
  hero_subtitle: 'مجموعةٌ مختارة من الروايات والعلوم والفكر، مع محتوى أدبي يُرافقك في رحلتك مع القراءة، وتوصيلٌ إلى جميع محافظات الأردن.',
  hero_cta: 'تصفّح الكتب',
  shipping_fee_fils: 2500,
  free_shipping_threshold_fils: 35000,
  payment_cod: true,
  payment_bank: true,
  payment_gateway: false,
  bank_name: 'البنك الأهلي الأردني',
  bank_iban: 'JO00 ABBA 0000 0000 0000 0000 0000',
  seo_title: 'مكتبة الأفق | مكتبة أردنية للكتب والثقافة',
  seo_description: 'تصفّح واشترِ الكتب العربية والعالمية أونلاين في الأردن. روايات، فلسفة، تاريخ، كتب أطفال، ومقالات أدبية مع توصيل والدفع عند الاستلام.',
};

async function main() {
  const existing = await prisma.siteSetting.count();
  if (existing > 0) {
    console.log('Seed skipped: the database is already seeded.');
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.siteSetting.createMany({
      data: Object.entries(SETTINGS).map(([key, value]) => ({ key, value: JSON.stringify(value) })),
    });

    await tx.user.create({
      data: { name: 'مدير المكتبة', email: 'admin@alofoq-books.jo', phone: '0791234567', passwordHash: hashPassword('Admin@1234'), role: 'ADMIN', active: true, createdAt: daysAgo(200) },
    });
    await tx.user.create({
      data: { name: 'موظف الطلبات', email: 'staff@alofoq-books.jo', phone: '0791234568', passwordHash: hashPassword('Staff@1234'), role: 'STAFF', active: true, createdAt: daysAgo(120) },
    });
    const customer = await tx.user.create({
      data: { name: 'سارة العتيبي', email: 'customer@alofoq-books.jo', phone: '0798765432', passwordHash: hashPassword('Customer@1234'), role: 'CUSTOMER', active: true, createdAt: daysAgo(60) },
    });

    await tx.category.createMany({
      data: CATEGORIES.map((c, i) => ({ slug: c.slug, name: c.name, description: c.description, color: c.color, icon: c.icon, sortOrder: i })),
    });
    const catRows = await tx.category.findMany({ select: { id: true, slug: true } });
    const catIds = new Map(catRows.map((c) => [c.slug, c.id]));

    await tx.book.createMany({
      data: BOOKS.map((b) => {
        const created = daysAgo(b.daysAgo);
        return {
          slug: b.slug,
          title: b.title,
          author: b.author,
          translator: b.translator ?? '',
          publisher: b.publisher,
          isbn: b.isbn,
          pages: b.pages,
          language: 'العربية',
          publicationDate: `${2024 - (b.daysAgo % 4)}`,
          shortDescription: b.short,
          description: b.description,
          searchText: normalizeArabic(`${b.title} ${b.author} ${b.translator ?? ''} ${b.publisher} ${b.category}`),
          categoryId: catIds.get(b.category) ?? null,
          price: Math.round(b.price * 1000),
          compareAt: Math.round((b.compareAt ?? 0) * 1000),
          stock: b.stock,
          coverStyle: b.coverStyle,
          featured: b.featured ?? false,
          bestseller: b.bestseller ?? false,
          published: true,
          archived: false,
          popularity: b.popularity,
          createdAt: created,
          updatedAt: created,
        };
      }),
    });

    await tx.article.createMany({
      data: ARTICLES.map((a) => {
        const created = daysAgo(a.daysAgo);
        return {
          slug: a.slug,
          title: a.title,
          excerpt: a.excerpt,
          content: a.content.join('\n\n'),
          coverStyle: a.coverStyle,
          category: a.category,
          author: a.author,
          seoTitle: a.title,
          seoDescription: a.excerpt,
          status: a.status as ArticleStatus,
          publishedAt: a.status === 'PUBLISHED' ? created : null,
          relatedBookIds: JSON.stringify(['zill-al-arz', 'rasail-ila-shaira-shabba', 'fann-al-hudu']),
          createdAt: created,
          updatedAt: created,
        };
      }),
    });

    await tx.coupon.createMany({
      data: [
        { code: 'AFOQ10', discountType: 'PERCENT', value: 10, minOrder: 20000, active: true },
        { code: 'READER5', discountType: 'FIXED', value: 5000, minOrder: 30000, active: true },
      ],
    });

    // Sample historical orders so dashboard statistics & sales chart are meaningful on first launch.
    const seededBooks = await tx.book.findMany({
      orderBy: { id: 'asc' },
      select: { id: true, title: true, author: true, coverStyle: true, price: true },
    });
    const samples = [
      { n: 'AF-2026-1001', uid: customer.id, name: 'سارة العتيبي', phone: '0798765432', email: 'customer@alofoq-books.jo', city: 'عمّان', area: 'عبدون', addr: 'شارع عبدون، بناية ١٤', status: 'DELIVERED', pay: 'PAID', days: 18, items: [[1, 2], [4, 1]] as Array<[number, number]> },
      { n: 'AF-2026-1002', uid: null, name: 'محمد الدوسري', phone: '0788112233', email: '', city: 'الزرقاء', area: 'الرصيفة', addr: 'شارع الاستقلال', status: 'SHIPPED', pay: 'UNPAID', days: 6, items: [[2, 1], [5, 2]] as Array<[number, number]> },
      { n: 'AF-2026-1003', uid: null, name: 'ليلى المصري', phone: '0777009988', email: '', city: 'إربد', area: 'الجامعة', addr: 'شارع الجامعة، مقابل البوابة', status: 'PENDING', pay: 'UNPAID', days: 1, items: [[3, 1], [10, 1]] as Array<[number, number]> },
    ];
    for (const s of samples) {
      let subtotal = 0;
      const lines: Array<{ bookId: number; title: string; author: string; cover: string; price: number; qty: number }> = [];
      for (const [idx, qty] of s.items) {
        const book = seededBooks[idx - 1];
        if (!book) continue;
        subtotal += book.price * qty;
        lines.push({ bookId: book.id, title: book.title, author: book.author, cover: book.coverStyle, price: book.price, qty });
      }
      const shipping = subtotal >= 35000 ? 0 : 2500;
      const created = daysAgo(s.days, 14);
      const order = await tx.order.create({
        data: {
          orderNumber: s.n,
          userId: s.uid,
          customerName: s.name,
          customerPhone: s.phone,
          customerEmail: s.email,
          city: s.city,
          area: s.area,
          address: s.addr,
          paymentMethod: 'COD',
          paymentStatus: s.pay as PaymentStatus,
          status: s.status as OrderStatus,
          subtotal,
          discount: 0,
          shipping,
          total: subtotal + shipping,
          createdAt: created,
          updatedAt: created,
        },
      });
      await tx.orderItem.createMany({
        data: lines.map((l) => ({
          orderId: order.id,
          bookId: l.bookId,
          titleSnapshot: l.title,
          authorSnapshot: l.author,
          coverSnapshot: l.cover,
          unitPrice: l.price,
          quantity: l.qty,
          lineTotal: l.price * l.qty,
        })),
      });
    }
  });

  console.log('Seed complete: settings, users, categories, books, articles, coupons and sample orders created.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
