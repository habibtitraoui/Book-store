import { prisma } from './prisma';
import { toCouponRow } from './mappers';
import { resolveCartKey } from './auth';
import { formatJOD } from './format';
import { getSettings } from './settings';
import type { Coupon, CartLine, Totals } from './types';

export type { CartLine, Totals };

export async function getCartLines(cartKey?: string): Promise<CartLine[]> {
  const key = cartKey ?? (await resolveCartKey());
  const items = await prisma.cartItem.findMany({
    where: { cartKey: key },
    include: { book: true },
    orderBy: { id: 'desc' },
  });
  return items.map((item) => ({
    bookId: item.bookId,
    quantity: item.quantity,
    id: item.bookId,
    slug: item.book.slug,
    title: item.book.title,
    author: item.book.author,
    price_fils: item.book.price,
    compare_at_fils: item.book.compareAt,
    stock: item.book.stock,
    cover_style: item.book.coverStyle,
    cover_image: item.book.coverImage,
    published: item.book.published ? 1 : 0,
    archived: item.book.archived ? 1 : 0,
  }));
}

export async function getCartCount(cartKey?: string): Promise<number> {
  const key = cartKey ?? (await resolveCartKey());
  const agg = await prisma.cartItem.aggregate({
    where: { cartKey: key },
    _sum: { quantity: true },
  });
  return agg._sum.quantity ?? 0;
}

export async function findCoupon(code: string): Promise<Coupon | null> {
  const clean = code.trim().toUpperCase();
  if (!clean) return null;
  const coupon = await prisma.coupon.findFirst({
    where: { code: clean, active: true },
  });
  if (!coupon) return null;
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) return null;
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) return null;
  return toCouponRow(coupon);
}

export async function calculateTotals(
  lines: CartLine[],
  couponCode = '',
): Promise<Totals & { coupon: Coupon | null; error: string }> {
  const settings = await getSettings();
  const subtotal = lines.reduce((sum, l) => sum + l.price_fils * l.quantity, 0);
  const coupon = couponCode ? await findCoupon(couponCode) : null;
  let error = '';
  let discount = 0;

  if (couponCode && !coupon) {
    error = 'رمز الخصم غير صالح أو منتهي الصلاحية.';
  } else if (coupon) {
    if (subtotal < coupon.min_order_fils) {
      error = `الحد الأدنى لاستخدام هذا الرمز هو ${formatJOD(coupon.min_order_fils)}.`;
    } else {
      discount = coupon.discount_type === 'PERCENT'
        ? Math.round(subtotal * coupon.value / 100)
        : Math.min(coupon.value, subtotal);
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = lines.length === 0 || afterDiscount >= settings.free_shipping_threshold_fils
    ? 0
    : settings.shipping_fee_fils;

  return {
    subtotal,
    discount,
    shipping,
    total: afterDiscount + shipping,
    coupon,
    error,
    freeShippingRemaining: Math.max(0, settings.free_shipping_threshold_fils - afterDiscount),
    freeShippingThreshold: settings.free_shipping_threshold_fils,
  };
}

export async function validateCartForCheckout(cartKey?: string): Promise<{ lines: CartLine[]; errors: string[] }> {
  const lines = await getCartLines(cartKey);
  const errors: string[] = [];
  if (lines.length === 0) return { lines, errors: ['سلة التسوق فارغة.'] };
  for (const line of lines) {
    if (!line.published || line.archived) errors.push(`الكتاب «${line.title}» لم يعد متاحاً للبيع.`);
    else if (line.stock < line.quantity) {
      errors.push(
        line.stock === 0
          ? `الكتاب «${line.title}» نفد من المخزون.`
          : `الكمية المطلوبة من «${line.title}» غير متوفرة (المتاح: ${line.stock}).`,
      );
    }
  }
  return { lines, errors };
}

export async function addToCart(bookId: number, quantity = 1) {
  const key = await resolveCartKey();
  const qty = Math.max(1, Math.min(99, Math.trunc(quantity)));
  return prisma.$transaction(async (tx) => {
    const book = await tx.book.findUnique({
      where: { id: bookId },
      select: { id: true, title: true, stock: true, published: true, archived: true },
    });
    if (!book || !book.published || book.archived) throw new Error('هذا الكتاب غير متاح حالياً.');
    const existing = await tx.cartItem.findUnique({
      where: { cartKey_bookId: { cartKey: key, bookId } },
      select: { quantity: true },
    });
    const next = Math.min(book.stock, (existing?.quantity ?? 0) + qty, 99);
    if (next < 1) throw new Error('الكتاب غير متوفر في المخزون.');
    if (existing) {
      await tx.cartItem.update({
        where: { cartKey_bookId: { cartKey: key, bookId } },
        data: { quantity: next },
      });
    } else {
      await tx.cartItem.create({ data: { cartKey: key, bookId, quantity: next } });
    }
    const agg = await tx.cartItem.aggregate({ where: { cartKey: key }, _sum: { quantity: true } });
    return { added: next - (existing?.quantity ?? 0), cartCount: agg._sum.quantity ?? 0 };
  });
}

export async function setCartQuantity(bookId: number, quantity: number) {
  const key = await resolveCartKey();
  return prisma.$transaction(async (tx) => {
    const book = await tx.book.findUnique({
      where: { id: bookId },
      select: { stock: true, published: true, archived: true },
    });
    if (!book) throw new Error('الكتاب غير موجود.');
    if (quantity <= 0) {
      await tx.cartItem.deleteMany({ where: { cartKey: key, bookId } });
    } else {
      if (!book.published || book.archived || book.stock < 1) throw new Error('الكتاب غير متوفر في المخزون.');
      const qty = Math.min(quantity, book.stock, 99);
      await tx.cartItem.upsert({
        where: { cartKey_bookId: { cartKey: key, bookId } },
        create: { cartKey: key, bookId, quantity: qty },
        update: { quantity: qty },
      });
    }
    const agg = await tx.cartItem.aggregate({ where: { cartKey: key }, _sum: { quantity: true } });
    return { cartCount: agg._sum.quantity ?? 0 };
  });
}

export async function removeCartItem(bookId: number) {
  const key = await resolveCartKey();
  await prisma.cartItem.deleteMany({ where: { cartKey: key, bookId } });
  return { cartCount: await getCartCount(key) };
}

export async function clearCart(cartKey?: string) {
  const key = cartKey ?? (await resolveCartKey());
  await prisma.cartItem.deleteMany({ where: { cartKey: key } });
}
