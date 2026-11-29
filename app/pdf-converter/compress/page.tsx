import type { Metadata } from 'next';
import { CompressTool } from '@/components/pdf/tools/CompressTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'Compress PDF Online Free No Signup — Under 100KB / 200KB Compressor',
  description:
    'Compress PDF online free with no signup or account required. Shrink PDF file size under 100KB or 200KB without watermark while keeping text sharp.',
  keywords: [
    'compress pdf online free no signup',
    'compress pdf under 100kb online free',
    'compress pdf under 200kb online free',
    'free pdf compressor no account required',
    'reduce pdf size online free no watermark',
  ],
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
