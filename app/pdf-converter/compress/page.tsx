import type { Metadata } from 'next';
import { CompressTool } from '@/components/pdf/tools/CompressTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'Compress PDF Online Free — Reduce PDF File Size',
  description: 'Shrink PDF file size online for free while maintaining high visual quality.',
  alternates: { canonical: '/pdf-converter/compress' },
};

export default function CompressPdfPage() {
  return (
    <>
      <CompressTool />
      <PdfToolSeoSection toolId="compress" />
    </>
  );
}
