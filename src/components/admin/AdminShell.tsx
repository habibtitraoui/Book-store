'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  BarChart3, BookOpen, Boxes, FileText, LayoutDashboard, Menu, Package, Settings,
  ShoppingBag, Tags, Users, X, ExternalLink,
} from 'lucide-react';
import { logoutAction } from '@/actions/auth';

const NAV = [
  { href: '/admin', label: 'نظرة عامة', icon: BarChart3, adminOnly: false },
  { href: '/admin/orders', label: 'الطلبات', icon: ShoppingBag, adminOnly: false },
  { href: '/admin/customers', label: 'العملاء', icon: Users, adminOnly: false },
  { href: '/admin/books', label: 'الكتب', icon: BookOpen, adminOnly: true },
  { href: '/admin/categories', label: 'التصنيفات', icon: Tags, adminOnly: true },
  { href: '/admin/inventory', label: 'المخزون', icon: Boxes, adminOnly: true },
  { href: '/admin/articles', label: 'المحتوى والمقالات', icon: FileText, adminOnly: true },
  { href: '/admin/settings', label: 'إعدادات المكتبة', icon: Settings, adminOnly: true },
];

export function AdminShell({
  user, storeName, children,
}: {
  user: { name: string; role: string };
  storeName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isAdmin = user.role === 'ADMIN';
  const items = NAV.filter((n) => !n.adminOnly || isAdmin);

  return (
    <div className="flex min-h-screen bg-paper">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 right-0 z-50 flex w-72 flex-col border-l border-line bg-ink text-paper transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron/15 text-saffron">
              <LayoutDashboard className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-serif text-lg font-bold text-white">{storeName}</span>
              <span className="block text-[10px] text-paper/55">لوحة الإدارة</span>
            </span>
          </Link>
          <button type="button" onClick={() => setOpen(false)} className="p-1 text-paper/70 lg:hidden" aria-label="إغلاق القائمة">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {items.map((item) => {
            const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href} href={item.href} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  active ? 'bg-saffron/15 text-saffron' : 'text-paper/70 hover:bg-white/5 hover:text-white'
                }`}
              >
                <item.icon className="h-[18px] w-[18px]" /> {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 text-xs">
          <div className="mb-3 flex items-center justify-between text-paper/60">
            <span className="truncate">{user.name}</span>
            <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px]">{isAdmin ? 'مدير' : 'موظف طلبات'}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <Link href="/" target="_blank" className="inline-flex items-center gap-1 text-paper/70 hover:text-saffron">
              <ExternalLink className="h-3.5 w-3.5" /> الموقع
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="font-semibold text-red-300 hover:text-red-200">تسجيل الخروج</button>
            </form>
          </div>
        </div>
      </aside>

      {open && <button type="button" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/40 lg:hidden" aria-label="إغلاق" />}

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-line bg-paper-card px-5 py-3.5 lg:hidden">
          <span className="font-serif text-lg font-bold text-ink">{storeName} · الإدارة</span>
          <button type="button" onClick={() => setOpen(true)} className="p-2 text-ink" aria-label="القائمة">
            <Menu className="h-5 w-5" />
          </button>
        </header>
        <div className="mx-auto max-w-7xl p-5 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
