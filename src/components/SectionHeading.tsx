import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function SectionHeading({
  eyebrow, title, subtitle, href, linkLabel = 'عرض الكل',
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-ink-muted">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-dark transition hover:text-ink">
          {linkLabel} <ArrowLeft className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
