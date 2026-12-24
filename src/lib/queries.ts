import type { OrderStatus, Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { fmtDate, toArticleRow, toBookRow, toCategoryRow, toOrderItemRow, toOrderRow } from './mappers';
import { normalizeArabic } from './format';
import type { AddressRow, Article, Book, Category, Order, OrderItem } from './types';

export async function getCategories(): Promise<Category[]> {
  const rows = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: {
      _count: { select: { books: { where: { published: true, archived: false } } } },
    },
  });
  return rows.map((c) => toCategoryRow(c, c._count.books));
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const c = await prisma.category.findUnique({ where: { slug } });
  return c ? toCategoryRow(c) : null;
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

export async function getBooks(filters: BookFilters = {}) {
  const where: Prisma.BookWhereInput = { published: true, archived: false };
  const q = filters.q ? normalizeArabic(filters.q) : '';
  const tokens = q.split(' ').filter(Boolean);
  if (tokens.length) {
    where.AND = tokens.map((token) => ({ searchText: { contains: token } }));
  }
  if (filters.category) {
    where.category = { is: { slug: filters.category } };
  }
  const price: Prisma.IntFilter = {};
  if (filters.minPrice !== undefined && Number.isFinite(filters.minPrice)) {
    price.gte = Math.round(filters.minPrice * 1000);
  }
  if (filters.maxPrice !== undefined && Number.isFinite(filters.maxPrice)) {
    price.lte = Math.round(filters.maxPrice * 1000);
  }
  if (price.gte !== undefined || price.lte !== undefined) where.price = price;
  if (filters.inStock) where.stock = { gt: 0 };
  if (filters.featured) where.featured = true;
  if (filters.bestseller) where.bestseller = true;

  const orderBy: Prisma.BookOrderByWithRelationInput[] =
    filters.sort === 'price_asc' ? [{ price: 'asc' }] :
    filters.sort === 'price_desc' ? [{ price: 'desc' }] :
    filters.sort === 'popular' ? [{ popularity: 'desc' }, { createdAt: 'desc' }] :
    [{ createdAt: 'desc' }, { id: 'desc' }];

  const perPage = Math.max(1, Math.min(48, filters.perPage ?? 12));
  const page = Math.max(1, filters.page ?? 1);
  const [total, items] = await Promise.all([
    prisma.book.count({ where }),
    prisma.book.findMany({
      where,
      include: { category: true },
      orderBy,
      skip: (page - 1) * perPage,
      take: perPage,
    }),
  ]);
  return { items: items.map(toBookRow), total, page, perPage, pages: Math.ceil(total / perPage) };
}

export async function getBookBySlug(slug: string): Promise<Book | null> {
  const b = await prisma.book.findFirst({
    where: { slug, published: true, archived: false },
    include: { category: true },
  });
  return b ? toBookRow(b) : null;
}

export async function getBookById(id: number): Promise<Book | null> {
  const b = await prisma.book.findUnique({ where: { id }, include: { category: true } });
  return b ? toBookRow(b) : null;
}

export async function getRelatedBooks(book: Book, limit = 4): Promise<Book[]> {
  const visible = { published: true, archived: false, id: { not: book.id } };
  const sameCategory = book.category_id
    ? await prisma.book.findMany({
        where: { ...visible, categoryId: book.category_id },
        include: { category: true },
        orderBy: { popularity: 'desc' },
        take: limit,
      })
    : [];
  const excludeIds = [book.id, ...sameCategory.map((b) => b.id)];
  const others = await prisma.book.findMany({
    where: { published: true, archived: false, id: { notIn: excludeIds } },
    include: { category: true },
    orderBy: { popularity: 'desc' },
    take: Math.max(0, limit - sameCategory.length),
  });
  return [...sameCategory, ...others].slice(0, limit).map(toBookRow);
}

export async function getPublishedArticles(limit?: number): Promise<Article[]> {
  const rows = await prisma.article.findMany({
    where: {
      status: 'PUBLISHED',
      OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }],
    },
  });
  rows.sort((a, b) => {
    const diff = (b.publishedAt ?? b.createdAt).getTime() - (a.publishedAt ?? a.createdAt).getTime();
    return diff !== 0 ? diff : b.id - a.id;
  });
  const sliced = limit ? rows.slice(0, Math.max(1, Math.min(50, limit))) : rows;
  return sliced.map(toArticleRow);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const a = await prisma.article.findFirst({
    where: {
      slug,
      status: 'PUBLISHED',
      OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }],
    },
  });
  return a ? toArticleRow(a) : null;
}

export async function getArticlesBySlugs(slugs: string[]): Promise<Book[]> {
  if (!slugs.length) return [];
  const rows = await prisma.book.findMany({
    where: { slug: { in: slugs }, published: true, archived: false },
    include: { category: true },
  });
  return rows.map(toBookRow);
}

export async function getOrderWithItems(orderNumber: string): Promise<{ order: Order; items: OrderItem[] } | null> {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: { orderBy: { id: 'asc' } } },
  });
  if (!order) return null;
  return { order: toOrderRow(order), items: order.items.map(toOrderItemRow) };
}

