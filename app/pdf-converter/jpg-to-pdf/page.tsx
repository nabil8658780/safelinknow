import type { Metadata } from 'next';
import { JpgToPdfTool } from '@/components/pdf/tools/JpgToPdfTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'JPG to PDF Converter Online Free — Images to PDF',
  description: 'Convert JPG and PNG images into a clean A4 or original-size PDF document online.',
  alternates: { canonical: '/pdf-converter/jpg-to-pdf' },
};

export default function JpgToPdfPage() {
  return (
    <>
      <JpgToPdfTool />
      <PdfToolSeoSection toolId="jpg-to-pdf" />
    </>
  );
}
