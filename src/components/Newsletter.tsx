'use client';

import { useState, useTransition } from 'react';
import { Mail } from 'lucide-react';
import { subscribeNewsletterAction } from '@/actions/contact';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [ok, setOk] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await subscribeNewsletterAction(email);
      setOk(res.ok);
      setMessage(res.message);
      if (res.ok) setEmail('');
    });
  }

  return (
    <div className="rounded-3xl border border-ink/10 bg-paper-warm paper-grain px-6 py-10 sm:px-12 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-saffron">
          <Mail className="h-6 w-6" />
        </span>
        <h2 className="font-serif text-3xl font-bold text-ink">نشرة قرّاء المكتبة</h2>
        <p className="mt-2 text-sm text-ink-muted">
          اشترك لتصلك أحدث الإصدارات، وتوصيات القراءة، والعروض الخاصة مباشرةً إلى بريدك.
        </p>
        <form onSubmit={submit} className="mx-auto mt-6 flex max-w-lg flex-col gap-3 sm:flex-row">
          <input
            type="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com" aria-label="البريد الإلكتروني"
            className="field-input flex-1 text-left"
          />
          <button type="submit" disabled={pending} className="btn-accent shrink-0">
            {pending ? 'جارٍ الاشتراك...' : 'اشترك الآن'}
          </button>
        </form>
        {message && <p className={`mt-3 text-sm ${ok ? 'text-emerald-800' : 'text-red-700'}`}>{message}</p>}
      </div>
    </div>
  );
}
