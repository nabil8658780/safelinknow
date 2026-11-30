import Link from 'next/link';
import { PDF_SEO_CONTENT, PDF_TOOLS_SEO_DIRECTORY, PdfSeoToolId } from '@/lib/pdf/seoContent';
import { SITE_NAME, SITE_URL } from '@/lib/seo';
import { ArrowRight, Link2, Sparkles } from 'lucide-react';

interface PdfToolSeoSectionProps {
  toolId: PdfSeoToolId;
}

export function PdfToolSeoSection({ toolId }: PdfToolSeoSectionProps) {
  const data = PDF_SEO_CONTENT[toolId];
  const canonicalUrl = `${SITE_URL}${data.path}`;

  const breadcrumbItems =
    toolId === 'hub'
      ? [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'PDF Converter', item: canonicalUrl },
        ]
      : [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'PDF Converter',
            item: `${SITE_URL}/pdf-converter`,
          },
          { '@type': 'ListItem', position: 3, name: data.shortTitle, item: canonicalUrl },
        ];

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: breadcrumbItems,
      },
      ...(toolId !== 'hub'
        ? [
            {
              '@type': 'SoftwareApplication',
              '@id': `${canonicalUrl}#app`,
              name: `${SITE_NAME} ${data.shortTitle}`,
              url: canonicalUrl,
              applicationCategory: 'UtilitiesApplication',
              operatingSystem: 'All',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD',
              },
              description: data.summary,
            },
          ]
        : []),
      {
        '@type': 'HowTo',
        '@id': `${canonicalUrl}#howto`,
        name: data.stepsTitle,
        description: data.summary,
        step: data.steps.map((step, index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          name: step.title,
          text: step.desc,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: data.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  const otherTools = PDF_TOOLS_SEO_DIRECTORY.filter((t) => t.id !== toolId);

  return (
    <div className="max-w-4xl mx-auto mt-12 sm:mt-16 space-y-8 text-left">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaGraph) }}
      />

      {/* How It Works */}
      <section
        aria-labelledby={`steps-${toolId}`}
        className="bg-slate-900/50 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-5"
      >
        <div>
          <h2 id={`steps-${toolId}`} className="text-base sm:text-xl font-bold text-white">
            {data.stepsTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
            {data.summary}
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
          {data.steps.map((step, index) => (
            <li
              key={step.title}
              className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5"
            >
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-rose-400">
                Step {index + 1}
              </span>
              <h3 className="font-semibold text-white">{step.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Frequently Asked Questions */}
      <section aria-labelledby={`faq-${toolId}`} className="space-y-3">
        <h2 id={`faq-${toolId}`} className="text-base sm:text-xl font-bold text-white px-1">
          Frequently Asked Questions &mdash; {data.shortTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {data.faqs.map((item) => (
            <article
              key={item.question}
              className="p-4 sm:p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-1.5"
            >
              <h3 className="text-xs sm:text-sm font-semibold text-white">{item.question}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.answer}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Internal Cross-Linking Grid to Other PDF Tools & Main Shortener */}
      <section
        aria-label="Explore More SafeLinkNow Tools"
        className="bg-slate-900/40 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Explore More Free SafeLinkNow Tools</span>
          </h2>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Open SafeLinkNow URL Shortener</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {toolId !== 'hub' && (
            <Link
              href="/pdf-converter"
              className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 transition-colors flex flex-col justify-between"
            >
              <span className="text-xs font-bold text-indigo-300">All 7 PDF Tools Hub</span>
              <span className="text-[11px] text-slate-400 mt-0.5">
                Browse every PDF converter &amp; utility
              </span>
            </Link>
          )}
          {otherTools.map((t) => (
            <Link
              key={t.path}
              href={t.path}
              className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-rose-500/40 transition-colors flex flex-col justify-between"
            >
              <span className="text-xs font-bold text-white">{t.title}</span>
              <span className="text-[11px] text-slate-400 mt-0.5">{t.tagline}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
