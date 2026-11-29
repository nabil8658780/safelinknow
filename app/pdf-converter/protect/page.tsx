import type { Metadata } from 'next';
import { ProtectTool } from '@/components/pdf/tools/ProtectTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'Protect PDF with Password Online Free — AES-256 Encryption No Signup',
  description:
    'Protect PDF with password online free using strong AES-256 encryption. Lock confidential PDF documents in seconds with no account required.',
  keywords: [
    'protect pdf with password online free',
    'encrypt pdf online free no signup',
    'lock pdf file with password free',
  ],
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
