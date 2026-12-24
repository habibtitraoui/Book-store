'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { addToCart, calculateTotals, findCoupon, getCartCount, getCartLines, removeCartItem, setCartQuantity } from '@/lib/cart';
import { COUPON_COOKIE } from '@/lib/constants';

export type ActionResult = { ok: boolean; message?: string; count?: number };

export async function addToCartAction(bookId: number, quantity = 1): Promise<ActionResult> {
  try {
    const res = await addToCart(bookId, quantity);
    revalidatePath('/cart');
    revalidatePath('/');
    return { ok: true, message: 'أُضيف الكتاب إلى السلة', count: res.cartCount };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'تعذّر إضافة الكتاب' };
  }
}

export async function setCartQuantityAction(bookId: number, quantity: number): Promise<ActionResult> {
  try {
    const res = await setCartQuantity(bookId, quantity);
    revalidatePath('/cart');
    return { ok: true, count: res.cartCount };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'تعذّر تحديث الكمية' };
  }
}

export async function removeCartItemAction(bookId: number): Promise<ActionResult> {
  try {
    const res = await removeCartItem(bookId);
    revalidatePath('/cart');
    return { ok: true, message: 'أُزيل الكتاب من السلة', count: res.cartCount };
  } catch {
    return { ok: false, message: 'تعذّر حذف العنصر' };
  }
}

export async function applyCouponAction(code: string): Promise<{ ok: boolean; message: string; code: string }> {
  const jar = await cookies();
  const clean = code.trim().toUpperCase();
  if (!clean) {
    jar.delete(COUPON_COOKIE);
    revalidatePath('/cart');
    revalidatePath('/checkout');
    return { ok: true, message: 'أُزيل رمز الخصم.', code: '' };
  }
  const coupon = await findCoupon(clean);
  if (!coupon) return { ok: false, message: 'رمز الخصم غير صالح أو منتهي الصلاحية.', code: '' };
  const lines = await getCartLines();
  const totals = await calculateTotals(lines, clean);
  if (totals.error) return { ok: false, message: totals.error, code: '' };
  jar.set(COUPON_COOKIE, clean, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 86400 * 7 });
  revalidatePath('/cart');
  revalidatePath('/checkout');
  return { ok: true, message: `تم تطبيق الخصم (${clean}) بنجاح.`, code: clean };
}

export async function getCartState() {
  const jar = await cookies();
  const couponCode = jar.get(COUPON_COOKIE)?.value ?? '';
  const lines = await getCartLines();
  const [totals, count] = await Promise.all([calculateTotals(lines, couponCode), getCartCount()]);
  return { lines, totals, couponCode, count };
}
