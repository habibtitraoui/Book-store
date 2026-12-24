'use client';

import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';

export function CoverUpload({ name = 'cover_image', initialValue = '' }: { name?: string; initialValue?: string }) {
  const [url, setUrl] = useState(initialValue);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  async function upload(file: File) {
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? 'تعذّر رفع الصورة');
      else setUrl(data.url);
    } catch {
      setError('تعذّر الاتصال بالخادم.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="field-label">صورة الغلاف (اختياري)</label>
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-wrap items-center gap-3">
        <label className="btn-outline cursor-pointer !py-2 text-xs">
          <ImagePlus className="h-4 w-4" /> {uploading ? 'جارٍ الرفع...' : 'رفع صورة غلاف'}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }} />
        </label>
        {url && (
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="معاينة الغلاف" className="h-12 w-8 rounded object-cover shadow" />
            <button type="button" onClick={() => setUrl('')} className="text-red-700" aria-label="إزالة الصورة"><X className="h-4 w-4" /></button>
          </div>
        )}
      </div>
      <p className="text-[11px] text-ink-muted">إن لم ترفع صورة، سيُولَّد غلافٌ فنيّ تلقائياً من عنوان الكتاب. JPG/PNG/WebP، حتى ٣ ميغابايت.</p>
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
