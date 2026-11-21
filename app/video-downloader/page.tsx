import type { Metadata } from 'next';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import AuthControl from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import { BarChart3, Download, Sparkles, Clock, ArrowLeft, ShieldCheck } from 'lucide-react';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Free Online Video Downloader — Fast MP4 & Audio Saver | SafeLink',
  description:
    'Download high-definition MP4 videos and MP3 audio from permitted public links. Fast, free, unlimited, no watermark, no software installation needed.',
  keywords: [
    'free online video downloader',
    'fast video downloader',
    'download mp4 video free',
    'hd video downloader',
    'online video saver',
    'convert video to mp3',
    'video downloader no watermark',
  ],
  alternates: {
    canonical: '/video-downloader',
  },
  openGraph: {
    title: 'Free Online Video Downloader — Fast MP4 & Audio Saver | SafeLink',
    description:
      'High-speed online video downloader. Save MP4 videos in 1080p, 720p or extract MP3 audio with one click.',
    url: `${SITE_URL}/video-downloader`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Online Video Downloader — Fast MP4 Saver',
    description: 'Download HD videos and audio online for free without watermark.',
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/video-downloader#app`,
      name: `${SITE_NAME} Video Downloader`,
      url: `${SITE_URL}/video-downloader`,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      description:
        'Fast and free online video downloader supporting HD MP4 and MP3 audio downloads without watermark.',
    },
  ],
};

export default function VideoDownloaderPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
        {/* Top Header */}
        <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <BrandLogo />
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-700 hover:border-indigo-500 text-slate-300 hover:text-white transition-colors"
              >
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                <span>Dashboard</span>
              </Link>
              <ThemeToggle />
              <AuthControl />
              <UpcomingToolsMenu />
            </div>
          </div>
        </header>

        {/* Coming Soon Card */}
        <div className="flex-1 max-w-2xl w-full mx-auto px-4 py-16 sm:py-24 flex flex-col items-center justify-center text-center">
          <div className="p-8 sm:p-12 rounded-3xl bg-slate-900/80 border border-slate-800/90 shadow-2xl backdrop-blur-xl w-full space-y-6">
            {/* Icon */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-blue-500/10 to-indigo-600/30 border border-indigo-500/30 flex items-center justify-center mx-auto text-indigo-400 shadow-lg shadow-indigo-500/10">
              <Download className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>

            {/* Badges */}
            <div className="flex items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5" />
                Upcoming Project
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
                <Sparkles className="w-3 h-3" />
                শীঘ্রই আসছে
              </span>
            </div>

            {/* Title & Description */}
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                Video Downloader
              </h1>
              <p className="text-sm sm:text-base text-slate-400 max-w-md mx-auto leading-relaxed">
                এই টুলটির কাজ চলছে। খুব শীঘ্রই সম্পূর্ণ ফিচারসহ এটি চালু হবে।
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                High-speed HD MP4 and MP3 audio downloader with watermark-free export will be available right here.
              </p>
            </div>

            {/* Back Button */}
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/25 hover:scale-[1.02] active:scale-[0.98]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to URL Shortener (হোমে যান)</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 bg-slate-950/80 py-6 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SafeLink. Permanent URL Shortener & Verified Gateway.</p>
        </footer>
      </main>
    </>
  );
}
