import type { Metadata } from 'next';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import AuthControl from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import VideoDownloaderClient from '@/components/VideoDownloaderClient';
import SocialLinks from '@/components/SocialLinks';
import { VIDEO_PLATFORM_PAGES } from '@/lib/videoSeoPages';
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from '@/lib/seo';
import { ChevronRight, ShieldCheck, ArrowRight, FileText, Link2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Social Video Downloader — Free TikTok No Watermark, Reels, Facebook & X MP4 Saver',
  description:
    'Free online Social Video Downloader on SafeLinkNow. Auto-detects TikTok (no watermark), Instagram Reels, Facebook, X (Twitter), Reddit, Vimeo & Pinterest links for direct HD MP4 & MP3 downloads.',
  keywords: [
    'social video downloader',
    'tiktok video downloader without watermark',
    'instagram reels downloader free',
    'facebook video downloader hd mp4',
    'twitter x video downloader',
    'pinterest video downloader',
    'reddit video saver mp4',
    'free online video downloader no watermark',
  ],
  alternates: {
    canonical: '/video-downloader',
  },
  openGraph: {
    title: 'Free Social Video Downloader — TikTok No Watermark, Instagram, Facebook & X | SafeLinkNow',
    description:
      'Paste any public video link from TikTok, Instagram, Facebook, X, Reddit, Vimeo, or Pinterest to save HD MP4 video and MP3 audio with one click.',
    url: `${SITE_URL}/video-downloader`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Social Video Downloader — Direct HD MP4 & Audio',
    description:
      'Save TikTok (no watermark), Reels, Facebook, X, Reddit & Pinterest videos free online.',
  },
};

