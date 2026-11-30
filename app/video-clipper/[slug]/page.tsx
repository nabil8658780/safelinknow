import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import AuthControl from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import VideoClipperStudio from '@/components/VideoClipperStudio';
import SocialLinks from '@/components/SocialLinks';
import {
  CLIPPER_SEO_PAGES,
  getClipperSeoPageBySlug,
} from '@/lib/clipperSeoPages';
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from '@/lib/seo';
import { ChevronRight, Scissors, Sparkles } from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CLIPPER_SEO_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getClipperSeoPageBySlug(slug);
  if (!page) return {};

  const canonicalUrl = `${SITE_URL}/video-clipper/${page.slug}`;
  return {
    title: {
      absolute: page.metaTitle,
    },
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: {
      canonical: `/video-clipper/${page.slug}`,
    },
    openGraph: {
      title: page.metaTitle,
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

export default async function ClipperSubSeoPage({ params }: PageProps) {
  const { slug } = await params;
  const page = getClipperSeoPageBySlug(slug);
  if (!page) notFound();

  const canonicalUrl = `${SITE_URL}/video-clipper/${page.slug}`;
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
            name: 'AI Video Clipper',
            item: `${SITE_URL}/video-clipper`,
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
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Mobile-Safe Sticky Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md sticky top-0 z-40">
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

        {/* Horizontal Clipper Sub-Bar */}
        <div className="border-t border-slate-800/60 bg-slate-900/50">
          <div className="max-w-6xl mx-auto px-2.5 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <Link
              href="/video-clipper"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors inline-flex items-center gap-1.5"
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>AI Clipper Studio</span>
            </Link>
            {CLIPPER_SEO_PAGES.map((cp) => {
              const active = cp.slug === page.slug;
              return (
                <Link
                  key={cp.slug}
                  href={`/video-clipper/${cp.slug}`}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                    active
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                      : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {cp.navLabel}
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-4 sm:pt-8 pb-12 sm:pb-16 space-y-8 sm:space-y-12">
        <section className="text-center space-y-2.5 px-1">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-400"
          >
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <Link href="/video-clipper" className="hover:text-white transition-colors">
              AI Video Clipper
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-amber-400 font-semibold">{page.navLabel}</span>
          </nav>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[11px] sm:text-xs font-bold uppercase tracking-wider max-w-full">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{page.badge}</span>
          </div>

          <h1 className="text-xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight max-w-3xl mx-auto">
            {page.h1}
          </h1>

          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {page.subtitle}
          </p>
        </section>

        {/* Live AI Video Clipper Studio with pre-configured focus */}
        <VideoClipperStudio
          defaultAiFocus={page.defaultAiFocus}
          headingTitle={page.studioHeading}
        />

        {/* Step-by-Step HowTo */}
        <section className="bg-slate-900/45 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-4 sm:p-8 space-y-5">
          <h2 className="text-base sm:text-xl font-bold text-white">{page.howToTitle}</h2>
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            {page.steps.map((s, idx) => (
              <li
                key={s.title}
                className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800/80 space-y-1.5"
              >
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  Step {idx + 1}
                </span>
                <h3 className="font-semibold text-white">{s.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{s.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQs */}
        <section className="space-y-4">
          <h2 className="text-base sm:text-xl font-bold text-white">
            Frequently Asked Questions — {page.navLabel}
          </h2>
          <div className="space-y-3">
            {page.faqs.map((item) => (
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
              {SITE_NAME} &mdash; {page.navLabel}
            </p>
            <p className="text-slate-500">
              Support:{' '}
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
            <Link href="/video-clipper" className="text-amber-300 hover:text-amber-200 font-medium transition-colors">
              AI Video Clipper
            </Link>
            <Link href="/video-downloader" className="text-blue-300 hover:text-blue-200 font-medium transition-colors">
              Video Downloader
            </Link>
            <Link href="/pdf-converter" className="text-rose-300 hover:text-rose-200 font-medium transition-colors">
              PDF Converter
            </Link>
            <Link href="/blog" className="text-indigo-300 hover:text-indigo-200 font-medium transition-colors">
              Guides
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
