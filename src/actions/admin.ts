'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireRole } from '@/lib/auth';
import { execute, queryAll, queryOne, withTransaction } from '@/lib/db';
import { normalizeArabic, slugify, toFils } from '@/lib/format';
import { saveSettings, type SiteSettings } from '@/lib/settings';
import type { Book, Order, OrderItem } from '@/lib/types';

export type AdminState = { error?: string; success?: string };

function adminOnly() {
  return requireRole('ADMIN');
}

function anyStaff() {
  return requireRole('ADMIN', 'STAFF');
}

// ── Books ────────────────────────────────────────────────────────────────────

const bookSchema = z.object({
  title: z.string().trim().min(2).max(200),
  author: z.string().trim().min(2).max(120),
  translator: z.string().trim().max(120).default(''),
  publisher: z.string().trim().max(120).default(''),
  isbn: z.string().trim().max(40).default(''),
  pages: z.coerce.number().int().min(0).max(10000).default(0),
  language: z.string().trim().max(40).default('العربية'),
  publication_date: z.string().trim().max(20).default(''),
  short_description: z.string().trim().max(400).default(''),
  description: z.string().trim().max(20000).default(''),
  category_id: z.coerce.number().int().default(0),
  price: z.coerce.number().min(0).max(10000),
  compare_at: z.coerce.number().min(0).max(10000).default(0),
  stock: z.coerce.number().int().min(0).max(100000),
  cover_style: z.string().trim().max(32).default('emerald'),
  cover_image: z.string().trim().max(500).default(''),
  featured: z.coerce.boolean().default(false),
  bestseller: z.coerce.boolean().default(false),
  published: z.coerce.boolean().default(true),
});

