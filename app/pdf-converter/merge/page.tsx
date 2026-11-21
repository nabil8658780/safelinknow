import type { Metadata } from 'next';
import { MergeTool } from '@/components/pdf/tools/MergeTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'Merge PDF Online Free — Combine PDF Files',
  description: 'Combine multiple PDF documents into one ordered PDF file online for free.',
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
