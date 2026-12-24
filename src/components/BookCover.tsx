import { COVER_THEMES } from '@/lib/format';

type Props = {
  title: string;
  author: string;
  styleKey?: string;
  image?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

const patternSvg: Record<string, string> = {
  arch: `<svg viewBox="0 0 200 300" preserveAspectRatio="none" class="absolute inset-0 h-full w-full opacity-25" aria-hidden="true">
    <path d="M18 282 V120 A82 82 0 0 1 182 120 V282" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <path d="M32 282 V124 A68 68 0 0 1 168 124 V282" fill="none" stroke="currentColor" stroke-width="0.8"/>
    <circle cx="100" cy="96" r="28" fill="none" stroke="currentColor" stroke-width="0.8"/>
  </svg>`,
  circles: `<svg viewBox="0 0 200 300" preserveAspectRatio="none" class="absolute inset-0 h-full w-full opacity-25" aria-hidden="true">
    <circle cx="160" cy="40" r="76" fill="none" stroke="currentColor" stroke-width="1"/>
    <circle cx="160" cy="40" r="54" fill="none" stroke="currentColor" stroke-width="0.8"/>
    <circle cx="34" cy="264" r="62" fill="none" stroke="currentColor" stroke-width="1"/>
  </svg>`,
  lines: `<svg viewBox="0 0 200 300" preserveAspectRatio="none" class="absolute inset-0 h-full w-full opacity-20" aria-hidden="true">
    <path d="M0 60 H200 M0 76 H200 M0 240 H200 M0 256 H200" stroke="currentColor" stroke-width="0.8"/>
    <path d="M100 20 L180 150 L100 280 L20 150 Z" fill="none" stroke="currentColor" stroke-width="0.8"/>
  </svg>`,
};

export function BookCover({ title, author, styleKey = 'emerald', image, size = 'md', className = '' }: Props) {
  const theme = COVER_THEMES[styleKey] ?? COVER_THEMES.emerald;
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-3xl' : 'text-xl';
  const authorSize = size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-sm' : 'text-xs';

  if (image) {
    return (
      <div className={`relative aspect-[2/3] overflow-hidden rounded-lg bg-paper-warm shadow-book ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={title} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-lg shadow-book ${className}`}
      style={{ backgroundColor: theme.bg, color: theme.ink }}
      role="img"
      aria-label={`غلاف كتاب ${title} للمؤلف ${author}`}
    >
      {/* Spine shading */}
      <div
        className="absolute inset-y-0 right-0 w-[9%]"
        style={{ background: 'linear-gradient(to left, rgba(0,0,0,0.28), rgba(255,255,255,0.06) 60%, transparent)' }}
      />
      <div className="absolute inset-y-0 left-0 w-[3%] bg-white/10" />
      <div style={{ color: theme.accent }} dangerouslySetInnerHTML={{ __html: patternSvg[theme.pattern] ?? patternSvg.arch }} />

      <div className="relative flex h-full flex-col justify-between p-[9%] pr-[14%]">
        <div className="flex items-center justify-between">
          <span className="h-[2px] w-8" style={{ backgroundColor: theme.accent }} />
          <span className="font-serif text-[10px] tracking-widest opacity-80" style={{ color: theme.accent }}>
            مكتبة الأفق
          </span>
        </div>

        <div className="text-center">
          <h3 className={`font-serif font-bold leading-snug ${titleSize}`}>{title}</h3>
          <div className="mx-auto my-3 h-px w-10" style={{ backgroundColor: theme.accent }} />
          <p className={`font-medium opacity-85 ${authorSize}`}>{author}</p>
        </div>

        <div className="flex items-center justify-center gap-1 opacity-70" style={{ color: theme.accent }}>
          <span className="text-[9px]">✦</span>
          <span className="h-px w-6 bg-current" />
          <span className="text-[9px]">✦</span>
        </div>
      </div>
    </div>
  );
}
