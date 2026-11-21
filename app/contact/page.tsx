import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import SocialLinks from '@/components/SocialLinks';
import { SUPPORT_EMAIL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Contact Us | SafeLink',
  description: 'Get in touch with SafeLink team for customer support, abuse reports, enterprise integration, or technical help.',
};

export default function ContactPage() {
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
          <h1 className="text-3xl font-extrabold text-white">Contact SafeLink Team</h1>
          <p className="text-sm text-slate-400">We are here to assist with link safety, abuse reports, and technical inquiries.</p>

          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 my-6">
            <h2 className="text-xl font-bold text-white">Direct Email Support</h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Our support team monitors incoming communications around the clock. Whether you are encountering an issue with social media previews, need assistance configuring custom short link slugs, or have identified an urgent security threat, please reach out via our official support inbox:
            </p>
            <div className="p-4 bg-slate-950 rounded-xl border border-indigo-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs text-slate-400 uppercase font-semibold block">Official Support Email</span>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="text-lg font-mono font-bold text-indigo-400 hover:text-indigo-300 underline"
                >
                  {SUPPORT_EMAIL}
                </a>
              </div>
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=SafeLink%20Inquiry`}
                className="inline-flex items-center justify-center px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg text-sm transition"
              >
                Send Email &rarr;
              </a>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <span className="text-xs text-slate-400 uppercase font-semibold block mb-3">Official Social Media Channels</span>
              <SocialLinks iconSize="md" showLabels className="flex-wrap" />
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">Reporting Phishing or Malicious Links</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              SafeLink strictly enforces a zero-tolerance policy against malicious activities. If you encounter any SafeLink URL that directs to phishing, deceptive download prompts, financial scams, or malware distribution, please report the full URL to{' '}
              <a href={`mailto:${SUPPORT_EMAIL}?subject=Urgent%20Abuse%20Report`} className="text-indigo-400 font-semibold underline">
                {SUPPORT_EMAIL}
              </a>{' '}
              with &quot;Abuse Report&quot; in the subject line. Our automated Trust &amp; Safety team verifies reports rapidly, and confirmed abusive links are permanently deactivated within minutes to safeguard the web.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">Response Times</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              For security and abuse notifications, our automated and engineer review responds 24/7. Standard inquiries, general feedback, and enterprise inquiries receive detailed responses within 1 to 2 business days.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
