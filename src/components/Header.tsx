'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  BookOpen, LayoutDashboard, LogIn, Menu, Search, ShoppingCart, User, X,
} from 'lucide-react';
import type { SiteSettings } from '@/lib/settings';

type Props = {
  settings: SiteSettings;
  cartCount: number;
  user: { name: string; role: string } | null;
};

const NAV = [
  { href: '/', label: 'الرئيسية' },
  { href: '/books', label: 'الكتب' },
  { href: '/articles', label: 'المقالات' },
  { href: '/about', label: 'عن المكتبة' },
  { href: '/contact', label: 'تواصل معنا' },
];

export function Logo({ name, tagline, light = false }: { name: string; tagline?: string; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl border ${light ? 'border-white/25 bg-white/10' : 'border-ink/10 bg-ink'}`}>
        <svg viewBox="0 0 40 40" className="h-7 w-7" fill="none" aria-hidden="true">
          <path d="M6 10.5C11 8.5 16 9 20 12c4-3 9-3.5 14-1.5v19c-5-2-10-1.5-14 1.5-4-3-9-3.5-14-1.5v-19Z" stroke="#D9A441" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M20 12v19" stroke="#D9A441" strokeWidth="1.5" />
          <path d="M20 5.5 22 8l2.8-.4-1.4 2.5 1.4 2.5-2.8-.4-2 2.5-2-2.5-2.8.4 1.4-2.5-1.4-2.5L18 8l2-2.5Z" fill="#D9A441" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span className={`font-serif text-xl font-bold ${light ? 'text-paper' : 'text-ink'}`}>{name}</span>
        {tagline && <span className={`text-[10px] font-medium ${light ? 'text-paper/70' : 'text-ink-muted'}`}>{tagline}</span>}
      </span>
    </span>
  );
}

export function Header({ settings, cartCount, user }: Props) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const isAdminArea = pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/95 backdrop-blur-md">
      {settings.announcement && (
        <div className="bg-ink px-4 py-1.5 text-center text-[11px] font-medium text-paper/90 sm:text-xs">
          {settings.announcement}
        </div>
      )}
      <div className="container-site flex h-[74px] items-center justify-between gap-4">
        <Link href="/" aria-label={settings.store_name}>
          <Logo name={settings.store_name} tagline={settings.store_tagline} />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
          {NAV.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active ? 'bg-paper-warm text-amber-dark' : 'text-ink-soft hover:bg-paper-warm hover:text-ink'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <form action="/books" className="hidden items-center md:flex" role="search">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search" name="q" placeholder="ابحث عن كتاب أو مؤلف..."
                className="w-44 rounded-xl border border-line bg-white py-2 pr-9 pl-3 text-xs text-ink transition focus:w-56 focus:border-amber focus:outline-none xl:w-56"
              />
            </div>
          </form>

          <button
            type="button" onClick={() => setSearchOpen((v) => !v)}
            className="rounded-xl p-2.5 text-ink transition hover:bg-paper-warm md:hidden"
            aria-label="بحث"
          >
            <Search className="h-5 w-5" />
          </button>

          {(user?.role === 'ADMIN' || user?.role === 'STAFF') && !isAdminArea && (
            <Link href="/admin" className="hidden rounded-xl p-2.5 text-ink transition hover:bg-paper-warm sm:inline-flex" title="لوحة الإدارة">
              <LayoutDashboard className="h-5 w-5" />
            </Link>
          )}

          <Link
            href={user ? '/account' : '/login'}
            className="hidden rounded-xl p-2.5 text-ink transition hover:bg-paper-warm sm:inline-flex"
            title={user ? `حساب ${user.name}` : 'تسجيل الدخول'}
          >
            {user ? <User className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
          </Link>

          <Link
            href="/cart"
            className="relative inline-flex items-center gap-1.5 rounded-xl bg-ink px-3 py-2.5 text-sm font-semibold text-paper transition hover:bg-ink-soft"
            aria-label={`سلة التسوق، ${cartCount} عناصر`}
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden text-xs sm:inline">السلة</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-amber px-1 text-[10px] font-bold text-white">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>

          <button
            type="button" onClick={() => setMenuOpen((v) => !v)}
            className="rounded-xl p-2.5 text-ink transition hover:bg-paper-warm lg:hidden"
            aria-label="القائمة"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form action="/books" className="border-t border-line bg-paper-card px-4 py-3 md:hidden" role="search">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input type="search" name="q" autoFocus placeholder="ابحث عن كتاب أو مؤلف..."
              className="field-input pr-9" />
          </div>
        </form>
      )}

      {menuOpen && (
        <nav className="border-t border-line bg-paper-card px-4 py-4 lg:hidden" aria-label="القائمة المنقولة">
          <div className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href} href={item.href} onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-paper-warm"
              >
                <BookOpen className="h-4 w-4 text-amber" /> {item.label}
              </Link>
            ))}
            <Link href={user ? '/account' : '/login'} onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-paper-warm">
              <User className="h-4 w-4 text-amber" /> {user ? `حسابي (${user.name})` : 'تسجيل الدخول / حساب جديد'}
            </Link>
            {(user?.role === 'ADMIN' || user?.role === 'STAFF') && (
              <Link href="/admin" onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-amber-dark hover:bg-paper-warm">
                <LayoutDashboard className="h-4 w-4" /> لوحة الإدارة
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
