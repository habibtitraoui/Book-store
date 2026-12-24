'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toggleCustomerActiveAction } from '@/actions/admin';

export function CustomerToggle({ id, active }: { id: number; active: number }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <button type="button" disabled={pending}
      onClick={() => {
        if (!confirm(active ? 'هل تريد تعطيل حساب هذا العميل؟' : 'هل تريد إعادة تفعيل هذا الحساب؟')) return;
        startTransition(async () => { await toggleCustomerActiveAction(id); router.refresh(); });
      }}
      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
        active ? 'border-red-200 text-red-700 hover:bg-red-50' : 'border-emerald-200 text-emerald-800 hover:bg-emerald-50'
      }`}
    >
      {active ? 'تعطيل' : 'تفعيل'}
    </button>
  );
}
