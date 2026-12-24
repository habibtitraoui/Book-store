'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getCurrentUser, resolveCartKey } from '@/lib/auth';
import { calculateTotals, getCartLines } from '@/lib/cart';
import { COUPON_COOKIE } from '@/lib/constants';
import { withTransaction } from '@/lib/db';
import { execute } from '@/lib/db';
import { generateOrderNumber } from '@/lib/order';
import { checkRateLimit } from '@/lib/rate-limit';
import { getSettings } from '@/lib/settings';
import type { CartLine } from '@/lib/types';

const checkoutSchema = z.object({
  fullName: z.string().trim().min(3, 'يرجى إدخال الاسم الكامل').max(100),
  phone: z.string().trim().regex(/^(\+?962|0)?7\d{8}$/, 'يرجى إدخال رقم هاتف أردني صحيح (مثل 0791234567)'),
  email: z.string().trim().email('البريد الإلكتروني غير صحيح').or(z.literal('')),
  city: z.string().trim().min(2, 'يرجى اختيار المحافظة').max(60),
  area: z.string().trim().min(2, 'يرجى إدخال المنطقة / الحي').max(80),
  address: z.string().trim().min(6, 'يرجى إدخال عنوان التوصيل بالتفصيل').max(400),
  notes: z.string().trim().max(400).default(''),
  paymentMethod: z.enum(['COD', 'BANK']),
  couponCode: z.string().trim().max(32).default(''),
});

export type CheckoutState = { error?: string };

export async function placeOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  if (!checkRateLimit(`checkout:${ip}`, 6, 600)) {
    return { error: 'تم إرسال طلبات كثيرة، يرجى المحاولة بعد بضع دقائق.' };
  }

  const parsed = checkoutSchema.safeParse({
    fullName: formData.get('fullName'),
    phone: formData.get('phone'),
    email: formData.get('email') ?? '',
    city: formData.get('city'),
    area: formData.get('area'),
    address: formData.get('address'),
    notes: formData.get('notes') ?? '',
    paymentMethod: formData.get('paymentMethod'),
    couponCode: formData.get('couponCode') ?? '',
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const input = parsed.data;
  const settings = getSettings();
  if (input.paymentMethod === 'COD' && !settings.payment_cod) return { error: 'الدفع عند الاستلام غير مفعّل حالياً.' };
  if (input.paymentMethod === 'BANK' && !settings.payment_bank) return { error: 'التحويل البنكي غير مفعّل حالياً.' };

  const cartKey = await resolveCartKey();
  const user = await getCurrentUser();
  let orderNumber = '';

  try {
    orderNumber = withTransaction((db) => {
      const lines = db.prepare(
        `SELECT c.book_id AS bookId, c.quantity, b.title, b.author, b.cover_style, b.cover_image,
                b.price_fils, b.stock, b.published, b.archived
         FROM cart_items c JOIN books b ON b.id = c.book_id WHERE c.cart_key = ? ORDER BY c.id`,
      ).all(cartKey) as CartLine[];

      if (!lines.length) throw new Error('سلة التسوق فارغة.');
      for (const l of lines) {
        if (!l.published || l.archived) throw new Error(`الكتاب «${l.title}» لم يعد متاحاً.`);
        if (l.stock < l.quantity) throw new Error(`الكمية المطلوبة من «${l.title}» غير متوفرة حالياً (المتاح: ${l.stock}).`);
      }

      const totals = calculateTotals(lines, input.couponCode);
      if (totals.error) throw new Error(totals.error);

      const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
      const number = generateOrderNumber();

      const orderRes = db.prepare(`INSERT INTO orders
        (order_number, user_id, customer_name, customer_phone, customer_email, city, area, address,
         delivery_notes, payment_method, payment_status, status, subtotal_fils, discount_fils,
         coupon_code, shipping_fils, total_fils, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'UNPAID', 'PENDING', ?, ?, ?, ?, ?, ?, ?)`).run(
        number, user?.id ?? null, input.fullName, input.phone, input.email,
        input.city, input.area, input.address, input.notes, input.paymentMethod,
        totals.subtotal, totals.discount, totals.coupon?.code ?? '', totals.shipping, totals.total,
        now, now,
      );
      const orderId = Number(orderRes.lastInsertRowid);

      const decStmt = db.prepare('UPDATE books SET stock = stock - ?, popularity = popularity + ?, updated_at = ? WHERE id = ? AND stock >= ?');
      const movementStmt = db.prepare('INSERT INTO inventory_movements (book_id, delta, reason, reference, actor, created_at) VALUES (?, ?, ?, ?, ?, ?)');
      const itemStmt = db.prepare(`INSERT INTO order_items
        (order_id, book_id, title_snapshot, author_snapshot, cover_snapshot, unit_price_fils, quantity, line_total_fils)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);

      for (const line of lines) {
        const res = decStmt.run(line.quantity, line.quantity, now, line.bookId, line.quantity);
        if (res.changes !== 1) throw new Error(`تعذّر حجز الكمية المطلوبة من «${line.title}»، يرجى المحاولة مجدداً.`);
        movementStmt.run(line.bookId, -line.quantity, 'ORDER', number, user?.name ?? 'طلب عميل', now);
        itemStmt.run(
          orderId, line.bookId, line.title, line.author, line.cover_image || line.cover_style,
          line.price_fils, line.quantity, line.price_fils * line.quantity,
        );
      }

      if (totals.coupon) {
        db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?').run(totals.coupon.id);
      }

      db.prepare('DELETE FROM cart_items WHERE cart_key = ?').run(cartKey);
      return number;
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'تعذّر إتمام الطلب، يرجى المحاولة مجدداً.' };
  }

  const jar = await cookies();
  jar.delete(COUPON_COOKIE);
  jar.set(`bs_order_${orderNumber}`, '1', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 86400 * 30 });
  revalidatePath('/', 'layout');
  revalidatePath('/admin');
  redirect(`/orders/${orderNumber}?new=1`);
}

export async function verifyOrderTracking(orderNumber: string, phone: string): Promise<{ ok: boolean; error?: string }> {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  if (!checkRateLimit(`track:${ip}`, 15, 600)) return { ok: false, error: 'محاولات كثيرة، حاول بعد بضع دقائق.' };
  const cleanPhone = phone.replace(/\s/g, '');
  const row = execute('SELECT 1 FROM orders WHERE order_number = ? AND REPLACE(customer_phone, \' \', \'\') = ?', orderNumber, cleanPhone);
  if (row.changes === 0) return { ok: false, error: 'رقم الطلب أو رقم الهاتف غير مطابق.' };
  (await cookies()).set(`bs_order_${orderNumber}`, '1', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 86400 * 30 });
  return { ok: true };
}
