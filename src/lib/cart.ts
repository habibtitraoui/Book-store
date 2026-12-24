import { execute, queryAll, queryOne, withTransaction } from './db';
import { resolveCartKey } from './auth';
import { getSettings } from './settings';
import type { Coupon, CartLine, Totals } from './types';

export type { CartLine, Totals };

export async function getCartLines(cartKey?: string): Promise<CartLine[]> {
  const key = cartKey ?? (await resolveCartKey());
  return queryAll<CartLine>(
    `SELECT c.book_id AS bookId, c.quantity,
            b.id, b.slug, b.title, b.author, b.price_fils, b.compare_at_fils, b.stock,
            b.cover_style, b.cover_image, b.published, b.archived
     FROM cart_items c JOIN books b ON b.id = c.book_id
     WHERE c.cart_key = ?
     ORDER BY c.id DESC`,
    key,
  );
}

export async function getCartCount(cartKey?: string): Promise<number> {
  const key = cartKey ?? (await resolveCartKey());
  const row = queryOne<{ total: number | null }>(
    'SELECT SUM(quantity) AS total FROM cart_items WHERE cart_key = ?',
    key,
  );
  return Number(row?.total ?? 0);
}

export function findCoupon(code: string): Coupon | null {
  const clean = code.trim().toUpperCase();
  if (!clean) return null;
  const coupon = queryOne<Coupon>('SELECT * FROM coupons WHERE code = ? AND active = 1', clean);
  if (!coupon) return null;
  if (coupon.expires_at && Date.parse(coupon.expires_at.replace(' ', 'T') + 'Z') < Date.now()) return null;
  if (coupon.usage_limit > 0 && coupon.used_count >= coupon.usage_limit) return null;
  return coupon;
}

export function calculateTotals(lines: CartLine[], couponCode = ''): Totals & { coupon: Coupon | null; error: string } {
  const settings = getSettings();
  const subtotal = lines.reduce((sum, l) => sum + l.price_fils * l.quantity, 0);
  const coupon = couponCode ? findCoupon(couponCode) : null;
  let error = '';
  let discount = 0;

  if (couponCode && !coupon) {
    error = 'رمز الخصم غير صالح أو منتهي الصلاحية.';
  } else if (coupon) {
    if (subtotal < coupon.min_order_fils) {
      error = `الحد الأدنى لاستخدام هذا الرمز هو ${(coupon.min_order_fils / 1000).toFixed(3)} د.أ.`;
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
  return withTransaction((db) => {
    const book = db.prepare('SELECT id, title, stock, published, archived FROM books WHERE id = ?').get(bookId) as
      | { id: number; title: string; stock: number; published: number; archived: number }
      | undefined;
    if (!book || !book.published || book.archived) throw new Error('هذا الكتاب غير متاح حالياً.');
    const existing = db.prepare('SELECT quantity FROM cart_items WHERE cart_key = ? AND book_id = ?').get(key, bookId) as
      | { quantity: number }
      | undefined;
    const next = Math.min(book.stock, (existing?.quantity ?? 0) + qty, 99);
    if (next < 1) throw new Error('الكتاب غير متوفر في المخزون.');
    if (existing) {
      db.prepare('UPDATE cart_items SET quantity = ? WHERE cart_key = ? AND book_id = ?').run(next, key, bookId);
    } else {
      db.prepare('INSERT INTO cart_items (cart_key, book_id, quantity) VALUES (?, ?, ?)').run(key, bookId, next);
    }
    return { added: next - (existing?.quantity ?? 0), cartCount: countCart(db, key) };
  });
}

export async function setCartQuantity(bookId: number, quantity: number) {
  const key = await resolveCartKey();
  return withTransaction((db) => {
    const book = db.prepare('SELECT stock, published, archived FROM books WHERE id = ?').get(bookId) as
      | { stock: number; published: number; archived: number }
      | undefined;
    if (!book) throw new Error('الكتاب غير موجود.');
    if (quantity <= 0) {
      db.prepare('DELETE FROM cart_items WHERE cart_key = ? AND book_id = ?').run(key, bookId);
    } else {
      if (!book.published || book.archived || book.stock < 1) throw new Error('الكتاب غير متوفر في المخزون.');
      const qty = Math.min(quantity, book.stock, 99);
      db.prepare(
        'INSERT INTO cart_items (cart_key, book_id, quantity) VALUES (?, ?, ?) ON CONFLICT(cart_key, book_id) DO UPDATE SET quantity = excluded.quantity',
      ).run(key, bookId, qty);
    }
    return { cartCount: countCart(db, key) };
  });
}

export async function removeCartItem(bookId: number) {
  const key = await resolveCartKey();
  execute('DELETE FROM cart_items WHERE cart_key = ? AND book_id = ?', key, bookId);
  return { cartCount: getCartCountSync(key) };
}

function countCart(db: { prepare: (sql: string) => { get: (...args: never[]) => unknown } }, key: string): number {
  const row = db.prepare('SELECT SUM(quantity) AS total FROM cart_items WHERE cart_key = ?').get(key as never) as
    | { total: number | null }
    | undefined;
  return Number(row?.total ?? 0);
}

function getCartCountSync(key: string): number {
  const row = queryOne<{ total: number | null }>('SELECT SUM(quantity) AS total FROM cart_items WHERE cart_key = ?', key);
  return Number(row?.total ?? 0);
}

export async function clearCart(cartKey?: string) {
  const key = cartKey ?? (await resolveCartKey());
  execute('DELETE FROM cart_items WHERE cart_key = ?', key);
}
