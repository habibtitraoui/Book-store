/**
 * Shared formatting and Arabic text helpers.
 * Monetary amounts are stored as integer fils (1 JOD = 1000 fils) to avoid
 * floating-point rounding errors.
 */

export const FILS_PER_JOD = 1000;

const jodFormatter = new Intl.NumberFormat('ar-JO', {
  style: 'currency',
  currency: 'JOD',
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

const numberFormatter = new Intl.NumberFormat('ar-JO');

export function formatJOD(fils: number): string {
  return jodFormatter.format(fils / FILS_PER_JOD);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function toFils(jod: number | string): number {
  const n = typeof jod === 'string' ? Number(jod.replace(',', '.')) : jod;
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * FILS_PER_JOD);
}

/** Normalize Arabic text for search: unify alef/ya/ta marbuta, strip diacritics & tatweel. */
export function normalizeArabic(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // harakat
    .replace(/\u0640/g, '') // tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\u0621-\u064Aa-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugify(input: string): string {
  const base = normalizeArabic(input)
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || `item-${Date.now()}`;
}

export function formatDate(iso: string | null | undefined, withTime = false): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('ar-JO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(d);
}

export const ORDER_STATUS = {
  PENDING: 'قيد الانتظار',
  CONFIRMED: 'مؤكّد',
  PROCESSING: 'قيد التجهيز',
  SHIPPED: 'تم الشحن',
  DELIVERED: 'تم التسليم',
  CANCELLED: 'ملغي',
} as const;

export type OrderStatus = keyof typeof ORDER_STATUS;

export const PAYMENT_STATUS = {
  UNPAID: 'غير مدفوع',
  PAID: 'مدفوع',
  REFUNDED: 'مسترجع',
} as const;

export const ARTICLE_STATUS = {
  DRAFT: 'مسودة',
  PUBLISHED: 'منشور',
  SCHEDULED: 'مجدول',
} as const;

export const JORDAN_CITIES = [
  'عمّان', 'الزرقاء', 'إربد', 'السلط', 'مدينة الحسين للشباب',
  'عجلون', 'جرش', 'المفرق', 'الكرك', 'الطفيلة', 'معان',
  'العقبة', 'مادبا', 'البتراء', 'سحاب', 'الرصيفة', 'طبربور',
] as const;

export const COVER_LABELS: Record<string, string> = {
  emerald: 'زمردي',
  terracotta: 'طيني',
  navy: 'كحلي',
  sand: 'رملي',
  plum: 'برقوقي',
  olive: 'زيتوني',
  ink: 'حبر داكن',
  rose: 'وردي ترابي',
};

export const COVER_THEMES: Record<string, { bg: string; accent: string; ink: string; pattern: string }> = {
  emerald: { bg: '#173C33', accent: '#D9A441', ink: '#F7F0E3', pattern: 'arch' },
  terracotta: { bg: '#9D5133', accent: '#F2D8B8', ink: '#FFF8EE', pattern: 'circles' },
  navy: { bg: '#1E334D', accent: '#E0B872', ink: '#F5F1E8', pattern: 'lines' },
  sand: { bg: '#D9C5A3', accent: '#27443A', ink: '#1E312B', pattern: 'arch' },
  plum: { bg: '#4B2B42', accent: '#E8C58D', ink: '#FBF2E7', pattern: 'circles' },
  olive: { bg: '#4A5636', accent: '#E9D6A9', ink: '#FAF6EB', pattern: 'lines' },
  ink: { bg: '#202A2A', accent: '#C98A55', ink: '#F4EDE0', pattern: 'arch' },
  rose: { bg: '#8B4E56', accent: '#F4DFC9', ink: '#FFF8F3', pattern: 'circles' },
};
