import type {
  Article as PrismaArticle,
  Book as PrismaBook,
  Category as PrismaCategory,
  Coupon as PrismaCoupon,
  Order as PrismaOrder,
  OrderItem as PrismaOrderItem,
} from '@prisma/client';
import type { Article, Book, Category, Coupon, Order, OrderItem } from './types';

/**
 * Mappers from Prisma model objects to the app's row shapes (src/lib/types.ts):
 * snake_case columns, "YYYY-MM-DD HH:mm:ss" UTC date strings, booleans as 0/1.
 * This keeps every component and helper working exactly as before.
 */

export function fmtDate(d: Date | null | undefined): string | null {
  if (!d) return null;
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

const bit = (b: boolean): number => (b ? 1 : 0);

export type BookWithCategory = PrismaBook & { category?: PrismaCategory | null };

export function toBookRow(book: BookWithCategory): Book {
  return {
    id: book.id,
    slug: book.slug,
    title: book.title,
    author: book.author,
    translator: book.translator,
    publisher: book.publisher,
    isbn: book.isbn,
    pages: book.pages,
    language: book.language,
    publication_date: book.publicationDate,
    short_description: book.shortDescription,
    description: book.description,
    category_id: book.categoryId,
    category_name: book.category?.name ?? null,
    category_slug: book.category?.slug ?? null,
    price_fils: book.price,
    compare_at_fils: book.compareAt,
    stock: book.stock,
    cover_style: book.coverStyle,
    cover_image: book.coverImage,
    featured: bit(book.featured),
    bestseller: bit(book.bestseller),
    published: bit(book.published),
    archived: bit(book.archived),
    popularity: book.popularity,
    created_at: fmtDate(book.createdAt) as string,
    updated_at: fmtDate(book.updatedAt) as string,
  };
}

export function toCategoryRow(c: PrismaCategory, bookCount?: number): Category {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    color: c.color,
    icon: c.icon,
    sort_order: c.sortOrder,
    ...(bookCount !== undefined ? { book_count: bookCount } : {}),
  };
}

export function toArticleRow(a: PrismaArticle): Article {
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    content: a.content,
    cover_style: a.coverStyle,
    cover_image: a.coverImage,
    category: a.category,
    author: a.author,
    seo_title: a.seoTitle,
    seo_description: a.seoDescription,
    status: a.status,
    published_at: fmtDate(a.publishedAt),
    scheduled_at: fmtDate(a.scheduledAt),
    related_book_ids: a.relatedBookIds,
    created_at: fmtDate(a.createdAt) as string,
    updated_at: fmtDate(a.updatedAt) as string,
  };
}

export function toCouponRow(c: PrismaCoupon): Coupon {
  return {
    id: c.id,
    code: c.code,
    discount_type: c.discountType as Coupon['discount_type'],
    value: c.value,
    min_order_fils: c.minOrder,
    active: bit(c.active),
    expires_at: fmtDate(c.expiresAt),
    usage_limit: c.usageLimit,
    used_count: c.usedCount,
  };
}

export function toOrderRow(o: PrismaOrder): Order {
  return {
    id: o.id,
    order_number: o.orderNumber,
    user_id: o.userId,
    customer_name: o.customerName,
    customer_phone: o.customerPhone,
    customer_email: o.customerEmail,
    city: o.city,
    area: o.area,
    address: o.address,
    delivery_notes: o.deliveryNotes,
    payment_method: o.paymentMethod,
    payment_status: o.paymentStatus,
    status: o.status,
    subtotal_fils: o.subtotal,
    discount_fils: o.discount,
    coupon_code: o.couponCode,
    shipping_fils: o.shipping,
    total_fils: o.total,
    internal_notes: o.internalNotes,
    created_at: fmtDate(o.createdAt) as string,
    updated_at: fmtDate(o.updatedAt) as string,
  };
}

export function toOrderItemRow(i: PrismaOrderItem): OrderItem {
  return {
    id: i.id,
    order_id: i.orderId,
    book_id: i.bookId,
    title_snapshot: i.titleSnapshot,
    author_snapshot: i.authorSnapshot,
    cover_snapshot: i.coverSnapshot,
    unit_price_fils: i.unitPrice,
    quantity: i.quantity,
    line_total_fils: i.lineTotal,
  };
}
