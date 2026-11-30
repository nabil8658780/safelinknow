import type { Metadata } from 'next';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import AuthControl from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import VideoClipperStudio from '@/components/VideoClipperStudio';
import SocialLinks from '@/components/SocialLinks';
import { CLIPPER_SEO_PAGES } from '@/lib/clipperSeoPages';
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from '@/lib/seo';
import { ChevronRight, Scissors, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'YouTube Video Clipper Online Free — AI 9:16 Shorts Maker & Auto Subtitles',
  description:
    'Free online AI YouTube Video Clipper & 9:16 Shorts Studio on SafeLinkNow. Turn long YouTube videos or MP4 uploads into viral Shorts, Reels & TikTok clips with Bengali & English animated subtitles and zero watermark.',
  keywords: [
    'youtube video clipper online free',
    'ai video clipper free no watermark',
    'youtube to shorts converter online free',
    'auto subtitle video maker bengali english',
    '9:16 vertical video maker online free',
    'ai podcast clip maker free',
    'cut youtube video for reels and tiktok',
    'viral shorts generator ai free no signup',
  ],
  alternates: {
    canonical: '/video-clipper',
  },
  openGraph: {
    title: `Free AI YouTube Video Clipper & 9:16 Subtitle Studio | ${SITE_NAME}`,
    description:
      'Paste a YouTube link or upload an MP4 to automatically detect viral hooks, reframe to 9:16, add animated Bengali & English subtitles, and export HD clips free.',
    url: `${SITE_URL}/video-clipper`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free AI YouTube Video Clipper & 9:16 Shorts Maker',
    description:
      'Turn long YouTube videos into viral 9:16 Shorts, Reels & TikToks with animated Bengali & English captions.',
  },
};

const CLIPPER_FAQS = [
  {
    question: 'Is the SafeLinkNow AI YouTube Video Clipper 100% free with no watermark?',
    answer:
      'Yes! You can analyze permitted YouTube videos or local MP4 files, customize 9:16 vertical framing, style animated subtitles, and download clips for free with no forced watermark or signup.',
  },
  {
    question: 'Does the AI Video Clipper support Bengali (বাংলা) and English animated subtitles?',
    answer:
      'Yes. SafeLinkNow supports Auto-Detect, বাংলা (Bengali), English, and Bilingual (বাংলা + English) word-by-word pop, colorful kinetic, creator box, bold, and karaoke subtitles.',
  },
  {
    question: 'Can I edit clip timestamps, canvas aspect ratio, and framing on mobile?',
    answer:
      'Yes! The entire Clip Studio Editor is mobile-responsive: switch between 9:16, 1:1, 4:5, 16:9, 3:4, and 4:3 ratios, drag the video with your finger to frame the speaker, trim start/end times, and copy AI viral titles & hashtags.',
  },
  {
    question: 'How does Gemini AI Moment Detection choose which parts of a video to clip?',
    answer:
      'SafeLinkNow inspects the video transcript and chapters with Gemini AI to find strong opening hooks, emotional stories, funny moments, or any custom topic you type in Bengali or English.',
  },
];

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      '@id': `${SITE_URL}/video-clipper#breadcrumb`,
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
          name: 'AI Video Clipper & 9:16 Shorts Maker',
          item: `${SITE_URL}/video-clipper`,
        },
      ],
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/video-clipper#app`,
      name: `${SITE_NAME} AI Video Clipper & 9:16 Shorts Studio`,
      url: `${SITE_URL}/video-clipper`,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      description:
        'Free AI YouTube Video Clipper and 9:16 vertical Shorts, Reels & TikTok maker with synchronized Bengali and English animated subtitles.',
    },
    {
      '@type': 'HowTo',
      '@id': `${SITE_URL}/video-clipper#howto`,
      name: 'How to Turn a Long YouTube Video into Viral 9:16 Shorts Free',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Paste YouTube URL or Upload Video',
          text: 'Paste a permitted YouTube video link or select a local MP4/MOV video file from your phone or PC.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Select Clip Duration, Language & AI Focus',
          text: 'Pick 15s–120s duration, choose Bengali or English animated captions, and click Analyze Video.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Customize in 9:16 Studio & Download MP4',
          text: 'Adjust canvas ratio, speaker pan, hook banners, and viral hashtags, then export your HD clip.',
        },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/video-clipper#faq`,
      mainEntity: CLIPPER_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    },
  ],
};

