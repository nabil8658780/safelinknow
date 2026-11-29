import type { Metadata } from 'next';
import { UnlockTool } from '@/components/pdf/tools/UnlockTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'Unlock PDF Online Free No Signup — Remove PDF Password Prompt',
  description:
    'Unlock PDF online free with no signup. Remove known password restrictions from your own PDF statements and documents in one click.',
  keywords: [
    'unlock pdf online free no signup',
    'remove pdf password online free',
    'unlock bank statement pdf online free',
  ],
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
