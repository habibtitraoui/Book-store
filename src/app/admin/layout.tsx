import type { Metadata } from 'next';
import { requireRole } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { AdminShell } from '@/components/admin/AdminShell';

export const metadata: Metadata = { title: 'لوحة الإدارة', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole('ADMIN', 'STAFF');
  const settings = await getSettings();
  return (
    <AdminShell user={{ name: user.name, role: user.role }} storeName={settings.store_name}>
      {children}
    </AdminShell>
  );
}
