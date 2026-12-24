'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { archiveBookAction } from '@/actions/admin';

export function ArchiveBookButton({ id, title }: { id: number; title: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button" disabled={pending}
      onClick={() => {
        if (!confirm(`هل تريد أرشفة «${title}»؟ لن يظهر في الكتالوج لكن سيبقى في الطلبات السابقة.`)) return;
        startTransition(async () => {
          await archiveBookAction(id);
          router.refresh();
        });
      }}
      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      أرشفة
    </button>
  );
}
