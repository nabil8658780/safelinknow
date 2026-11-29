import type { Metadata } from 'next';
import { PdfLanguageProvider } from '@/components/pdf/PdfLanguageContext';
import { PdfShell } from '@/components/pdf/PdfShell';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'PDF Tools Online Free No Registration — Compress, Merge, Split, JPG to PDF',
  description:
    'Free PDF tools online with no registration or signup. Compress PDF under 100KB/200KB, merge PDF files with no watermark, split pages, convert JPG to PDF, or lock/unlock PDFs free.',
  keywords: [
    'pdf tools online free no registration',
    'compress pdf online free no signup',
    'merge pdf online free no watermark',
    'split pdf online free extract pages',
    'jpg to pdf converter online free no signup',
    'pdf to jpg converter online free',
    'compress pdf under 100kb online free',
    'compress pdf under 200kb online free',
    'free pdf compressor no account required',
    'protect pdf with password online free',
    'unlock pdf online free no signup',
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
