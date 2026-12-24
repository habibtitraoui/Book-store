'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { execute, queryOne } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'يرجى إدخال الاسم الكامل').max(100),
  email: z.string().trim().email('البريد الإلكتروني غير صحيح').or(z.literal('')),
  phone: z.string().trim().max(25).default(''),
  subject: z.string().trim().min(2, 'يرجى إدخال موضوع الرسالة').max(150),
  message: z.string().trim().min(10, 'الرسالة قصيرة جداً').max(3000),
});

export async function contactAction(
  _prev: { error?: string; success?: string },
  formData: FormData,
): Promise<{ error?: string; success?: string }> {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  if (!checkRateLimit(`contact:${ip}`, 5, 600)) return { error: 'تم إرسال رسائل كثيرة، يرجى المحاولة لاحقاً.' };
  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email') ?? '',
    phone: formData.get('phone') ?? '',
    subject: formData.get('subject'),
    message: formData.get('message'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, phone, subject, message } = parsed.data;
  execute(
    'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
    name, email, phone, subject, message,
  );
  return { success: 'شكراً لتواصلك معنا، سيردّ فريق المكتبة عليك في أقرب وقت.' };
}

export async function subscribeNewsletterAction(email: string) {
  const clean = email.trim().toLowerCase();
  const parsed = z.string().email().safeParse(clean);
  if (!parsed.success) return { ok: false, message: 'يرجى إدخال بريد إلكتروني صحيح.' };
  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  if (!checkRateLimit(`newsletter:${ip}`, 10, 600)) return { ok: false, message: 'محاولات كثيرة، حاول لاحقاً.' };
  if (queryOne('SELECT id FROM newsletter_subscribers WHERE email = ?', clean)) {
    return { ok: true, message: 'أنت مشترك في نشرتنا بالفعل.' };
  }
  execute('INSERT INTO newsletter_subscribers (email) VALUES (?)', clean);
  return { ok: true, message: 'تم اشتراكك بنجاح، أهلاً بك في عالم القراءة!' };
}
