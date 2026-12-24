'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getCurrentUser, resolveCartKey } from '@/lib/auth';
import { calculateTotals } from '@/lib/cart';
import { COUPON_COOKIE } from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { generateOrderNumber } from '@/lib/order';
import { checkRateLimit } from '@/lib/rate-limit';
import { getSettings } from '@/lib/settings';
import type { CartLine } from '@/lib/types';

const checkoutSchema = z.object({
  fullName: z.string().trim().min(3, 'يرجى إدخال الاسم الكامل').max(100),
  phone: z.string().trim().regex(/^(\+?962|0)?7\d{8}$/, 'يرجى إدخال رقم هاتف أردني صحيح (مثل 0791234567)'),
  email: z.string().trim().email('البريد الإلكتروني غير صحيح').or(z.literal('')),
  city: z.string().trim().min(2, 'يرجى إدخال الدولة والمدينة').max(60),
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
  if (!(await checkRateLimit(`checkout:${ip}`, 6, 600))) {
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
  const settings = await getSettings();
  if (input.paymentMethod === 'COD' && !settings.payment_cod) return { error: 'الدفع عند الاستلام غير مفعّل حالياً.' };
  if (input.paymentMethod === 'BANK' && !settings.payment_bank) return { error: 'التحويل البنكي غير مفعّل حالياً.' };

  const cartKey = await resolveCartKey();
  const user = await getCurrentUser();
  let orderNumber = '';

  try {
    orderNumber = await prisma.$transaction(async (tx) => {
      const items = await tx.cartItem.findMany({
        where: { cartKey },
        include: { book: true },
        orderBy: { id: 'asc' },
      });
      const lines: CartLine[] = items.map((item) => ({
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

      if (!lines.length) throw new Error('سلة التسوق فارغة.');
      for (const l of lines) {
        if (!l.published || l.archived) throw new Error(`الكتاب «${l.title}» لم يعد متاحاً.`);
        if (l.stock < l.quantity) throw new Error(`الكمية المطلوبة من «${l.title}» غير متوفرة حالياً (المتاح: ${l.stock}).`);
      }

      const totals = await calculateTotals(lines, input.couponCode);
      if (totals.error) throw new Error(totals.error);

      const number = generateOrderNumber();
      const order = await tx.order.create({
        data: {
          orderNumber: number,
          userId: user?.id ?? null,
          customerName: input.fullName,
          customerPhone: input.phone,
          customerEmail: input.email,
          city: input.city,
          area: input.area,
          address: input.address,
          deliveryNotes: input.notes,
          paymentMethod: input.paymentMethod,
          paymentStatus: 'UNPAID',
          status: 'PENDING',
          subtotal: totals.subtotal,
          discount: totals.discount,
          couponCode: totals.coupon?.code ?? '',
          shipping: totals.shipping,
          total: totals.total,
        },
      });

      for (const line of lines) {
        const res = await tx.book.updateMany({
          where: { id: line.bookId, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity }, popularity: { increment: line.quantity } },
        });
        if (res.count !== 1) throw new Error(`تعذّر حجز الكمية المطلوبة من «${line.title}»، يرجى المحاولة مجدداً.`);
        await tx.inventoryMovement.create({
          data: {
            bookId: line.bookId,
            delta: -line.quantity,
            reason: 'ORDER',
            reference: number,
            actor: user?.name ?? 'طلب عميل',
          },
        });
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            bookId: line.bookId,
            titleSnapshot: line.title,
            authorSnapshot: line.author,
            coverSnapshot: line.cover_image || line.cover_style,
            unitPrice: line.price_fils,
            quantity: line.quantity,
            lineTotal: line.price_fils * line.quantity,
          },
        });
      }

      if (totals.coupon) {
        await tx.coupon.update({
          where: { id: totals.coupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      await tx.cartItem.deleteMany({ where: { cartKey } });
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
  if (!(await checkRateLimit(`track:${ip}`, 15, 600))) return { ok: false, error: 'محاولات كثيرة، حاول بعد بضع دقائق.' };
  const cleanPhone = phone.replace(/\s/g, '');
  const row = await prisma.order.findFirst({
    where: { orderNumber, customerPhone: cleanPhone },
    select: { id: true },
  });
  if (!row) return { ok: false, error: 'رقم الطلب أو رقم الهاتف غير مطابق.' };
  (await cookies()).set(`bs_order_${orderNumber}`, '1', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 86400 * 30 });
  return { ok: true };
}