const VIDEO_FAQS = [
  {
    question: 'Which platforms are supported by SafeLinkNow Social Video Downloader?',
    answer:
      'You can extract direct HD & SD MP4 video and audio streams from public posts on TikTok (without watermark), Instagram Reels, Facebook, X (Twitter), Reddit, Vimeo, Pinterest, and many other public video sites.',
  },
  {
    question: 'Do you store or host any downloaded videos on your server?',
    answer:
      'No. SafeLinkNow reads public video metadata and streams or links directly from the source CDN without storing copies of any media files on disk.',
  },
  {
    question: 'Why did a video link fail to extract?',
    answer:
      'Private accounts, login-only stories, DRM-protected streams, or unsupported platforms cannot be extracted. Make sure the post is publicly viewable and try again.',
  },
  {
    question: 'Does this downloader work on Android phones and iPhones?',
    answer:
      'Yes! Paste any link inside Chrome, Safari, or any mobile browser and tap Download to save the MP4 or MP3 straight to your device.',
  },
];

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      '@id': `${SITE_URL}/video-downloader#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_URL,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Social Video Downloader',
          item: `${SITE_URL}/video-downloader`,
        },
      ],
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/video-downloader#app`,
      name: `${SITE_NAME} Social Video Downloader`,
      url: `${SITE_URL}/video-downloader`,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      description:
        'Fast, mobile-friendly Social Video Downloader supporting TikTok (no watermark), Instagram, Facebook, X, Reddit, Vimeo, and Pinterest in HD MP4 and MP3.',
    },
    {
      '@type': 'HowTo',
      '@id': `${SITE_URL}/video-downloader#howto`,
      name: 'How to Download Social Media Videos in HD MP4',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Copy the public video link',
          text: 'Copy the share URL from TikTok, Instagram, Facebook, X, Reddit, Vimeo, or Pinterest.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Paste into SafeLinkNow Video Downloader',
          text: 'Tap Paste and let SafeLinkNow auto-detect the platform and available HD/SD/Audio streams.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Save MP4 or MP3 in one click',
          text: 'Choose your preferred resolution or audio track and click Download to save directly to your device.',
        },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/video-downloader#faq`,
      mainEntity: VIDEO_FAQS.map((item) => ({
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

export default function VideoDownloaderPage() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Top Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2">
          <Link href="/" className="hover:opacity-90 transition-opacity min-w-0 flex-shrink">
            <BrandLogo size="sm" subtitle="Video Downloader" />
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
            <Link
              href="/blog"
              className="hidden sm:inline-flex items-center text-xs sm:text-sm font-medium text-slate-300 hover:text-white px-2.5 py-1.5"
            >
              Guides
            </Link>
            <ThemeToggle />
            <AuthControl />
            <UpcomingToolsMenu />
          </nav>
        </div>

        {/* Platform Switcher Sub-Bar (matches PDF Converter sub-bar) */}
        <div className="border-t border-slate-800/60 bg-slate-900/50">
          <div className="max-w-6xl mx-auto px-2.5 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <Link
              href="/video-downloader"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap bg-blue-600/20 text-blue-300 border border-blue-500/40 shadow-sm"
            >
              All Platforms
            </Link>
            {VIDEO_PLATFORM_PAGES.map((vp) => (
              <Link
                key={vp.slug}
                href={`/video-downloader/${vp.slug}`}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                {vp.navLabel}
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3.5 sm:px-6 pt-5 sm:pt-9 pb-12 sm:pb-16 text-center space-y-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center justify-center gap-1.5 text-xs text-slate-400"
        >
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-blue-400 font-semibold">Social Video Downloader</span>
        </nav>

        {/* Hero */}
        <section className="space-y-3.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] sm:text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Direct HD MP4 &amp; Audio • Zero Storage • 100% Free</span>
          </div>

          <h1 className="text-2xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Social Video Downloader
          </h1>

          <p className="text-xs sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
            Paste any public video link from TikTok, Instagram, Facebook, X, Reddit, Vimeo, or Pinterest — we auto-detect the platform and fetch direct HD &amp; SD MP4 + Audio links.
          </p>
        </section>

        {/* Interactive Downloader Client */}
        <VideoDownloaderClient />

        {/* Dedicated Platform Downloaders Internal SEO Grid */}
        <section
          aria-label="Popular Platform Video Downloaders"
          className="text-left bg-slate-900/45 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-7 space-y-4"
        >
          <div>
            <h2 className="text-base sm:text-xl font-bold text-white">
              Dedicated Social Video &amp; MP3 Downloaders
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Open a platform-optimized downloader with no watermark and zero signup.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {VIDEO_PLATFORM_PAGES.map((vp) => (
              <Link
                key={vp.slug}
                href={`/video-downloader/${vp.slug}`}
                className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 hover:border-blue-500/50 transition-all flex flex-col justify-between"
              >
                <span className="text-xs font-bold text-white">{vp.navLabel}</span>
                <span className="text-[11px] text-blue-300 mt-1">{vp.badge}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section
          aria-labelledby="how-video-dl-works"
          className="text-left bg-slate-900/45 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-5"
        >
          <div>
            <h2 id="how-video-dl-works" className="text-base sm:text-xl font-bold text-white">
              How to Save Social Videos Without Watermark
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Works directly in your mobile or desktop browser with zero software installation.
            </p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            <li className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800/80 space-y-1.5">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-blue-400">
                Step 1
              </span>
              <h3 className="font-semibold text-white">Copy Public Video Link</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Tap Share &rarr; Copy Link on any public TikTok, Reel, Facebook video, X post, or Pin.
              </p>
            </li>
            <li className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800/80 space-y-1.5">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-blue-400">
                Step 2
              </span>
              <h3 className="font-semibold text-white">Paste &amp; Auto-Detect</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Paste the URL above and click Download to inspect all available HD, SD, and MP3 tracks.
              </p>
            </li>
            <li className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800/80 space-y-1.5">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-blue-400">
                Step 3
              </span>
              <h3 className="font-semibold text-white">1-Click Save to Device</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Select your preferred MP4 quality or audio stream to save directly to your Downloads or Gallery.
              </p>
            </li>
          </ol>
        </section>

        {/* FAQs */}
        <section aria-labelledby="video-faq-heading" className="text-left space-y-3.5">
          <h2 id="video-faq-heading" className="text-base sm:text-xl font-bold text-white px-1">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {VIDEO_FAQS.map((faq) => (
              <article
                key={faq.question}
                className="p-4 sm:p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-1.5"
              >
                <h3 className="text-xs sm:text-sm font-bold text-white">{faq.question}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Cross-Link Suite Banner */}
        <section className="text-left bg-slate-900/40 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-bold text-white">
              Need Short Links or Free PDF Tools?
            </h2>
            <p className="text-xs text-slate-400">
              Explore SafeLinkNow Facebook-safe URL shortener and our 7-in-1 free PDF Converter toolkit.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold transition-colors"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>URL Shortener</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/pdf-converter"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-bold transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>PDF Converter</span>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-8 px-3.5 sm:px-6 text-xs text-slate-400">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="text-center md:text-left space-y-1.5">
            <p className="font-semibold text-slate-300">
              {SITE_NAME} &mdash; Social Video Downloader, Shortener &amp; PDF Suite
            </p>
            <p className="text-slate-500">
              Download only content you own or have permission to use. Contact:{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-indigo-400 hover:underline">
                {SUPPORT_EMAIL}
              </a>
            </p>
            <div className="flex items-center justify-center md:justify-start gap-2 pt-1">
              <SocialLinks iconSize="sm" />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link href="/" className="hover:text-white">
              Shortener
            </Link>
            <Link href="/video-downloader" className="text-blue-400 font-semibold">
              Video Downloader
            </Link>
            <Link href="/pdf-converter" className="hover:text-white">
              PDF Converter
            </Link>
            <Link href="/blog" className="hover:text-white">
              Guides
            </Link>
            <Link href="/about" className="hover:text-white">
              About
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-white">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
