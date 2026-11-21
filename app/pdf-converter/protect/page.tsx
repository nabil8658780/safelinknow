import type { Metadata } from 'next';
import { ProtectTool } from '@/components/pdf/tools/ProtectTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'Protect PDF with Password Online Free — AES-256 Lock',
  description: 'Secure your PDF files with strong AES-256 password encryption online for free.',
  alternates: { canonical: '/pdf-converter/protect' },
};

export default function ProtectPdfPage() {
  return (
    <>
      <ProtectTool />
      <PdfToolSeoSection toolId="protect" />
    </>
  );
}
