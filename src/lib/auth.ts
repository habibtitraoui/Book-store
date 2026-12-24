import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { execute, queryOne } from './db';
import { randomToken, sha256, verifyPassword } from './crypto';

export const SESSION_COOKIE = 'bs_session';
export const CART_COOKIE = 'bs_cart';
const SESSION_DAYS = 14;

export type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'ADMIN' | 'STAFF' | 'CUSTOMER';
  active: number;
  created_at: string;
};

export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const hash = sha256(token);
  const row = queryOne<User & { expires_at: string }>(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.active, u.created_at, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?`,
    hash,
  );
  if (!row || row.active !== 1 || new Date(row.expires_at).getTime() < Date.now()) {
    if (row) execute('DELETE FROM sessions WHERE token_hash = ?', hash);
    return null;
  }
  const { expires_at: _ignored, ...user } = row;
  void _ignored;
  return user;
}

export async function createSession(userId: number) {
  const token = randomToken(32);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000);
  execute(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
    sha256(token),
    userId,
    expires.toISOString().replace('T', ' ').slice(0, 19),
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.ALLOW_HTTP_COOKIES !== 'true',
    path: '/',
    expires,
  });
  await mergeGuestCart(userId);
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) execute('DELETE FROM sessions WHERE token_hash = ?', sha256(token));
  jar.delete(SESSION_COOKIE);
}

export async function authenticate(email: string, password: string): Promise<User | null> {
  const row = queryOne<User & { password_hash: string }>('SELECT * FROM users WHERE email = ?', email.trim().toLowerCase());
  if (!row || row.active !== 1 || !verifyPassword(password, row.password_hash)) return null;
  return row;
}

export async function getCartKey(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(CART_COOKIE)?.value;
  if (existing) return existing;
  const token = randomToken(16);
  jar.set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.ALLOW_HTTP_COOKIES !== 'true',
    path: '/',
    maxAge: 60 * 60 * 24 * 90,
  });
  return token;
}

/** Merge anonymous cart items into the authenticated user's cart on login. */
async function mergeGuestCart(userId: number) {
  const jar = await cookies();
  const guest = jar.get(CART_COOKIE)?.value;
  if (!guest) return;
  const userKey = `user:${userId}`;
  execute(
    `INSERT INTO cart_items (cart_key, book_id, quantity)
     SELECT ?, book_id, quantity FROM cart_items WHERE cart_key = ?
     ON CONFLICT(cart_key, book_id) DO UPDATE SET quantity = MIN(cart_items.quantity + excluded.quantity, 99)`,
    userKey,
    guest,
  );
  execute('DELETE FROM cart_items WHERE cart_key = ?', guest);
  jar.set(CART_COOKIE, String(userId), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 90,
  });
}

export async function resolveCartKey(): Promise<string> {
  const user = await getCurrentUser();
  if (user) return `user:${user.id}`;
  return getCartKey();
}

export async function requireRole(...roles: Array<User['role']>): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/admin');
  if (!roles.includes(user.role)) redirect('/');
  return user;
}

export function canAccessAdmin(user: User | null) {
  return user?.role === 'ADMIN' || user?.role === 'STAFF';
}
