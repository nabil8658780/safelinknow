import type { Metadata } from 'next';
import { PdfToJpgTool } from '@/components/pdf/tools/PdfToJpgTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'PDF to JPG Converter Online Free — High DPI Image Export No Signup',
  description:
    'Convert PDF pages to sharp 72, 150, or 300 DPI JPG images online free with no signup or watermark.',
  keywords: [
    'pdf to jpg converter online free',
    'convert pdf to jpg no signup',
    'pdf to high resolution image online free',
  ],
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
