import type { Metadata } from 'next';
import { UnlockTool } from '@/components/pdf/tools/UnlockTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'Unlock PDF Online Free — Remove PDF Password',
  description: 'Remove password protection from authorized PDF documents instantly online.',
  alternates: { canonical: '/pdf-converter/unlock' },
};

export default function UnlockPdfPage() {
  return (
    <>
      <UnlockTool />
      <PdfToolSeoSection toolId="unlock" />
    </>
  );
}
