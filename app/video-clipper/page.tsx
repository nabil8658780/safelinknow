import type { Metadata } from 'next';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import AuthControl from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import { BarChart3, Scissors, Sparkles, Clock, ArrowLeft } from 'lucide-react';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'AI Video Clipper & 9:16 Shorts Generator — SafeLinkNow',
  description:
    'Automatically convert long videos into viral 9:16 vertical shorts, reels, and TikToks with synchronized animated Bengali and English subtitles.',
  keywords: [
    'ai video clipper',
    'video clipper online',
    'convert video to shorts',
    'auto subtitle video maker',
    'bengali subtitle video generator',
    'viral clip maker',
    '9:16 vertical video converter',
  ],
  alternates: {
    canonical: '/video-clipper',
  },
  openGraph: {
    title: 'AI Video Clipper & 9:16 Shorts Generator | SafeLinkNow',
    description:
      'Turn long videos into viral 9:16 vertical clips with auto subtitles in Bengali & English, smart reframing, and instant export.',
    url: `${SITE_URL}/video-clipper`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Video Clipper & 9:16 Shorts Generator',
    description:
      'Turn long videos into viral 9:16 vertical clips with auto subtitles in Bengali & English.',
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/video-clipper#app`,
      name: `${SITE_NAME} AI Video Clipper Studio`,
      url: `${SITE_URL}/video-clipper`,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      description:
        'AI video clipper and viral 9:16 shorts generator with synchronized Bengali and English subtitles.',
    },
  ],
};

export default function VideoClipperPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
        {/* Top Header */}
        <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2">
            <Link href="/" className="hover:opacity-90 transition-opacity min-w-0 flex-shrink">
              <BrandLogo size="sm" subtitle="AI Clipper" />
            </Link>
            <div className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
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
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-purple-500/20 via-pink-500/10 to-indigo-600/30 border border-purple-500/30 flex items-center justify-center mx-auto text-purple-400 shadow-lg shadow-purple-500/10">
              <Scissors className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>

            {/* Badges */}
            <div className="flex items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5" />
                Upcoming Project
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold">
                <Sparkles className="w-3 h-3" />
                শীঘ্রই আসছে
              </span>
            </div>

            {/* Title & Description */}
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                AI Video Clipper
              </h1>
              <p className="text-sm sm:text-base text-slate-400 max-w-md mx-auto leading-relaxed">
                এই টুলটির কাজ চলছে। ফাইল প্রস্তুত হলে সম্পূর্ণ এআই ক্লিপার ও সাবটাইটেল ফিচার যুক্ত করা হবে।
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Generate 9:16 viral vertical shorts with animated Bengali & English subtitles and smart subject reframing.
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
          <p>© {new Date().getFullYear()} SafeLinkNow. Permanent URL Shortener & Verified Gateway.</p>
        </footer>
      </main>
    </>
  );
}
