import { requireRole } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { SettingsForm } from '@/components/admin/SettingsForm';

export default async function AdminSettingsPage() {
  await requireRole('ADMIN');
  return <SettingsForm s={await getSettings()} />;
}
