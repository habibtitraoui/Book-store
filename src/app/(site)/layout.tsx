import { getCurrentUser } from '@/lib/auth';
import { getCartCount } from '@/lib/cart';
import { getSettings } from '@/lib/settings';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const [cartCount, user] = await Promise.all([getCartCount(), getCurrentUser()]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header settings={settings} cartCount={cartCount} user={user ? { name: user.name, role: user.role } : null} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <WhatsAppFloat settings={settings} />
    </div>
  );
}
