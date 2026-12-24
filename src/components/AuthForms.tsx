'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { LogIn, UserPlus } from 'lucide-react';
import { loginAction, registerAction } from '@/actions/auth';

export function LoginForm({ next = '' }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} className="card-surface mx-auto max-w-md space-y-4 p-6 sm:p-8">
      <h1 className="font-serif text-3xl font-bold text-ink">تسجيل الدخول</h1>
      <p className="text-sm text-ink-muted">أهلاً بعودتك إلى مكتبة الأفق.</p>
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label htmlFor="login-email" className="field-label">البريد الإلكتروني</label>
        <input id="login-email" name="email" type="email" required dir="ltr" className="field-input text-left" placeholder="name@example.com" />
      </div>
      <div>
        <label htmlFor="login-pass" className="field-label">كلمة المرور</label>
        <input id="login-pass" name="password" type="password" required className="field-input" placeholder="••••••••" />
      </div>
      {state.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        <LogIn className="h-4 w-4" /> {pending ? 'جارٍ الدخول...' : 'دخول'}
      </button>
      <p className="text-center text-xs text-ink-muted">
        ليس لديك حساب؟ <Link href="/register" className="font-bold text-amber-dark hover:underline">أنشئ حساباً جديداً</Link>
      </p>
      <div className="rounded-xl bg-paper-warm p-3 text-[11px] leading-relaxed text-ink-muted">
        <p className="font-bold text-ink">حسابات تجريبية للاستعراض:</p>
        <p dir="ltr">admin@alofoq-books.jo / Admin@1234</p>
        <p dir="ltr">staff@alofoq-books.jo / Staff@1234</p>
        <p dir="ltr">customer@alofoq-books.jo / Customer@1234</p>
      </div>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, {});
  return (
    <form action={action} className="card-surface mx-auto max-w-md space-y-4 p-6 sm:p-8">
      <h1 className="font-serif text-3xl font-bold text-ink">حساب جديد</h1>
      <p className="text-sm text-ink-muted">أنشئ حساباً لمتابعة طلباتك وحفظ عناوين التوصيل.</p>
      <div>
        <label htmlFor="reg-name" className="field-label">الاسم الكامل</label>
        <input id="reg-name" name="name" required className="field-input" placeholder="الاسم الكامل" />
      </div>
      <div>
        <label htmlFor="reg-email" className="field-label">البريد الإلكتروني</label>
        <input id="reg-email" name="email" type="email" required dir="ltr" className="field-input text-left" placeholder="name@example.com" />
      </div>
      <div>
        <label htmlFor="reg-phone" className="field-label">رقم الهاتف</label>
        <input id="reg-phone" name="phone" required dir="ltr" className="field-input text-left" placeholder="0791234567" />
      </div>
      <div>
        <label htmlFor="reg-pass" className="field-label">كلمة المرور</label>
        <input id="reg-pass" name="password" type="password" required minLength={8} className="field-input" placeholder="٨ أحرف على الأقل" />
      </div>
      {state.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        <UserPlus className="h-4 w-4" /> {pending ? 'جارٍ إنشاء الحساب...' : 'إنشاء الحساب'}
      </button>
      <p className="text-center text-xs text-ink-muted">
        لديك حساب بالفعل؟ <Link href="/login" className="font-bold text-amber-dark hover:underline">تسجيل الدخول</Link>
      </p>
    </form>
  );
}
