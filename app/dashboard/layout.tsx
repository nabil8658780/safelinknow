import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Live Link Analytics Dashboard',
  description:
    'Monitor real-time views, copy your permanent SafeLinkNow short URL, and inspect link status from the live dashboard.',
  alternates: {
    canonical: '/dashboard',
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}

