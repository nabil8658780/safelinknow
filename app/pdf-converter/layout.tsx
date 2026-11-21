import type { Metadata } from 'next';
import { PdfLanguageProvider } from '@/components/pdf/PdfLanguageContext';
import { PdfShell } from '@/components/pdf/PdfShell';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Free Online PDF Converter & Toolkit — Compress, Merge, Split, JPG to PDF',
  description:
    'Free online PDF converter on SafeLink. Compress PDF, merge PDFs, split pages, convert JPG to PDF and PDF to JPG, protect with AES-256 password, or unlock PDFs instantly without login.',
  keywords: [
    'pdf converter',
    'free pdf converter online',
    'compress pdf',
    'merge pdf',
    'split pdf',
    'jpg to pdf',
    'pdf to jpg',
    'protect pdf',
    'unlock pdf',
  ],
  alternates: {
    canonical: '/pdf-converter',
  },
  openGraph: {
    title: `Free Online PDF Converter & Toolkit | ${SITE_NAME}`,
    description:
      'Compress, merge, split, convert JPG ↔ PDF, and lock or unlock PDF files free online. Files auto-delete in 15 minutes.',
    url: `${SITE_URL}/pdf-converter`,
    type: 'website',
  },
};

export default function PdfConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <PdfLanguageProvider>
      <PdfShell>{children}</PdfShell>
    </PdfLanguageProvider>
  );
}
