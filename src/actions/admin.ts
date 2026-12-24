'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { OrderStatus, PaymentStatus } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { normalizeArabic, slugify, toFils } from '@/lib/format';
import { saveSettings, type SiteSettings } from '@/lib/settings';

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

  const bookData = {
    title: b.title,
    author: b.author,
    translator: b.translator,
    publisher: b.publisher,
    isbn: b.isbn,
    pages: b.pages,
    language: b.language,
    publicationDate: b.publication_date,
    shortDescription: b.short_description,
    description: b.description,
    searchText,
    categoryId,
    price: toFils(b.price),
    compareAt: toFils(b.compare_at),
    stock: b.stock,
    coverStyle: b.cover_style,
    coverImage: b.cover_image,
    featured: b.featured,
    bestseller: b.bestseller,
    published: b.published,
  };

  const result = await prisma.$transaction(async (tx) => {
    if (id) {
      const existing = await tx.book.findUnique({
        where: { id },
        select: { id: true, slug: true, stock: true },
      });
      if (!existing) return { error: 'الكتاب غير موجود.' };
      await tx.book.update({ where: { id }, data: bookData });
      if (b.stock !== existing.stock) {
        await tx.inventoryMovement.create({
          data: {
            bookId: id,
            delta: b.stock - existing.stock,
            reason: 'ADMIN_ADJUST',
            reference: 'تعديل من لوحة الإدارة',
            actor: 'المدير',
          },
        });
      }
    } else {
      let slug = slugBase;
      let counter = 2;
      while (await tx.book.findUnique({ where: { slug }, select: { id: true } })) {
        slug = `${slugBase}-${counter++}`;
      }
      const book = await tx.book.create({ data: { ...bookData, slug } });
      await tx.inventoryMovement.create({
        data: { bookId: book.id, delta: b.stock, reason: 'INITIAL', reference: 'إضافة كتاب جديد', actor: 'المدير' },
      });
    }
    return { success: id ? 'تم تحديث بيانات الكتاب.' : 'تمت إضافة الكتاب بنجاح.' } as AdminState;
  });
  revalidatePath('/books');
  revalidatePath('/');
  revalidatePath('/admin/books');
  return result;
}

export async function archiveBookAction(id: number) {
  await adminOnly();
  await prisma.book.update({ where: { id }, data: { archived: true } });
  revalidatePath('/books');
  revalidatePath('/admin/books');
}

export async function adjustStockAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await adminOnly();
  const id = Number(formData.get('book_id'));
  const delta = Number(formData.get('delta'));
  const reason = String(formData.get('reason') ?? 'تعديل يدوي').trim().slice(0, 120);
  if (!Number.isInteger(id) || !Number.isInteger(delta) || delta === 0) return { error: 'يرجى إدخال قيمة صحيحة للتعديل.' };
  const book = await prisma.book.findUnique({ where: { id }, select: { id: true, stock: true } });
  if (!book) return { error: 'الكتاب غير موجود.' };
  if (book.stock + delta < 0) return { error: 'لا يمكن أن يصبح المخزون سالباً.' };
  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.book.updateMany({
      where: { id, stock: { gte: -delta } },
      data: { stock: { increment: delta } },
    });
    if (res.count !== 1) return false;
    await tx.inventoryMovement.create({
      data: { bookId: id, delta, reason, actor: 'المدير' },
    });
    return true;
  });
  if (!updated) return { error: 'لا يمكن أن يصبح المخزون سالباً.' };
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
  const data = { name: c.name, description: c.description, color: c.color, icon: c.icon, sortOrder: c.sort_order };
  if (id) {
    await prisma.category.update({ where: { id }, data });
  } else {
    let slug = slugify(c.name);
    let n = 2;
    while (await prisma.category.findUnique({ where: { slug }, select: { id: true } })) slug = `${slugify(c.name)}-${n++}`;
    await prisma.category.create({ data: { ...data, slug } });
  }
  revalidatePath('/books');
  revalidatePath('/');
  revalidatePath('/admin/categories');
  return { success: id ? 'تم تحديث التصنيف.' : 'تمت إضافة التصنيف.' };
}

