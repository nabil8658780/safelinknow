import type { Metadata } from 'next';
import Link from 'next/link';
import HomeGateway from '@/components/HomeGateway';
import { PDF_TOOLS_SEO_DIRECTORY } from '@/lib/pdf/seoContent';
import { HOME_FAQS, SITE_DESCRIPTION, SITE_TITLE } from '@/lib/seo';

export const metadata: Metadata = {
  title: {
    absolute: SITE_TITLE,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
};

export default function HomePage() {
  return (
    <HomeGateway>
      {/* Semantic How It Works Section */}
      <section
        aria-labelledby="how-safelink-works"
        className="max-w-4xl mx-auto mt-10 sm:mt-16 text-left bg-slate-900/40 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-5"
      >
        <div>
          <h2 id="how-safelink-works" className="text-base sm:text-xl font-bold text-white">
            How SafeLink Permanent URL Protection Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
            Built for creators, communities, and teams who need one reliable public link that stays active even when the destination URL changes.
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
          <li className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-400">
              Step 1
            </span>
            <h3 className="font-semibold text-white">Set Your Destination</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Paste any HTTPS link and save it to your single fixed SafeLink URL without creating an account.
            </p>
          </li>
          <li className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-400">
              Step 2
            </span>
            <h3 className="font-semibold text-white">Share Link or QR Code</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Distribute your permanent short link or QR code everywhere—update the destination later anytime.
            </p>
          </li>
          <li className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-400">
              Step 3
            </span>
            <h3 className="font-semibold text-white">Verified Redirect &amp; Analytics</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Bots and scrapers are filtered out automatically while genuine visitors pass the countdown and increment live clicks.
            </p>
          </li>
        </ol>
      </section>

      {/* Crawlable Internal SEO Links for PDF Converter Suite */}
      <section
        aria-labelledby="pdf-suite-heading"
        className="max-w-4xl mx-auto mt-6 sm:mt-8 text-left bg-slate-900/40 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-7 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 id="pdf-suite-heading" className="text-base sm:text-xl font-bold text-white">
              Free Online PDF Converter &amp; Document Tools
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Compress, merge, split, convert JPG to PDF, or lock documents right on SafeLink with zero sign-up.
            </p>
          </div>
          <Link
            href="/pdf-converter"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-bold whitespace-nowrap transition-colors"
          >
            Open All PDF Tools &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <Link
            href="/pdf-converter"
            className="p-3.5 rounded-xl bg-slate-950/70 border border-emerald-500/25 hover:border-emerald-400/60 transition-colors flex flex-col justify-between"
          >
            <span className="text-xs font-bold text-emerald-300">PDF Converter Hub</span>
            <span className="text-[11px] text-slate-400 mt-1 leading-snug">
              All 7 free online PDF tools in one place
            </span>
          </Link>
          {PDF_TOOLS_SEO_DIRECTORY.map((tool) => (
            <Link
              key={tool.id}
              href={tool.path}
              className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-indigo-500/50 transition-colors flex flex-col justify-between"
            >
              <span className="text-xs font-bold text-white">{tool.title}</span>
              <span className="text-[11px] text-slate-400 mt-1 leading-snug">{tool.tagline}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Semantic FAQ Section matching JSON-LD FAQPage */}
      <section
        aria-labelledby="faq-heading"
        className="max-w-4xl mx-auto mt-6 sm:mt-8 text-left space-y-3"
      >
        <h2 id="faq-heading" className="text-base sm:text-xl font-bold text-white px-1">
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {HOME_FAQS.map((item) => (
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
    </HomeGateway>
  );
}
