import type { Metadata, Viewport } from 'next';
import { Inter, Hind_Siliguri } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import VisitTracker from '@/components/VisitTracker';
import SupportChatWidget from '@/components/SupportChatWidget';
import PwaInstallPrompt from '@/components/PwaInstallPrompt';
import {
  HOME_FAQS,
  SEO_KEYWORDS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  SOCIAL_LINKS,
} from '@/lib/seo';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-bengali',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#090d16',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SEO_KEYWORDS,
  applicationName: SITE_NAME,
  alternates: {
    canonical: '/',
  },
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/icon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-144x144.png', sizes: '144x144', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  referrer: 'no-referrer',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  verification: {
    google: 'google472bdeb3b1c8d68b',
    other: {
      'p:domain_verify': ['0d73fd22af6657b6e0aa05a85aa74cf1', 'f8fdf7b8530c995bdee45b1846d28322'],
    },
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: ['safelinknow', 'safelinknow.xyz', 'SafeLink Now'],
      url: SITE_URL,
      founder: {
        '@id': `${SITE_URL}/nabil-rahman#person`,
      },
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icon-512x512.png`,
        width: 512,
        height: 512,
      },
      sameAs: [
        SOCIAL_LINKS.facebook,
        SOCIAL_LINKS.tiktok,
        SOCIAL_LINKS.twitter,
        SOCIAL_LINKS.reddit,
        SOCIAL_LINKS.pinterest,
      ],
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/nabil-rahman#person`,
      name: 'Nabil Rahman',
      alternateName: ['Nabil Rahman App And Web Developer', 'Nabil Rahman Barishal'],
      jobTitle: 'App & Web Developer',
      description:
        'Nabil Rahman is an App and Web Developer from Barishal Sadar, Bangladesh, founder of SafeLinkNow, building web apps, Android/iOS apps, n8n automation, SEO, and paid ad campaigns.',
      url: `${SITE_URL}/nabil-rahman`,
      image: `${SITE_URL}/nabil-rahman/images/nabil-rahman-developer-dhaka.jpg`,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'New Circular Road, Heart Foundation, Choumatha',
        addressLocality: 'Barishal Sadar',
        addressRegion: 'Barishal',
        addressCountry: 'Bangladesh',
      },
      sameAs: [
        'https://www.linkedin.com/in/nabil-rahman-05a319454/',
        'https://github.com/football780295-lab',
        'https://www.instagram.com/nabil_rahman4/',
        'https://www.youtube.com/@Nabil_Rahman4',
        'https://www.behance.net/nabilrahman25',
        'https://www.pinterest.com/nabil780293/',
        'https://medium.com/@nabil780293',
        'https://www.facebook.com/profile.php?id=61593821990846',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: ['safelinknow', 'safelinknow.xyz', 'SafeLink Now'],
      publisher: {
        '@id': `${SITE_URL}/#organization`,
      },
      image: `${SITE_URL}/icon-192x192.png`,
      description: SITE_DESCRIPTION,
      inLanguage: 'en',
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: SITE_URL,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      description: SITE_DESCRIPTION,
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: HOME_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${hindSiliguri.variable}`}>
      <head>
        <meta name="p:domain_verify" content="f8fdf7b8530c995bdee45b1846d28322" />
        {/* Google Tag (gtag.js / Google Analytics / GTM) */}
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-T62MBSH8"
        />
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=GTM-T62MBSH8"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'GTM-T62MBSH8');
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <VisitTracker />
          {children}
          <PwaInstallPrompt />
          <SupportChatWidget />
        </ThemeProvider>
      </body>
    </html>
  );
}
