import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import AuthControl from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import SocialLinks from '@/components/SocialLinks';
import {
  getAllPublishedBlogPostsAsync,
  getPublishedBlogPostBySlugAsync,
} from '@/lib/autoBlogDb';
import { getPublishedBlogPosts } from '@/lib/blog';
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from '@/lib/seo';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 900;
export const dynamicParams = true;

export function generateStaticParams() {
  return getPublishedBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlugAsync(slug);
  if (!post) {
    return { title: 'Guide Not Found' };
  }

  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const ogImageUrl = post.featuredImage
    ? post.featuredImage.url.startsWith('http')
      ? post.featuredImage.url
      : `${SITE_URL}${post.featuredImage.url}`
    : post.category === 'Developer Portfolio'
      ? `${SITE_URL}/nabil-rahman/images/nabil-rahman-developer-dhaka.jpg`
      : undefined;

  return {
    title: post.metaTitle,
    description: post.description,
    keywords: post.keywords,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: 'article',
      title: post.metaTitle,
      description: post.description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      ...(ogImageUrl
        ? {
            images: [
              {
                url: ogImageUrl,
                alt:
                  post.featuredImage?.alt ||
                  'Nabil Rahman — App & Web Developer in Barishal, Bangladesh',
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: post.metaTitle,
      description: post.description,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  };
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlugAsync(slug);

  if (!post) {
    notFound();
  }

  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const publishedPosts = await getAllPublishedBlogPostsAsync();
  const relatedPosts = [
    ...publishedPosts.filter((p) => p.slug !== post.slug && p.category === post.category),
    ...publishedPosts.filter((p) => p.slug !== post.slug && p.category !== post.category),
  ].slice(0, 4);

  const isPortfolioPost = post.category === 'Developer Portfolio';
  const isNativeAnchorCta =
    post.ctaHref.startsWith('/nabil-rahman') || post.ctaHref.startsWith('http');
  const articleImageUrl = post.featuredImage
    ? post.featuredImage.url.startsWith('http')
      ? post.featuredImage.url
      : `${SITE_URL}${post.featuredImage.url}`
    : isPortfolioPost
      ? `${SITE_URL}/nabil-rahman/images/nabil-rahman-developer-dhaka.jpg`
      : undefined;

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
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
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: canonicalUrl,
          },
        ],
      },
      {
        '@type': 'Article',
        '@id': `${canonicalUrl}#article`,
        headline: post.title,
        description: post.description,
        keywords: post.keywords.join(', '),
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        mainEntityOfPage: canonicalUrl,
        ...(articleImageUrl ? { image: [articleImageUrl] } : {}),
        ...(isPortfolioPost
          ? {
              about: {
                '@id': `${SITE_URL}/nabil-rahman#person`,
              },
            }
          : {}),
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/nabil-rahman#person`,
          name: 'Nabil Rahman',
          jobTitle: 'App & Web Developer',
          url: `${SITE_URL}/nabil-rahman`,
          image: `${SITE_URL}/nabil-rahman/images/nabil-rahman-developer-dhaka.jpg`,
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
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: SITE_URL,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/icon-512x512.png`,
          },
        },
      },
      {
        '@type': 'HowTo',
        '@id': `${canonicalUrl}#howto`,
        name: post.howToTitle,
        description: post.description,
        step: post.steps.map((s, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: s.title,
          text: s.description,
          url: `${canonicalUrl}#step-${idx + 1}`,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: post.faqs.map((f) => ({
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

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2">
          <Link href="/" className="hover:opacity-90 transition-opacity min-w-0 flex-shrink">
            <BrandLogo size="sm" subtitle="Guides" />
          </Link>
          <div className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
            <ThemeToggle />
            <AuthControl />
            <UpcomingToolsMenu />
          </div>
        </div>
      </header>

      {/* Main Article */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3.5 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Visible Semantic Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400"
        >
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <Link href="/blog" className="hover:text-white transition-colors">
            Guides
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-indigo-400 font-medium line-clamp-1">{post.title}</span>
        </nav>

        <article className="space-y-8">
          {/* Article Header */}
          <header className="bg-slate-900/50 border border-slate-800/80 rounded-3xl p-6 sm:p-9 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="px-2.5 py-1 rounded-full font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                {post.readTime}
              </span>
              <span className="text-slate-500">Updated {post.updatedAt}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              {post.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {post.description}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {isNativeAnchorCta ? (
                <a
                  href={post.ctaHref}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/20 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{post.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              ) : (
                <Link
                  href={post.ctaHref}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/20 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{post.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              {isPortfolioPost && (
                <a
                  href="https://wa.me/8801634102999"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs sm:text-sm font-bold transition-all"
                >
                  <span>WhatsApp Nabil (+880 1634-102999)</span>
                </a>
              )}
            </div>

            {post.featuredImage && (
              <figure className="pt-3">
                <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-950/60 flex flex-col sm:flex-row items-center gap-4 p-4">
                  <img
                    src={post.featuredImage.url}
                    alt={post.featuredImage.alt}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover object-top border border-indigo-500/30 flex-shrink-0"
                    loading="eager"
                  />
                  <figcaption className="text-xs sm:text-sm text-slate-300 leading-relaxed space-y-1">
                    <p className="font-bold text-white">{post.featuredImage.alt}</p>
                    {post.featuredImage.caption && (
                      <p className="text-slate-400 text-xs">{post.featuredImage.caption}</p>
                    )}
                    <a
                      href="/nabil-rahman"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 pt-0.5"
                    >
                      <span>Explore Official Portfolio (safelinknow.xyz/nabil-rahman)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </figcaption>
                </div>
              </figure>
            )}
          </header>

          {/* Step-by-Step HowTo Section */}
          <section
            aria-labelledby="howto-heading"
            className="bg-slate-900/45 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-5"
          >
            <h2 id="howto-heading" className="text-lg sm:text-2xl font-bold text-white">
              {post.howToTitle}
            </h2>
            <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {post.steps.map((step, index) => (
                <li
                  key={step.title}
                  id={`step-${index + 1}`}
                  className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800/80 space-y-1.5"
                >
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                    Step {index + 1}
                  </span>
                  <h3 className="text-sm font-bold text-white">{step.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Deep-Dive Content Sections */}
          {post.sections.map((sec) => (
            <section
              key={sec.heading}
              className="bg-slate-900/35 border border-slate-800/70 rounded-3xl p-6 sm:p-8 space-y-4"
            >
              <h2 className="text-lg sm:text-2xl font-bold text-white">{sec.heading}</h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {p}
                </p>
              ))}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-2 pt-2">
                  {sec.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Article FAQs */}
          <section aria-labelledby="post-faq-heading" className="space-y-4">
            <h2 id="post-faq-heading" className="text-lg sm:text-2xl font-bold text-white px-1">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {post.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-1.5"
                >
                  <h3 className="text-sm sm:text-base font-bold text-white">{faq.question}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom CTA Banner */}
          <section className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-emerald-950/60 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base sm:text-xl font-bold text-white">
                {isPortfolioPost
                  ? 'Need a fast web app, mobile app, automation, or SEO system?'
                  : 'Ready to try it right now for free?'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                {isPortfolioPost
                  ? 'Work directly with Nabil Rahman (Barishal Sadar & Dhaka, Bangladesh) — 7+ years experience & 10+ live platforms.'
                  : '100% free online on SafeLinkNow — no watermarks or forced sign-ups.'}
              </p>
            </div>
            {isNativeAnchorCta ? (
              <a
                href={post.ctaHref}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-extrabold whitespace-nowrap transition-colors"
              >
                <span>{post.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            ) : (
              <Link
                href={post.ctaHref}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-extrabold whitespace-nowrap transition-colors"
              >
                <span>{post.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </section>

          {/* Author Bio Box (SEO & AI Entity Attribution) */}
          <section
            aria-label="About the Author"
            className="p-5 sm:p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center gap-4"
          >
            <img
              src="/nabil-rahman/images/nabil-rahman-developer-dhaka.jpg"
              alt="Nabil Rahman — App & Web Developer"
              className="w-14 h-14 rounded-2xl object-cover object-top border border-indigo-500/40 flex-shrink-0"
              loading="lazy"
            />
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Written by Founder &amp; Developer
              </p>
              <h3 className="text-sm sm:text-base font-bold text-white">
                <a href="/nabil-rahman" className="hover:text-indigo-300 transition-colors">
                  Nabil Rahman
                </a>{' '}
                <span className="text-slate-400 font-medium text-xs sm:text-sm">
                  — App &amp; Web Developer (Barishal, Bangladesh)
                </span>
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Creator of SafeLinkNow with 7+ years of experience in Web &amp; Mobile App Development, Software &amp; n8n Automation, SEO, and Paid Ads.
              </p>
            </div>
            <a
              href="/nabil-rahman"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/35 text-indigo-300 text-xs font-bold whitespace-nowrap transition-colors"
            >
              <span>View Portfolio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </section>
        </article>

        {/* Related Guides */}
        <section aria-labelledby="related-guides" className="pt-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="related-guides" className="text-base sm:text-xl font-bold text-white">
              More Helpful Guides
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Guides</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {relatedPosts.map((rel) => (
              <Link
                key={rel.slug}
                href={`/blog/${rel.slug}`}
                className="p-4 rounded-2xl bg-slate-900/45 hover:bg-slate-900/80 border border-slate-800/80 hover:border-indigo-500/40 transition-all space-y-1.5"
              >
                <span className="text-[11px] font-semibold text-emerald-400">{rel.category}</span>
                <h3 className="text-xs sm:text-sm font-bold text-white leading-snug">
                  {rel.title}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-8 px-3.5 sm:px-6 text-xs text-slate-400">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
          <p className="text-slate-400">
            &copy; {new Date().getFullYear()} {SITE_NAME}. Contact:{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-indigo-400 hover:underline">
              {SUPPORT_EMAIL}
            </a>
          </p>
          <div className="flex items-center gap-3">
            <SocialLinks iconSize="sm" />
          </div>
        </div>
      </footer>
    </div>
  );
}
