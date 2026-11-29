import type { Metadata } from 'next';
import { SplitTool } from '@/components/pdf/tools/SplitTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'Split PDF Online Free — Extract Pages from PDF No Signup',
  description:
    'Split PDF online free and extract specific pages or custom page ranges with live thumbnail previews. No signup, no watermark.',
  keywords: [
    'split pdf online free extract pages',
    'extract pages from pdf online free no signup',
    'separate pdf pages online free no watermark',
  ],
  alternates: { canonical: '/pdf-converter/split' },
};

export default function SplitPdfPage() {
  return (
    <>
      <SplitTool />
      <PdfToolSeoSection toolId="split" />
    </>
  );
}
