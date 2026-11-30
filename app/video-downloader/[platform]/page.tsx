import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import AuthControl from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import VideoDownloaderClient from '@/components/VideoDownloaderClient';
import SocialLinks from '@/components/SocialLinks';
import { VIDEO_PLATFORM_PAGES, getVideoPlatformBySlug } from '@/lib/videoSeoPages';
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from '@/lib/seo';
import { ArrowRight, ChevronRight, FileText, Link2, ShieldCheck } from 'lucide-react';

interface PageProps {
  params: Promise<{ platform: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return VIDEO_PLATFORM_PAGES.map((p) => ({ platform: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { platform } = await params;
  const page = getVideoPlatformBySlug(platform);
  if (!page) return { title: 'Video Downloader' };

  const canonicalUrl = `${SITE_URL}/video-downloader/${page.slug}`;
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: {
      canonical: `/video-downloader/${page.slug}`,
    },
    openGraph: {
      title: `${page.metaTitle} | ${SITE_NAME}`,
      description: page.metaDescription,
      url: canonicalUrl,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: page.metaTitle,
      description: page.metaDescription,
    },
  };
}

export default async function VideoPlatformLandingPage({ params }: PageProps) {
  const { platform } = await params;
  const page = getVideoPlatformBySlug(platform);
  if (!page) notFound();

  const canonicalUrl = `${SITE_URL}/video-downloader/${page.slug}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Video Downloader',
            item: `${SITE_URL}/video-downloader`,
          },
          { '@type': 'ListItem', position: 3, name: page.navLabel, item: canonicalUrl },
        ],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${canonicalUrl}#app`,
        name: `${SITE_NAME} ${page.navLabel}`,
        url: canonicalUrl,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'All',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: page.metaDescription,
      },
      {
        '@type': 'HowTo',
        '@id': `${canonicalUrl}#howto`,
        name: page.howToTitle,
        step: page.steps.map((s, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: s.title,
          text: s.desc,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: page.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2">
          <Link href="/" className="hover:opacity-90 transition-opacity min-w-0 flex-shrink">
            <BrandLogo size="sm" subtitle={page.navLabel} />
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

        {/* Platform Switcher Sub-Bar */}
        <div className="border-t border-slate-800/60 bg-slate-900/50">
          <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <Link
              href="/video-downloader"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              All Platforms
            </Link>
            {VIDEO_PLATFORM_PAGES.map((item) => {
              const active = item.slug === page.slug;
              return (
                <Link
                  key={item.slug}
                  href={`/video-downloader/${item.slug}`}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-all ${
                    active
                      ? 'bg-blue-600/20 text-blue-300 border-blue-500/40'
                      : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {item.navLabel}
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3.5 sm:px-6 pt-5 sm:pt-9 pb-12 sm:pb-16 text-center space-y-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-400"
        >
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <Link href="/video-downloader" className="hover:text-white">
            Video Downloader
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-blue-400 font-semibold">{page.navLabel}</span>
        </nav>

        {/* Hero */}
        <section className="space-y-3.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] sm:text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{page.badge}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            {page.h1}
          </h1>

          <p className="text-xs sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {page.subtitle}
          </p>
        </section>

        {/* Live Downloader Client */}
        <VideoDownloaderClient
          placeholder={page.placeholder}
          preferredTab={page.preferredTab}
        />

        {/* Steps */}
        <section
          aria-labelledby="platform-steps"
          className="text-left bg-slate-900/45 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-5"
        >
          <h2 id="platform-steps" className="text-base sm:text-xl font-bold text-white">
            {page.howToTitle}
          </h2>
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {page.steps.map((s, idx) => (
              <li
                key={s.title}
                className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800/80 space-y-1.5"
              >
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-blue-400">
                  Step {idx + 1}
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-white">{s.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQs */}
        <section aria-labelledby="platform-faq" className="text-left space-y-3.5">
          <h2 id="platform-faq" className="text-base sm:text-xl font-bold text-white px-1">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {page.faqs.map((faq) => (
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

        {/* Other Video Downloaders & SafeLink Tools */}
        <section className="text-left bg-slate-900/40 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold text-white">
              More Free Video Downloaders &amp; SafeLink Tools
            </h2>
            <div className="flex gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Facebook-Safe Shortener</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
            {VIDEO_PLATFORM_PAGES.map((vp) => (
              <Link
                key={vp.slug}
                href={`/video-downloader/${vp.slug}`}
                className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 hover:border-blue-500/45 transition-colors flex flex-col justify-between"
              >
                <span className="text-xs font-bold text-white">{vp.navLabel}</span>
                <span className="text-[11px] text-slate-400 mt-0.5">{vp.badge}</span>
              </Link>
            ))}
          </div>

          <div className="pt-1">
            <Link
              href="/pdf-converter"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 hover:text-rose-200"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Need PDF Tools? Compress PDF Under 100KB &amp; Merge PDF Free &rarr;</span>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-8 px-3.5 sm:px-6 text-xs text-slate-400">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
          <p className="text-slate-400">
            &copy; {new Date().getFullYear()} {SITE_NAME}. Support:{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-indigo-400 hover:underline">
              {SUPPORT_EMAIL}
            </a>
          </p>
          <SocialLinks iconSize="sm" />
        </div>
      </footer>
    </div>
  );
}
