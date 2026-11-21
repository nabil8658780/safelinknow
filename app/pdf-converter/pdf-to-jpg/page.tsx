import type { Metadata } from 'next';
import { PdfToJpgTool } from '@/components/pdf/tools/PdfToJpgTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'PDF to JPG Converter Online Free — High DPI Images',
  description: 'Convert every page of your PDF into high-resolution JPG images (72, 150, or 300 DPI).',
  alternates: { canonical: '/pdf-converter/pdf-to-jpg' },
};

export default function PdfToJpgPage() {
  return (
    <>
      <PdfToJpgTool />
      <PdfToolSeoSection toolId="pdf-to-jpg" />
    </>
  );
}
