import type { Metadata } from 'next';
import { MergeTool } from '@/components/pdf/tools/MergeTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'Merge PDF Online Free No Watermark — Combine Multiple PDFs No Signup',
  description:
    'Merge multiple PDF files online free with no signup and no watermark. Reorder and combine PDF documents into one clean file in seconds.',
  keywords: [
    'merge pdf online free no watermark',
    'merge multiple pdf files online free no signup',
    'combine pdf files online free no registration',
    'join pdf files without watermark',
  ],
  alternates: { canonical: '/pdf-converter/merge' },
};

export default function MergePdfPage() {
  return (
    <>
      <MergeTool />
      <PdfToolSeoSection toolId="merge" />
    </>
  );
}