export async function saveBookAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await adminOnly();
  const id = Number(formData.get('id') ?? 0);
  const parsed = bookSchema.safeParse({
    title: formData.get('title'),
    author: formData.get('author'),
    translator: formData.get('translator') ?? '',
    publisher: formData.get('publisher') ?? '',
    isbn: formData.get('isbn') ?? '',
    pages: formData.get('pages') ?? 0,
    language: formData.get('language') ?? 'العربية',
    publication_date: formData.get('publication_date') ?? '',
    short_description: formData.get('short_description') ?? '',
    description: formData.get('description') ?? '',
    category_id: formData.get('category_id') ?? 0,
    price: formData.get('price'),
    compare_at: formData.get('compare_at') ?? 0,
    stock: formData.get('stock'),
    cover_style: formData.get('cover_style') ?? 'emerald',
    cover_image: formData.get('cover_image') ?? '',
    featured: formData.get('featured') === 'on',
    bestseller: formData.get('bestseller') === 'on',
    published: formData.get('published') === 'on',
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const b = parsed.data;
  const slugBase = slugify(b.title);
  const searchText = normalizeArabic(`${b.title} ${b.author} ${b.translator} ${b.publisher}`);
  const categoryId = b.category_id || null;
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  const result = withTransaction((db) => {
    let slug = slugBase;
    if (id) {
      const existing = db.prepare('SELECT id, slug, stock FROM books WHERE id = ?').get(id) as { id: number; slug: string; stock: number } | undefined;
      if (!existing) return { error: 'الكتاب غير موجود.' };
      slug = existing.slug;
      db.prepare(`UPDATE books SET
        title=?, author=?, translator=?, publisher=?, isbn=?, pages=?, language=?, publication_date=?,
        short_description=?, description=?, search_text=?, category_id=?, price_fils=?, compare_at_fils=?,
        stock=?, cover_style=?, cover_image=?, featured=?, bestseller=?, published=?, updated_at=?
        WHERE id=?`).run(
        b.title, b.author, b.translator, b.publisher, b.isbn, b.pages, b.language, b.publication_date,
        b.short_description, b.description, searchText, categoryId, toFils(b.price), toFils(b.compare_at),
        b.stock, b.cover_style, b.cover_image, +b.featured, +b.bestseller, +b.published, now, id,
      );
      if (b.stock !== existing.stock) {
        db.prepare('INSERT INTO inventory_movements (book_id, delta, reason, reference, actor, created_at) VALUES (?, ?, ?, ?, ?, ?)')
          .run(id, b.stock - existing.stock, 'ADMIN_ADJUST', 'تعديل من لوحة الإدارة', 'المدير', now);
      }
    } else {
      let counter = 2;
      while (db.prepare('SELECT 1 FROM books WHERE slug = ?').get(slug)) slug = `${slugBase}-${counter++}`;
      const res = db.prepare(`INSERT INTO books
        (slug, title, author, translator, publisher, isbn, pages, language, publication_date,
         short_description, description, search_text, category_id, price_fils, compare_at_fils, stock,
         cover_style, cover_image, featured, bestseller, published, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
        slug, b.title, b.author, b.translator, b.publisher, b.isbn, b.pages, b.language, b.publication_date,
        b.short_description, b.description, searchText, categoryId, toFils(b.price), toFils(b.compare_at),
        b.stock, b.cover_style, b.cover_image, +b.featured, +b.bestseller, +b.published, now, now,
      );
      const bookId = Number(res.lastInsertRowid);
      db.prepare('INSERT INTO inventory_movements (book_id, delta, reason, reference, actor, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(bookId, b.stock, 'INITIAL', 'إضافة كتاب جديد', 'المدير', now);
    }
    return { success: id ? 'تم تحديث بيانات الكتاب.' : 'تمت إضافة الكتاب بنجاح.' };
  });
  revalidatePath('/books');
  revalidatePath('/');
  revalidatePath('/admin/books');
  return result;
}

export async function archiveBookAction(id: number) {
  await adminOnly();
  execute('UPDATE books SET archived = 1, updated_at = ? WHERE id = ?', new Date().toISOString().replace('T', ' ').slice(0, 19), id);
  revalidatePath('/books');
  revalidatePath('/admin/books');
}

export async function adjustStockAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await adminOnly();
  const id = Number(formData.get('book_id'));
  const delta = Number(formData.get('delta'));
  const reason = String(formData.get('reason') ?? 'تعديل يدوي').trim().slice(0, 120);
  if (!Number.isInteger(id) || !Number.isInteger(delta) || delta === 0) return { error: 'يرجى إدخال قيمة صحيحة للتعديل.' };
  const book = queryOne<Book>('SELECT * FROM books WHERE id = ?', id);
  if (!book) return { error: 'الكتاب غير موجود.' };
  if (book.stock + delta < 0) return { error: 'لا يمكن أن يصبح المخزون سالباً.' };
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  withTransaction((db) => {
    db.prepare('UPDATE books SET stock = stock + ?, updated_at = ? WHERE id = ? AND stock + ? >= 0').run(delta, now, id, delta);
    db.prepare('INSERT INTO inventory_movements (book_id, delta, reason, reference, actor, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, delta, 'MANUAL', reason, 'المدير', now);
  });
  revalidatePath('/admin/inventory');
  revalidatePath('/admin/books');
  revalidatePath('/books');
  return { success: 'تم تحديث المخزون وتسجيل الحركة.' };
}

// ── Categories ───────────────────────────────────────────────────────────────

const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).default(''),
  color: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default('#173C33'),
  icon: z.string().trim().max(30).default('book'),
  sort_order: z.coerce.number().int().default(0),
});

export async function saveCategoryAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await adminOnly();
  const id = Number(formData.get('id') ?? 0);
  const parsed = categorySchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description') ?? '',
    color: formData.get('color') ?? '#173C33',
    icon: formData.get('icon') ?? 'book',
    sort_order: formData.get('sort_order') ?? 0,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const c = parsed.data;
  if (id) {
    execute('UPDATE categories SET name=?, description=?, color=?, icon=?, sort_order=? WHERE id=?',
      c.name, c.description, c.color, c.icon, c.sort_order, id);
  } else {
    let slug = slugify(c.name);
    let n = 2;
    while (queryOne('SELECT 1 FROM categories WHERE slug = ?', slug)) slug = `${slugify(c.name)}-${n++}`;
    execute('INSERT INTO categories (slug, name, description, color, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
      slug, c.name, c.description, c.color, c.icon, c.sort_order);
  }
  revalidatePath('/books');
  revalidatePath('/');
  revalidatePath('/admin/categories');
  return { success: id ? 'تم تحديث التصنيف.' : 'تمت إضافة التصنيف.' };
}

export async function deleteCategoryAction(id: number) {
  await adminOnly();
  execute('DELETE FROM categories WHERE id = ?', id);
  revalidatePath('/books');
  revalidatePath('/admin/categories');
}

// ── Orders ───────────────────────────────────────────────────────────────────

export async function updateOrderStatusAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await anyStaff();
  const id = Number(formData.get('order_id'));
  const status = String(formData.get('status') ?? '');
  const allowed = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  if (!allowed.includes(status)) return { error: 'حالة الطلب غير صالحة.' };
  const order = queryOne<Order>('SELECT * FROM orders WHERE id = ?', id);
  if (!order) return { error: 'الطلب غير موجود.' };
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  withTransaction((db) => {
    db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);
    if (status === 'CONFIRMED' && order.payment_method === 'BANK') {
      db.prepare("UPDATE orders SET payment_status = 'PAID' WHERE id = ?").run(id);
    }
    // Restock when an active order is cancelled for the first time.
    if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
      const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id) as OrderItem[];
      for (const item of items) {
        if (!item.book_id) continue;
        db.prepare('UPDATE books SET stock = stock + ?, updated_at = ? WHERE id = ?').run(item.quantity, now, item.book_id);
        db.prepare('INSERT INTO inventory_movements (book_id, delta, reason, reference, actor, created_at) VALUES (?, ?, ?, ?, ?, ?)')
          .run(item.book_id, item.quantity, 'CANCEL_RESTORE', order.order_number, 'فريق الطلبات', now);
      }
    }
  });
  revalidatePath('/admin/orders');
  revalidatePath('/admin');
  revalidatePath(`/orders/${order.order_number}`);
  return { success: 'تم تحديث حالة الطلب.' };
}

export async function updateOrderNotesAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await anyStaff();
  const id = Number(formData.get('order_id'));
  const notes = String(formData.get('internal_notes') ?? '').trim().slice(0, 2000);
  execute('UPDATE orders SET internal_notes = ?, updated_at = ? WHERE id = ?',
    notes, new Date().toISOString().replace('T', ' ').slice(0, 19), id);
  revalidatePath('/admin/orders');
  return { success: 'تم حفظ الملاحظات الداخلية.' };
}

export async function updatePaymentStatusAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await anyStaff();
  const id = Number(formData.get('order_id'));
  const paymentStatus = String(formData.get('payment_status') ?? '');
  if (!['UNPAID', 'PAID', 'REFUNDED'].includes(paymentStatus)) return { error: 'حالة الدفع غير صالحة.' };
  execute('UPDATE orders SET payment_status = ?, updated_at = ? WHERE id = ?',
    paymentStatus, new Date().toISOString().replace('T', ' ').slice(0, 19), id);
  revalidatePath('/admin/orders');
  return { success: 'تم تحديث حالة الدفع.' };
}

// ── Customers ────────────────────────────────────────────────────────────────

export async function toggleCustomerActiveAction(id: number) {
  await adminOnly();
  const row = queryOne<{ active: number }>('SELECT active FROM users WHERE id = ? AND role = ?', id, 'CUSTOMER');
  if (!row) return;
  execute('UPDATE users SET active = ? WHERE id = ?', row.active ? 0 : 1, id);
  if (row.active) execute('DELETE FROM sessions WHERE user_id = ?', id);
  revalidatePath('/admin/customers');
}

// ── Articles ─────────────────────────────────────────────────────────────────

const articleSchema = z.object({
  title: z.string().trim().min(3).max(200),
  excerpt: z.string().trim().max(500).default(''),
  content: z.string().trim().max(50000).default(''),
  category: z.string().trim().max(80).default('مقال أدبي'),
  author: z.string().trim().max(100).default('هيئة تحرير مكتبة الأفق'),
  cover_style: z.string().trim().max(32).default('emerald'),
  cover_image: z.string().trim().max(500).default(''),
  seo_title: z.string().trim().max(200).default(''),
  seo_description: z.string().trim().max(300).default(''),
  status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED']),
  scheduled_at: z.string().trim().default(''),
});

export async function saveArticleAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await adminOnly();
  const id = Number(formData.get('id') ?? 0);
  const parsed = articleSchema.safeParse({
    title: formData.get('title'),
    excerpt: formData.get('excerpt') ?? '',
    content: formData.get('content') ?? '',
    category: formData.get('category') ?? 'مقال أدبي',
    author: formData.get('author') ?? 'هيئة تحرير مكتبة الأفق',
    cover_style: formData.get('cover_style') ?? 'emerald',
    cover_image: formData.get('cover_image') ?? '',
    seo_title: formData.get('seo_title') ?? '',
    seo_description: formData.get('seo_description') ?? '',
    status: formData.get('status'),
    scheduled_at: formData.get('scheduled_at') ?? '',
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const a = parsed.data;
  const related = formData.getAll('related_book_ids').map(String).filter(Boolean);
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const publishedAt = a.status === 'PUBLISHED' ? now : null;
  const scheduledAt = a.status === 'SCHEDULED' && a.scheduled_at ? a.scheduled_at.replace('T', ' ') : null;
  if (a.status === 'SCHEDULED' && !scheduledAt) return { error: 'يرجى تحديد تاريخ النشر المجدول.' };

  if (id) {
    execute(`UPDATE articles SET title=?, excerpt=?, content=?, category=?, author=?, cover_style=?,
      cover_image=?, seo_title=?, seo_description=?, status=?, published_at=COALESCE(?, published_at),
      scheduled_at=?, related_book_ids=?, updated_at=? WHERE id=?`,
      a.title, a.excerpt, a.content, a.category, a.author, a.cover_style, a.cover_image,
      a.seo_title || a.title, a.seo_description || a.excerpt, a.status, publishedAt,
      scheduledAt, JSON.stringify(related), now, id);
  } else {
    let slug = slugify(a.title);
    let n = 2;
    while (queryOne('SELECT 1 FROM articles WHERE slug = ?', slug)) slug = `${slugify(a.title)}-${n++}`;
    execute(`INSERT INTO articles
      (slug, title, excerpt, content, cover_style, cover_image, category, author, seo_title,
       seo_description, status, published_at, scheduled_at, related_book_ids, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      slug, a.title, a.excerpt, a.content, a.cover_style, a.cover_image, a.category, a.author,
      a.seo_title || a.title, a.seo_description || a.excerpt, a.status, publishedAt,
      scheduledAt, JSON.stringify(related), now, now);
  }
  revalidatePath('/articles');
  revalidatePath('/');
  revalidatePath('/admin/articles');
  return { success: id ? 'تم تحديث المقال.' : 'تم حفظ المقال.' };
}

export async function deleteArticleAction(id: number) {
  await adminOnly();
  execute('DELETE FROM articles WHERE id = ?', id);
  revalidatePath('/articles');
  revalidatePath('/admin/articles');
}

// ── Settings ─────────────────────────────────────────────────────────────────

export async function saveSettingsAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await adminOnly();
  const patch: Partial<SiteSettings> = {
    store_name: String(formData.get('store_name') ?? '').trim(),
    store_tagline: String(formData.get('store_tagline') ?? '').trim(),
    store_description: String(formData.get('store_description') ?? '').trim(),
    announcement: String(formData.get('announcement') ?? '').trim(),
    phone: String(formData.get('phone') ?? '').trim(),
    whatsapp: String(formData.get('whatsapp') ?? '').trim(),
    email: String(formData.get('email') ?? '').trim(),
    address: String(formData.get('address') ?? '').trim(),
    hours: String(formData.get('hours') ?? '').trim(),
    social_instagram: String(formData.get('social_instagram') ?? '').trim(),
    social_facebook: String(formData.get('social_facebook') ?? '').trim(),
    social_x: String(formData.get('social_x') ?? '').trim(),
    hero_title: String(formData.get('hero_title') ?? '').trim(),
    hero_subtitle: String(formData.get('hero_subtitle') ?? '').trim(),
    hero_cta: String(formData.get('hero_cta') ?? '').trim(),
    shipping_fee_fils: toFils(String(formData.get('shipping_fee') ?? '0')),
    free_shipping_threshold_fils: toFils(String(formData.get('free_shipping_threshold') ?? '0')),
    payment_cod: formData.get('payment_cod') === 'on',
    payment_bank: formData.get('payment_bank') === 'on',
    payment_gateway: formData.get('payment_gateway') === 'on',
    bank_name: String(formData.get('bank_name') ?? '').trim(),
    bank_iban: String(formData.get('bank_iban') ?? '').trim(),
    seo_title: String(formData.get('seo_title') ?? '').trim(),
    seo_description: String(formData.get('seo_description') ?? '').trim(),
  };
  if (!patch.store_name) return { error: 'اسم المكتبة مطلوب.' };
  saveSettings(patch);
  revalidatePath('/', 'layout');
  revalidatePath('/admin/settings');
  return { success: 'تم حفظ إعدادات المكتبة.' };
}
