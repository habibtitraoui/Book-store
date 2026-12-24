import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

const UPLOAD_DIR = path.join(process.cwd(), 'data', 'uploads');
const TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-f0-9]{24}\.(jpg|png|webp|gif)$/.test(name)) {
    return new NextResponse('Not found', { status: 404 });
  }
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new NextResponse(buf, {
      headers: {
        'Content-Type': TYPES[path.extname(name)] ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
