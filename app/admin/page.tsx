import type { Metadata } from 'next';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminPanel from '@/components/admin/AdminPanel';
import { isAdmin } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default async function AdminPage() {
  return (await isAdmin()) ? <AdminPanel /> : <AdminLogin />;
}
