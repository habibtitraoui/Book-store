import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getCurrentUser } from '@/lib/auth';
import { randomToken } from '@/lib/crypto';
import { checkRateLimit } from '@/lib/rate-limit';

const UPLOAD_DIR = path.join(process.cwd(), 'data', 'uploads');
const ALLOWED: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (user?.role !== 'ADMIN') return NextResponse.json({ error: 'غير مصرح لك برفع الملفات.' }, { status: 403 });
  if (!(await checkRateLimit(`upload:${user.id}`, 40, 3600))) {
    return NextResponse.json({ error: 'تم تجاوز حدّ الرفع، حاول لاحقاً.' }, { status: 429 });
  }

  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'لم يتم اختيار ملف.' }, { status: 400 });
  if (!ALLOWED[file.type]) return NextResponse.json({ error: 'صيغة الصورة غير مدعومة (JPG, PNG, WebP, GIF).' }, { status: 400 });
  if (file.size > 3 * 1024 * 1024) return NextResponse.json({ error: 'حجم الصورة يتجاوز ٣ ميغابايت.' }, { status: 400 });

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomToken(12)}${ALLOWED[file.type]}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/api/uploads/${name}` });
}
