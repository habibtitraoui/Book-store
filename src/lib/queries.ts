import { queryAll, queryOne } from './db';
import { normalizeArabic } from './format';
import type { Article, Book, Category, Order, OrderItem } from './types';

const PUBLIC_BOOK_SELECT = `
  SELECT b.*, c.name AS category_name, c.slug AS category_slug
  FROM books b LEFT JOIN categories c ON c.id = b.category_id
`;

export function getCategories(): Category[] {
  return queryAll<Category>(
    `SELECT c.*, (SELECT COUNT(*) FROM books b WHERE b.category_id = c.id AND b.published = 1 AND b.archived = 0) AS book_count
     FROM categories c ORDER BY c.sort_order, c.name`,
  );
}

export function getCategoryBySlug(slug: string): Category | null {
  return queryOne<Category>('SELECT * FROM categories WHERE slug = ?', slug);
}

export type BookFilters = {
  q?: string;
  category?: string;
  minPrice?: number; // JOD
  maxPrice?: number; // JOD
  inStock?: boolean;
  sort?: string;
  page?: number;
  perPage?: number;
  featured?: boolean;
  bestseller?: boolean;
};

export function getBooks(filters: BookFilters = {}) {
  const where: string[] = ['b.published = 1', 'b.archived = 0'];
  const params: unknown[] = [];
  const q = filters.q ? normalizeArabic(filters.q) : '';
  if (q) {
    for (const token of q.split(' ').filter(Boolean)) {
      where.push('b.search_text LIKE ?');
      params.push(`%${token}%`);
    }
  }
  if (filters.category) {
    where.push('c.slug = ?');
    params.push(filters.category);
  }
  if (filters.minPrice !== undefined && Number.isFinite(filters.minPrice)) {
    where.push('b.price_fils >= ?');
    params.push(Math.round(filters.minPrice * 1000));
  }
  if (filters.maxPrice !== undefined && Number.isFinite(filters.maxPrice)) {
    where.push('b.price_fils <= ?');
    params.push(Math.round(filters.maxPrice * 1000));
  }
  if (filters.inStock) where.push('b.stock > 0');
  if (filters.featured) where.push('b.featured = 1');
  if (filters.bestseller) where.push('b.bestseller = 1');

  const clause = where.join(' AND ');
  const orderBy =
    filters.sort === 'price_asc' ? 'b.price_fils ASC' :
    filters.sort === 'price_desc' ? 'b.price_fils DESC' :
    filters.sort === 'popular' ? 'b.popularity DESC, b.created_at DESC' :
    'b.created_at DESC, b.id DESC';

  const perPage = Math.max(1, Math.min(48, filters.perPage ?? 12));
  const page = Math.max(1, filters.page ?? 1);
  const countRow = queryOne<{ total: number }>(
    `SELECT COUNT(*) AS total FROM books b LEFT JOIN categories c ON c.id = b.category_id WHERE ${clause}`,
    ...params,
  );
  const total = Number(countRow?.total ?? 0);
  const items = queryAll<Book>(
    `${PUBLIC_BOOK_SELECT} WHERE ${clause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    ...params, perPage, (page - 1) * perPage,
  );
  return { items, total, page, perPage, pages: Math.ceil(total / perPage) };
}

export function getBookBySlug(slug: string): Book | null {
  return queryOne<Book>(`${PUBLIC_BOOK_SELECT} WHERE b.slug = ? AND b.published = 1 AND b.archived = 0`, slug);
}

export function getBookById(id: number): Book | null {
  return queryOne<Book>(`${PUBLIC_BOOK_SELECT} WHERE b.id = ?`, id);
}

export function getRelatedBooks(book: Book, limit = 4): Book[] {
  return queryAll<Book>(
    `${PUBLIC_BOOK_SELECT} WHERE b.published = 1 AND b.archived = 0 AND b.id != ?
     ORDER BY (CASE WHEN b.category_id = ? THEN 0 ELSE 1 END), b.popularity DESC LIMIT ?`,
    book.id, book.category_id ?? -1, limit,
  );
}

export function getPublishedArticles(limit?: number): Article[] {
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const lim = limit ? `LIMIT ${Math.max(1, Math.min(50, limit))}` : '';
  return queryAll<Article>(
    `SELECT * FROM articles
     WHERE status = 'PUBLISHED' AND (published_at IS NULL OR published_at <= ?)
     ORDER BY COALESCE(published_at, created_at) DESC, id DESC ${lim}`,
    now,
  );
}

export function getArticleBySlug(slug: string): Article | null {
  return queryOne<Article>(
    `SELECT * FROM articles WHERE slug = ? AND status = 'PUBLISHED' AND (published_at IS NULL OR published_at <= ?)`,
    slug, new Date().toISOString().replace('T', ' ').slice(0, 19),
  );
}

export function getArticlesBySlugs(slugs: string[]): Book[] {
  if (!slugs.length) return [];
  const placeholders = slugs.map(() => '?').join(',');
  return queryAll<Book>(
    `${PUBLIC_BOOK_SELECT} WHERE b.slug IN (${placeholders}) AND b.published = 1 AND b.archived = 0`,
    ...slugs,
  );
}

export function getOrderWithItems(orderNumber: string): { order: Order; items: OrderItem[] } | null {
  const order = queryOne<Order>('SELECT * FROM orders WHERE order_number = ?', orderNumber);
  if (!order) return null;
  const items = queryAll<OrderItem>('SELECT * FROM order_items WHERE order_id = ? ORDER BY id', order.id);
  return { order, items };
}

export function getDashboardStats() {
  const scalar = (sql: string) => Number((queryOne<{ v: number | null }>(sql) as { v: number | null })?.v ?? 0);
  return {
    revenueFils: scalar(`SELECT SUM(total_fils) AS v FROM orders WHERE status != 'CANCELLED'`),
    totalOrders: scalar('SELECT COUNT(*) AS v FROM orders'),
    pendingOrders: scalar(`SELECT COUNT(*) AS v FROM orders WHERE status = 'PENDING'`),
    completedOrders: scalar(`SELECT COUNT(*) AS v FROM orders WHERE status = 'DELIVERED'`),
    customers: scalar(`SELECT COUNT(*) AS v FROM users WHERE role = 'CUSTOMER'`),
    books: scalar(`SELECT COUNT(*) AS v FROM books WHERE archived = 0`),
    lowStock: scalar('SELECT COUNT(*) AS v FROM books WHERE stock > 0 AND stock <= 5 AND archived = 0'),
    outOfStock: scalar('SELECT COUNT(*) AS v FROM books WHERE stock = 0 AND archived = 0'),
    salesByDay: queryAll<{ day: string; total: number; count: number }>(
      `SELECT substr(created_at, 1, 10) AS day, SUM(total_fils) AS total, COUNT(*) AS count
       FROM orders WHERE status != 'CANCELLED'
       GROUP BY day ORDER BY day DESC LIMIT 14`,
    ).reverse(),
  };
}
