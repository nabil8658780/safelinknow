import type { Metadata } from 'next';
import HomeGateway from '@/components/HomeGateway';
import { HOME_FAQS, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: {
    absolute: SITE_TITLE,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
};

const homeHowToSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      '@id': `${SITE_URL}/#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_URL,
        },
      ],
    },
    {
      '@type': 'HowTo',
      '@id': `${SITE_URL}/#howto`,
      name: 'How SafeLinkNow Works',
      description:
        'Shorten any URL, share it as a link or QR code, and count clicks.',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Set Your Destination',
          text: 'Paste any link and get your own short URL without creating an account.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Share Link or QR Code',
          text: 'Share your short link or its QR code anywhere.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Direct Redirect & Click Count',
          text: 'Visitors go straight to your page. Known bots are left out of the click count.',
        },
      ],
    },
  ],
};

export default function HomePage() {
  return (
    <HomeGateway>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeHowToSchema) }}
      />
      {/* Semantic How It Works Section */}
      <section
        aria-labelledby="how-safelink-works"
        className="max-w-4xl mx-auto mt-10 sm:mt-16 text-left bg-slate-900/40 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-5"
      >
        <div>
          <h2 id="how-safelink-works" className="text-base sm:text-xl font-bold text-white">
            How SafeLinkNow Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
            For creators, communities, and teams who want a short link that opens without extra steps.
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
          <li className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-400">
              Step 1
            </span>
            <h3 className="font-semibold text-white">Set Your Destination</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Paste any link and get your own short URL without creating an account.
            </p>
          </li>
          <li className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-400">
              Step 2
            </span>
            <h3 className="font-semibold text-white">Share Link or QR Code</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Share your short link or its QR code anywhere.
            </p>
          </li>
          <li className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-400">
              Step 3
            </span>
            <h3 className="font-semibold text-white">Direct Redirect &amp; Click Count</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Visitors go straight to your page. Known bots are left out of the click count.
            </p>
          </li>
        </ol>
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
