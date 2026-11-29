import type { Metadata } from 'next';
import { JpgToPdfTool } from '@/components/pdf/tools/JpgToPdfTool';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';

export const metadata: Metadata = {
  title: 'JPG to PDF Converter Online Free No Signup — Photos to PDF',
  description:
    'Convert JPG and PNG images into a clean A4 or original-size PDF online free with no signup and no watermark.',
  keywords: [
    'jpg to pdf converter online free no signup',
    'convert jpg to pdf on mobile free',
    'photo to pdf online free no watermark',
  ],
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
