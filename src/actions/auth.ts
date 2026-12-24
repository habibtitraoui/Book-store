'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { authenticate, createSession, destroySession, getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/crypto';
import { checkRateLimit } from '@/lib/rate-limit';

export type AuthState = { error?: string; success?: string };

function clientIp() {
  return headers().then((h) => (h.get('x-forwarded-for') ?? h.get('x-real-ip') ?? 'local').split(',')[0].trim());
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const ip = await clientIp();
  if (!(await checkRateLimit(`login:${ip}`, 12, 300))) return { error: 'محاولات كثيرة، يرجى المحاولة بعد بضع دقائق.' };
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const next = String(formData.get('next') ?? '');
  if (!email || !password) return { error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' };

  const user = await authenticate(email, password);
  if (!user) return { error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' };
  if (user.active !== 1) return { error: 'هذا الحساب معطّل، يرجى التواصل مع المكتبة.' };
  await createSession(user.id);
  revalidatePath('/', 'layout');
  const dest = next.startsWith('/') && !next.startsWith('//')
    ? next
    : user.role === 'ADMIN' || user.role === 'STAFF' ? '/admin' : '/account';
  redirect(dest);
}

const registerSchema = z.object({
  name: z.string().trim().min(2, 'الاسم قصير جداً').max(80),
  email: z.string().trim().toLowerCase().email('البريد الإلكتروني غير صحيح'),
  phone: z.string().trim().min(8, 'رقم الهاتف غير صحيح').max(20),
  password: z.string().min(8, 'كلمة المرور يجب أن تكون ٨ أحرف على الأقل').max(100),
});

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const ip = await clientIp();
  if (!(await checkRateLimit(`register:${ip}`, 8, 600))) return { error: 'محاولات كثيرة، يرجى المحاولة لاحقاً.' };
  const parsed = registerSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, phone, password } = parsed.data;
  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return { error: 'هذا البريد الإلكتروني مسجّل مسبقاً.' };

  const user = await prisma.user.create({
    data: { name, email, phone, passwordHash: hashPassword(password), role: 'CUSTOMER', active: true },
  });
  await createSession(user.id);
  revalidatePath('/', 'layout');
  redirect('/account');
}

export async function logoutAction() {
  await destroySession();
  revalidatePath('/', 'layout');
  redirect('/');
}

export async function updateProfileAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'يرجى تسجيل الدخول أولاً.' };
  const name = String(formData.get('name') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();
  if (name.length < 2 || phone.length < 8) return { error: 'يرجى إدخال اسم ورقم هاتف صحيحين.' };
  const password = String(formData.get('new_password') ?? '').trim();
  if (password && password.length < 8) return { error: 'كلمة المرور الجديدة يجب أن تكون ٨ أحرف على الأقل.' };
  await prisma.user.update({
    where: { id: user.id },
    data: password ? { name, phone, passwordHash: hashPassword(password) } : { name, phone },
  });
  revalidatePath('/account');
  revalidatePath('/', 'layout');
  return { success: 'تم حفظ بياناتك بنجاح.' };
}

export async function saveAddressAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'يرجى تسجيل الدخول أولاً.' };
  const fullName = String(formData.get('full_name') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();
  const city = String(formData.get('city') ?? '').trim();
  const area = String(formData.get('area') ?? '').trim();
  const details = String(formData.get('details') ?? '').trim();
  const label = String(formData.get('label') ?? 'المنزل').trim();
  if (!fullName || phone.length < 8 || !city || !area || !details) {
    return { error: 'يرجى تعبئة جميع حقول العنوان بشكل صحيح.' };
  }
  await prisma.address.create({
    data: { userId: user.id, label, fullName, phone, city, area, details },
  });
  revalidatePath('/account');
  return { success: 'تمت إضافة العنوان.' };
}

export async function deleteAddressAction(id: number) {
  const user = await getCurrentUser();
  if (!user) return;
  await prisma.address.deleteMany({ where: { id, userId: user.id } });
  revalidatePath('/account');
}
