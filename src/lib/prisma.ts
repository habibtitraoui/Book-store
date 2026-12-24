import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

/**
 * Single Prisma client backed by PostgreSQL (DATABASE_URL).
 * Uses the @prisma/adapter-pg driver adapter, so no native query-engine
 * binary is required at runtime (works the same locally, on Vercel, and in CI).
 */
declare global {
  // eslint-disable-next-line no-var
  var __bookstorePrisma: PrismaClient | undefined;
}

function createClient(): PrismaClient {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

export const prisma: PrismaClient = globalThis.__bookstorePrisma ?? createClient();

if (process.env.NODE_ENV !== 'production') {
  globalThis.__bookstorePrisma = prisma;
}