export async function getDashboardStats() {
  const [revenue, totalOrders, pendingOrders, completedOrders, customers, books, lowStock, outOfStock, salesByDayRaw] =
    await Promise.all([
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: 'CANCELLED' } },
      }),
      prisma.order.count(),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.order.count({ where: { status: 'DELIVERED' } }),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.book.count({ where: { archived: false } }),
      prisma.book.count({ where: { stock: { gt: 0, lte: 5 }, archived: false } }),
      prisma.book.count({ where: { stock: 0, archived: false } }),
      prisma.$queryRaw<Array<{ day: string; total: number; count: number }>>`
        SELECT to_char(created_at, 'YYYY-MM-DD') AS day,
               COALESCE(SUM(total_fils), 0)::int AS total,
               COUNT(*)::int AS count
        FROM "Order"
        WHERE status::text != 'CANCELLED'
        GROUP BY day
        ORDER BY day DESC
        LIMIT 14`,
    ]);
  return {
    revenueFils: revenue._sum.total ?? 0,
    totalOrders,
    pendingOrders,
    completedOrders,
    customers,
    books,
    lowStock,
    outOfStock,
    salesByDay: salesByDayRaw.reverse(),
  };
}

// ── Account / checkout helpers ───────────────────────────────────────────────

export async function getUserAddresses(userId: number): Promise<AddressRow[]> {
  const rows = await prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { id: 'desc' }],
  });
  return rows.map((a) => ({
    id: a.id,
    user_id: a.userId,
    label: a.label,
    full_name: a.fullName,
    phone: a.phone,
    city: a.city,
    area: a.area,
    details: a.details,
    notes: a.notes,
    is_default: a.isDefault ? 1 : 0,
    created_at: fmtDate(a.createdAt) as string,
  }));
}

export async function getOrdersByUser(userId: number, take = 30): Promise<Order[]> {
  const rows = await prisma.order.findMany({
    where: { userId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take,
  });
  return rows.map(toOrderRow);
}

// ── Admin helpers ────────────────────────────────────────────────────────────

export async function getRecentOrders(take = 6): Promise<Order[]> {
  const rows = await prisma.order.findMany({
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take,
  });
  return rows.map(toOrderRow);
}

export async function getLowStockBooks(take = 6): Promise<Book[]> {
  const rows = await prisma.book.findMany({
    where: { stock: { lte: 5 }, archived: false },
    orderBy: { stock: 'asc' },
    take,
  });
  return rows.map(toBookRow);
}

export async function getNonArchivedBooksByTitle(): Promise<Book[]> {
  const rows = await prisma.book.findMany({
    where: { archived: false },
    orderBy: { title: 'asc' },
  });
  return rows.map(toBookRow);
}

export async function getAdminBookList(): Promise<Book[]> {
  const rows = await prisma.book.findMany({
    where: { archived: false },
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
  });
  return rows.map(toBookRow);
}

export async function getAdminCategories(): Promise<Category[]> {
  const rows = await prisma.category.findMany({ orderBy: { sortOrder: 'asc' } });
  return rows.map((c) => toCategoryRow(c));
}

export async function getAdminArticles(): Promise<Article[]> {
  const rows = await prisma.article.findMany({
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
  });
  return rows.map(toArticleRow);
}

export async function getArticleForAdmin(id: number): Promise<Article | null> {
  const a = await prisma.article.findUnique({ where: { id } });
  return a ? toArticleRow(a) : null;
}

export async function getOrderForAdmin(id: number): Promise<{ order: Order; items: OrderItem[] } | null> {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { orderBy: { id: 'asc' } } },
  });
  if (!order) return null;
  return { order: toOrderRow(order), items: order.items.map(toOrderItemRow) };
}

export async function getAdminOrdersList(filters: { q?: string; status?: string } = {}): Promise<Order[]> {
  const where: Prisma.OrderWhereInput = {};
  if (filters.status) where.status = filters.status as OrderStatus;
  const q = filters.q?.trim();
  if (q) {
    where.OR = [
      { orderNumber: { contains: q } },
      { customerName: { contains: q } },
      { customerPhone: { contains: q } },
    ];
  }
  const rows = await prisma.order.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: 100,
  });
  return rows.map(toOrderRow);
}

export type AdminCustomerRow = {
  id: number;
  name: string;
  email: string;
  phone: string;
  active: number;
  created_at: string;
  order_count: number;
  total_spent: number;
};

export async function getAdminCustomers(q = ''): Promise<AdminCustomerRow[]> {
  const clean = q.trim();
  const users = await prisma.user.findMany({
    where: {
      role: 'CUSTOMER',
      ...(clean
        ? { OR: [{ name: { contains: clean } }, { email: { contains: clean } }, { phone: { contains: clean } }] }
        : {}),
    },
    include: { orders: { select: { status: true, total: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    active: u.active ? 1 : 0,
    created_at: fmtDate(u.createdAt) as string,
    order_count: u.orders.length,
    total_spent: u.orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + o.total, 0),
  }));
}

export type InventoryMovementRow = {
  id: number;
  book_id: number;
  delta: number;
  reason: string;
  reference: string;
  actor: string;
  created_at: string;
  title: string;
};

export async function getInventoryMovements(take = 40): Promise<InventoryMovementRow[]> {
  const rows = await prisma.inventoryMovement.findMany({
    include: { book: { select: { title: true } } },
    orderBy: { id: 'desc' },
    take,
  });
  return rows.map((m) => ({
    id: m.id,
    book_id: m.bookId,
    delta: m.delta,
    reason: m.reason,
    reference: m.reference,
    actor: m.actor,
    created_at: fmtDate(m.createdAt) as string,
    title: m.book.title,
  }));
}

export async function getSitemapEntries(): Promise<{
  books: Array<{ slug: string; updatedAt: Date }>;
  articles: Array<{ slug: string; updatedAt: Date }>;
}> {
  const [books, articles] = await Promise.all([
    prisma.book.findMany({
      where: { published: true, archived: false },
      select: { slug: true, updatedAt: true },
    }),
    prisma.article.findMany({
      where: { status: 'PUBLISHED' },
      select: { slug: true, updatedAt: true },
    }),
  ]);
  return { books, articles };
}
