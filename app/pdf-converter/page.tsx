import { PdfConverterHub } from '@/components/pdf/tools/PdfConverterHub';
import { PdfToolSeoSection } from '@/components/pdf/PdfToolSeoSection';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/pdf-converter#app`,
      name: `${SITE_NAME} PDF Converter`,
      url: `${SITE_URL}/pdf-converter`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      description:
        'All-in-one free online PDF converter: Compress PDF, Merge PDF, Split PDF, JPG to PDF, PDF to JPG, Protect PDF, and Unlock PDF.',
    },
  ],
};

export default function PdfConverterPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <PdfConverterHub />
      <PdfToolSeoSection toolId="hub" />
    </>
  );
}
