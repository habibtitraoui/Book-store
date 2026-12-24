import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from './prisma';
import { fmtDate } from './mappers';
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

function toUser(u: { id: number; name: string; email: string; phone: string; role: User['role']; active: boolean; createdAt: Date }): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    active: u.active ? 1 : 0,
    created_at: fmtDate(u.createdAt) as string,
  };
}

export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const hash = sha256(token);
  const session = await prisma.session.findUnique({
    where: { tokenHash: hash },
    include: { user: true },
  });
  if (!session || !session.user.active || session.expiresAt.getTime() < Date.now()) {
    if (session) await prisma.session.delete({ where: { tokenHash: hash } });
    return null;
  }
  return toUser(session.user);
}

export async function createSession(userId: number) {
  const token = randomToken(32);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await prisma.session.create({
    data: { tokenHash: sha256(token), userId, expiresAt: expires },
  });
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
  if (token) await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
  jar.delete(SESSION_COOKIE);
}

export async function authenticate(email: string, password: string): Promise<User | null> {
  const row = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (!row || !row.active || !verifyPassword(password, row.passwordHash)) return null;
  return toUser(row);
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
  await prisma.$transaction(async (tx) => {
    const guestItems = await tx.cartItem.findMany({ where: { cartKey: guest } });
    for (const item of guestItems) {
      const existing = await tx.cartItem.findUnique({
        where: { cartKey_bookId: { cartKey: userKey, bookId: item.bookId } },
      });
      const quantity = Math.min((existing?.quantity ?? 0) + item.quantity, 99);
      if (existing) {
        await tx.cartItem.update({
          where: { cartKey_bookId: { cartKey: userKey, bookId: item.bookId } },
          data: { quantity },
        });
      } else {
        await tx.cartItem.create({ data: { cartKey: userKey, bookId: item.bookId, quantity } });
      }
    }
    await tx.cartItem.deleteMany({ where: { cartKey: guest } });
  });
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
