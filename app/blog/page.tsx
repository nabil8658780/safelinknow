import type { Metadata } from 'next';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import AuthControl from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import SocialLinks from '@/components/SocialLinks';
import { getAllPublishedBlogPostsAsync } from '@/lib/autoBlogDb';
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from '@/lib/seo';
import { ArrowRight, BookOpen, Clock, ChevronRight, FileText, Link2, UserCheck } from 'lucide-react';

export const revalidate = 900;

export const metadata: Metadata = {
  title: 'SEO Guides, Link Security & Free PDF Tutorials',
  description:
    'Step-by-step tutorials and guides on Facebook-safe URL shortening, anti-bypass link protection, QR code tracking, and compressing, merging, or locking PDFs free online.',
  keywords: [
    'url shortener guides',
    'facebook safe short link tutorial',
    'compress pdf under 100kb guide',
    'merge pdf tutorial',
    'anti bypass link security',
    'SafeLinkNow blog',
  ],
  alternates: {
    canonical: '/blog',
  },
  openGraph: {
    title: `Guides & Tutorials — Link Security & Free PDF Tools | ${SITE_NAME}`,
    description:
      'Practical tutorials for sharing ban-resistant short links, tracking QR codes, and optimizing PDF files online for free.',
    url: `${SITE_URL}/blog`,
    type: 'website',
  },
};

export default async function BlogIndexPage() {
  const publishedPosts = await getAllPublishedBlogPostsAsync();

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE_URL}/blog#breadcrumb`,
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
            name: 'Guides & Blog',
            item: `${SITE_URL}/blog`,
          },
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/blog#collection`,
        name: `${SITE_NAME} Guides & Tutorials`,
        url: `${SITE_URL}/blog`,
        description:
          'Actionable guides on social-safe short links, anti-bypass gateways, dynamic QR codes, and free online PDF conversion.',
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: publishedPosts.map((post, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${SITE_URL}/blog/${post.slug}`,
            name: post.title,
          })),
        },
      },
    ],
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2">
          <Link href="/" className="hover:opacity-90 transition-opacity min-w-0 flex-shrink">
            <BrandLogo size="sm" subtitle="Guides & Tutorials" />
          </Link>
          <div className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
            <ThemeToggle />
            <AuthControl />
            <UpcomingToolsMenu />
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3.5 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Visible Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-400">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-indigo-400 font-semibold">Guides &amp; Tutorials</span>
        </nav>

        {/* Hero */}
        <section className="bg-slate-900/50 border border-slate-800/80 rounded-3xl p-6 sm:p-9 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>SafeLinkNow Knowledge Hub &bull; {publishedPosts.length} Guides</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Link Protection, QR Growth &amp; Free PDF Guides
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-3xl leading-relaxed">
            Practical tutorials to help you share short links safely on social media, filter out scraper bots, and compress, merge, convert, or encrypt PDF files in seconds.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Open URL Shortener</span>
            </Link>
            <Link
              href="/pdf-converter"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-bold transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Explore All 7 PDF Tools</span>
            </Link>
            <a
              href="/nabil-rahman"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-xs font-bold transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Nabil Rahman Portfolio</span>
            </a>
          </div>
        </section>

        {/* Articles Grid */}
        <section aria-label="All Guides" className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {publishedPosts.map((post) => (
            <article
              key={post.slug}
              className="group bg-slate-900/45 hover:bg-slate-900/80 border border-slate-800/80 hover:border-indigo-500/45 rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Clock className="w-3 h-3" />
                    {post.readTime}
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-bold text-white group-hover:text-indigo-300 transition-colors leading-snug">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>

                {post.featuredImage && (
                  <Link href={`/blog/${post.slug}`} className="block pt-1">
                    <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <img
                        src={post.featuredImage.url}
                        alt={post.featuredImage.alt}
                        className="w-12 h-12 rounded-lg object-cover object-top flex-shrink-0"
                        loading="lazy"
                      />
                      <span className="text-[11px] text-slate-400 line-clamp-2">
                        {post.featuredImage.alt}
                      </span>
                    </div>
                  </Link>
                )}

                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {post.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/70 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">{post.publishedAt}</span>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 group-hover:text-indigo-300"
                >
                  <span>Read Full Guide</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-8 px-3.5 sm:px-6 text-xs text-slate-400">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="text-center md:text-left space-y-1.5">
            <p className="font-semibold text-slate-300">
              {SITE_NAME} &mdash; Verified URL Shortener &amp; Free PDF Toolkit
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
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <Link href="/pdf-converter" className="hover:text-white">
              PDF Converter
            </Link>
            <Link href="/blog" className="text-indigo-400 font-semibold">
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
