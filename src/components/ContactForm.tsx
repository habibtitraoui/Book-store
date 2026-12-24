'use client';

import { useActionState } from 'react';
import { Send } from 'lucide-react';
import { contactAction } from '@/actions/contact';

export function ContactForm() {
  const [state, action, pending] = useActionState(contactAction, {});
  return (
    <form action={action} className="card-surface space-y-4 p-6 sm:p-8">
      <h2 className="font-serif text-2xl font-bold text-ink">أرسل لنا رسالة</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="field-label">الاسم الكامل *</label>
          <input id="c-name" name="name" required className="field-input" placeholder="اسمك" />
        </div>
        <div>
          <label htmlFor="c-phone" className="field-label">رقم الهاتف</label>
          <input id="c-phone" name="phone" dir="ltr" className="field-input text-left" placeholder="0791234567" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-email" className="field-label">البريد الإلكتروني</label>
          <input id="c-email" name="email" type="email" dir="ltr" className="field-input text-left" placeholder="name@example.com" />
        </div>
        <div>
          <label htmlFor="c-subject" className="field-label">الموضوع *</label>
          <input id="c-subject" name="subject" required className="field-input" placeholder="استفسار عن كتاب، طلب خاص..." />
        </div>
      </div>
      <div>
        <label htmlFor="c-message" className="field-label">نص الرسالة *</label>
        <textarea id="c-message" name="message" required rows={5} className="field-input" placeholder="اكتب رسالتك هنا..." />
      </div>
      {state.error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{state.error}</p>}
      {state.success && <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">{state.success}</p>}
      <button type="submit" disabled={pending} className="btn-primary">
        <Send className="h-4 w-4" /> {pending ? 'جارٍ الإرسال...' : 'إرسال الرسالة'}
      </button>
    </form>
  );
}
