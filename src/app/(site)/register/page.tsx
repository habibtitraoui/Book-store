import type { Metadata } from 'next';
import { RegisterForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'إنشاء حساب', robots: { index: false, follow: false } };

export default function RegisterPage() {
  return <div className="container-site py-14"><RegisterForm /></div>;
}