export async function deleteCategoryAction(id: number) {
  await adminOnly();
  await prisma.category.delete({ where: { id } });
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
  const order = await prisma.order.findUnique({
    where: { id },
    select: { id: true, status: true, paymentMethod: true, orderNumber: true },
  });
  if (!order) return { error: 'الطلب غير موجود.' };

  await prisma.$transaction(async (tx) => {
    const data: { status: OrderStatus; paymentStatus?: PaymentStatus } = { status: status as OrderStatus };
    if (status === 'CONFIRMED' && order.paymentMethod === 'BANK') data.paymentStatus = 'PAID';
    await tx.order.update({ where: { id }, data });
    // Restock when an active order is cancelled for the first time.
    if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
      const items = await tx.orderItem.findMany({
        where: { orderId: id },
        select: { bookId: true, quantity: true },
      });
      for (const item of items) {
        if (!item.bookId) continue;
        await tx.book.update({
          where: { id: item.bookId },
          data: { stock: { increment: item.quantity } },
        });
        await tx.inventoryMovement.create({
          data: {
            bookId: item.bookId,
            delta: item.quantity,
            reason: 'CANCEL_RESTORE',
            reference: order.orderNumber,
            actor: 'فريق الطلبات',
          },
        });
      }
    }
  });
  revalidatePath('/admin/orders');
  revalidatePath('/admin');
  revalidatePath(`/orders/${order.orderNumber}`);
  return { success: 'تم تحديث حالة الطلب.' };
}

export async function updateOrderNotesAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await anyStaff();
  const id = Number(formData.get('order_id'));
  const notes = String(formData.get('internal_notes') ?? '').trim().slice(0, 2000);
  await prisma.order.update({ where: { id }, data: { internalNotes: notes } });
  revalidatePath('/admin/orders');
  return { success: 'تم حفظ الملاحظات الداخلية.' };
}

export async function updatePaymentStatusAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await anyStaff();
  const id = Number(formData.get('order_id'));
  const paymentStatus = String(formData.get('payment_status') ?? '');
  if (!['UNPAID', 'PAID', 'REFUNDED'].includes(paymentStatus)) return { error: 'حالة الدفع غير صالحة.' };
  await prisma.order.update({
    where: { id },
    data: { paymentStatus: paymentStatus as PaymentStatus },
  });
  revalidatePath('/admin/orders');
  return { success: 'تم تحديث حالة الدفع.' };
}

// ── Customers ────────────────────────────────────────────────────────────────

export async function toggleCustomerActiveAction(id: number) {
  await adminOnly();
  const row = await prisma.user.findFirst({
    where: { id, role: 'CUSTOMER' },
    select: { active: true },
  });
  if (!row) return;
  await prisma.user.update({ where: { id }, data: { active: !row.active } });
  if (row.active) await prisma.session.deleteMany({ where: { userId: id } });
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
  const now = new Date();
  const publishedAt = a.status === 'PUBLISHED' ? now : null;
  const scheduledAt = a.status === 'SCHEDULED' && a.scheduled_at ? new Date(a.scheduled_at) : null;
  if (a.status === 'SCHEDULED' && !scheduledAt) return { error: 'يرجى تحديد تاريخ النشر المجدول.' };

  const baseData = {
    title: a.title,
    excerpt: a.excerpt,
    content: a.content,
    category: a.category,
    author: a.author,
    coverStyle: a.cover_style,
    coverImage: a.cover_image,
    seoTitle: a.seo_title || a.title,
    seoDescription: a.seo_description || a.excerpt,
    status: a.status,
    scheduledAt,
    relatedBookIds: JSON.stringify(related),
  };

  if (id) {
    await prisma.article.update({
      where: { id },
      // Keep the original published_at unless (re-)publishing now.
      data: { ...baseData, publishedAt: publishedAt ?? undefined },
    });
  } else {
    let slug = slugify(a.title);
    let n = 2;
    while (await prisma.article.findUnique({ where: { slug }, select: { id: true } })) slug = `${slugify(a.title)}-${n++}`;
    await prisma.article.create({ data: { ...baseData, slug, publishedAt } });
  }
  revalidatePath('/articles');
  revalidatePath('/');
  revalidatePath('/admin/articles');
  return { success: id ? 'تم تحديث المقال.' : 'تم حفظ المقال.' };
}

export async function deleteArticleAction(id: number) {
  await adminOnly();
  await prisma.article.delete({ where: { id } });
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
  await saveSettings(patch);
  revalidatePath('/', 'layout');
  revalidatePath('/admin/settings');
  return { success: 'تم حفظ إعدادات المكتبة.' };
}
