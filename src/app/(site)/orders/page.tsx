import type { Metadata } from 'next';
import { Search } from 'lucide-react';
import { OrderLookupForm } from '@/components/OrderLookupForm';

export const metadata: Metadata = { title: 'تتبّع طلبك', robots: { index: false, follow: false } };

export default function OrdersPage() {
  return (
    <div className="container-site max-w-xl py-16">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-soft text-amber-dark">
          <Search className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-serif text-4xl font-bold text-ink">تتبّع طلبك</h1>
        <p className="mt-2 text-sm text-ink-muted">أدخل رقم الطلب للاطّلاع على حالته وخطوات التوصيل.</p>
      </div>
      <OrderLookupForm />
    </div>
  );
}
