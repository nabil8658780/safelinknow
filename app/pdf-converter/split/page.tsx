import type { Metadata } from 'next';
import { SplitTool } from '@/components/pdf/tools/SplitTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'Split PDF Online Free — Extract Pages from PDF',
  description: 'Preview and extract selected pages or page ranges from any PDF into a new PDF or ZIP.',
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
