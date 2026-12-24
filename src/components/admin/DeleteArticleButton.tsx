'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { deleteArticleAction } from '@/actions/admin';

export function DeleteArticleButton({ id, title }: { id: number; title: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <button type="button" disabled={pending}
      onClick={() => {
        if (!confirm(`هل تريد حذف المقال «${title}» نهائياً؟`)) return;
        startTransition(async () => { await deleteArticleAction(id); router.refresh(); });
      }}
      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      <Trash2 className="inline h-3.5 w-3.5" /> حذف
    </button>
  );
}
