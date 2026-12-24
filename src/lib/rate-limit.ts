import { prisma } from './prisma';

/** Simple durable sliding-window rate limiter backed by PostgreSQL. */
export async function checkRateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const now = BigInt(Date.now());
  const resetAt = now + BigInt(windowSeconds * 1000);
  const row = await prisma.rateLimit.findUnique({ where: { key } });
  if (!row || row.resetAt <= now) {
    await prisma.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, resetAt },
      update: { count: 1, resetAt },
    });
    return true;
  }
  if (row.count >= limit) return false;
  await prisma.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
  return true;
}
