import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | SafeLink',
  description: 'Learn how SafeLink handles user data, link telemetry, privacy protections, and our commitment to no invasive tracking.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
          <Link href="/" className="text-xl font-bold tracking-tight text-white hover:text-indigo-400 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-sm">SL</span>
            SafeLink
          </Link>
          <Link href="/" className="text-sm font-medium text-slate-400 hover:text-white transition">
            &larr; Back to Home
          </Link>
        </div>

        <article className="prose prose-invert max-w-none space-y-6">
          <h1 className="text-3xl font-extrabold text-white">Privacy Policy</h1>
          <p className="text-sm text-slate-400">Effective Date: November 17, 2026</p>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">1. Overview and Core Philosophy</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              At SafeLink (accessible via safelinknow.xyz), your privacy and digital security are our paramount priorities. We built our URL gateway infrastructure specifically to shield internet users from deceptive redirects, malicious phishing campaigns, intrusive surveillance cookies, and unexpected destination changes. We do not sell, rent, monetize, or harvest personal identifiable information. Our systems are purposefully designed with data minimization in mind: we process only the strictly necessary parameters needed to validate destination integrity, mitigate abusive traffic, and securely forward requests.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">2. Information We Process</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              When you create or access a link through SafeLink, our servers inspect essential network metadata. This includes transient IP addresses used strictly for rate-limiting (enforcing our standard limit of 20 link creations per hour per IP) and preventing denial-of-service or bot spam attacks. We also inspect HTTP User-Agent strings exclusively to distinguish social media preview crawlers (such as Facebook, Twitter, and Telegram) from human visitors so that proper OpenGraph metadata can be delivered without exposing users to broken redirects.
            </p>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              We utilize Cloudflare Turnstile to verify human requests without tracking user behavior across independent websites. Turnstile does not read user cookies, install cross-site advertising identifiers, or store persistent tracking profiles.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">3. Safe Browsing and Threat Scanning</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              Every target destination submitted to our platform is analyzed using the Google Safe Browsing Lookup API and internal security rules. URLs identified as associated with malware distributions, deceptive social engineering, harmful downloads, or shortener-in-shortener loops are immediately blocked. Destination URLs submitted by users are stored securely in our database solely to facilitate redirection and automated health verification.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">4. Retention and Automated Deletion</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              We perform automated daily maintenance to reduce residual data footprint. Temporary rate-limit buckets are cleared periodically, and shortened links that receive zero click events over a consecutive 30-day period are soft-deleted by our automated cleanup system.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">5. Contact Information</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              If you have any questions, concerns, or requests regarding this Privacy Policy or wish to report an abusive link, please contact our dedicated security team at{' '}
              <a href="mailto:nabil780295@gmail.com" className="text-indigo-400 font-semibold underline hover:text-indigo-300">
                nabil780295@gmail.com
              </a>.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