export default function VideoClipperPage() {
  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Mobile-Safe SafeLinkNow Sticky Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2">
          <Link href="/" className="hover:opacity-90 transition-opacity min-w-0 flex-shrink">
            <BrandLogo size="sm" subtitle="AI Video Clipper" />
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

        {/* Horizontal Scrollable Clipper Tool Sub-Bar */}
        <div className="border-t border-slate-800/60 bg-slate-900/50">
          <div className="max-w-6xl mx-auto px-2.5 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <Link
              href="/video-clipper"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm inline-flex items-center gap-1.5"
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>AI Clipper Studio</span>
            </Link>
            {CLIPPER_SEO_PAGES.map((cp) => (
              <Link
                key={cp.slug}
                href={`/video-clipper/${cp.slug}`}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                {cp.navLabel}
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-4 sm:pt-8 pb-12 sm:pb-16 space-y-8 sm:space-y-12">
        {/* Breadcrumb + Compact SEO Hero */}
        <section className="text-center space-y-2.5 px-1">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-1.5 text-xs text-slate-400"
          >
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-amber-400 font-semibold">AI Video Clipper</span>
          </nav>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[11px] sm:text-xs font-bold uppercase tracking-wider max-w-full">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">9:16 Viral Shorts Maker • বাংলা &amp; English Subtitles</span>
          </div>

          <h1 className="text-xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            AI YouTube Video Clipper &amp; 9:16 Shorts Studio
          </h1>

          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Paste a permitted YouTube video link or upload an MP4 to automatically detect high-retention moments, reframe to 9:16 vertical, customize animated Bengali &amp; English captions, and download HD clips free.
          </p>
        </section>

        {/* Live Full-Featured AI Video Clipper Studio */}
        <VideoClipperStudio />

        {/* Dedicated AI Clipper SEO Tools Grid */}
        <section
          aria-label="Specialized AI Clipping Tools"
          className="bg-slate-900/45 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-4 sm:p-7 space-y-4"
        >
          <div>
            <h2 className="text-base sm:text-xl font-bold text-white">
              Specialized Free AI Video Clipping &amp; Caption Tools
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Jump directly into a workflow tailored for Shorts, Bengali captions, highlights, or podcasts.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CLIPPER_SEO_PAGES.map((cp) => (
              <Link
                key={cp.slug}
                href={`/video-clipper/${cp.slug}`}
                className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 hover:border-amber-500/50 transition-all flex flex-col justify-between"
              >
                <span className="text-xs font-bold text-white">{cp.navLabel}</span>
                <span className="text-[11px] text-amber-300 mt-1">{cp.badge}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section
          aria-labelledby="how-clipper-works"
          className="bg-slate-900/45 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-4 sm:p-8 space-y-5"
        >
          <div>
            <h2 id="how-clipper-works" className="text-base sm:text-xl font-bold text-white">
              How to Create Viral 9:16 Shorts &amp; Reels in 3 Steps
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              No heavy desktop editing software required — works directly in your mobile or PC browser.
            </p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            <li className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800/80 space-y-1.5">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Step 1
              </span>
              <h3 className="font-semibold text-white">Paste YouTube URL or Upload MP4</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Drop any permitted YouTube link or upload a video file from your gallery or computer.
              </p>
            </li>
            <li className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800/80 space-y-1.5">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Step 2
              </span>
              <h3 className="font-semibold text-white">Gemini AI Finds Hooks &amp; Captions</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                AI ranks top viral segments, snaps to natural sentences, and styles Bengali &amp; English subtitles.
              </p>
            </li>
            <li className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800/80 space-y-1.5">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Step 3
              </span>
              <h3 className="font-semibold text-white">Customize 9:16 Canvas &amp; Export</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Fine-tune speaker framing, hook banners, and viral hashtags, then download your 1080p clip.
              </p>
            </li>
          </ol>
        </section>

        {/* Visible FAQ Section */}
        <section aria-labelledby="clipper-faq-heading" className="space-y-4">
          <h2 id="clipper-faq-heading" className="text-base sm:text-xl font-bold text-white">
            Frequently Asked Questions — AI YouTube Video Clipper
          </h2>
          <div className="space-y-3">
            {CLIPPER_FAQS.map((item) => (
              <details
                key={item.question}
                className="group bg-slate-900/55 border border-slate-800/80 rounded-2xl p-4 sm:p-5"
              >
                <summary className="cursor-pointer list-none font-semibold text-xs sm:text-sm text-white flex items-center justify-between gap-3">
                  <span>{item.question}</span>
                  <span className="text-amber-400 group-open:rotate-45 transition-transform text-base leading-none">
                    +
                  </span>
                </summary>
                <p className="text-xs sm:text-sm text-slate-400 mt-2.5 leading-relaxed">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-8 px-3 sm:px-6 text-xs text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left space-y-2">
            <p className="font-semibold text-slate-300">
              {SITE_NAME} AI Video Clipper &mdash; Free 9:16 Shorts &amp; Animated Subtitle Studio
            </p>
            <p className="text-slate-500">
              Clip only videos you own or have permission to edit. Support:{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-indigo-400 hover:underline">
                {SUPPORT_EMAIL}
              </a>
            </p>
            <div className="flex items-center justify-center md:justify-start gap-2 pt-1">
              <SocialLinks iconSize="sm" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link href="/" className="hover:text-white transition-colors">
              URL Shortener
            </Link>
            <Link href="/video-downloader" className="text-blue-300 hover:text-blue-200 font-medium transition-colors">
              Video Downloader
            </Link>
            <Link href="/pdf-converter" className="text-rose-300 hover:text-rose-200 font-medium transition-colors">
              PDF Converter
            </Link>
            <Link href="/blog" className="text-indigo-300 hover:text-indigo-200 font-medium transition-colors">
              Guides &amp; Blog
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
