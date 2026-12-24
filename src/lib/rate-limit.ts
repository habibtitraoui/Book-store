import { execute, queryOne } from './db';

/** Simple durable sliding-window rate limiter backed by SQLite. */
export function checkRateLimit(key: string, limit: number, windowSeconds: number): boolean {
  const now = Date.now();
  const row = queryOne<{ count: number; reset_at: number }>('SELECT count, reset_at FROM rate_limits WHERE key = ?', key);
  if (!row || row.reset_at <= now) {
    execute(
      'INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = excluded.reset_at',
      key,
      now + windowSeconds * 1000,
    );
    return true;
  }
  if (row.count >= limit) return false;
  execute('UPDATE rate_limits SET count = count + 1 WHERE key = ?', key);
  return true;
}
