import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service | SafeLink',
  description: 'Read the terms of service governing usage of SafeLink secure URL shortener and redirect gateway.',
};

export default function TermsOfServicePage() {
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
          <h1 className="text-3xl font-extrabold text-white">Terms of Service</h1>
          <p className="text-sm text-slate-400">Last Revised: November 17, 2026</p>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">1. Acceptance of Terms</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              By accessing, browsing, generating links with, or traversing redirects via SafeLink (safelinknow.xyz), you explicitly acknowledge and agree to be legally bound by these Terms of Service. If you disagree with any portion of these provisions, you must immediately discontinue using our services. SafeLink reserves the right to revise or update these terms at any time without prior individual notice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">2. Acceptable Use and Absolute Prohibitions</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              SafeLink provides a high-reputation, hardened gateway intended strictly for legitimate link sharing, professional marketing, and verified social distribution. You are expressly prohibited from using SafeLink to shorten, conceal, distribute, or facilitate access to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-slate-300 text-sm sm:text-base">
              <li>Malware, ransomware, spyware, Trojans, keyloggers, or unauthorized executables.</li>
              <li>Phishing schemes, credential harvesting interfaces, or deceptive brand impersonations.</li>
              <li>Recursive or nested URL shorteners (shortener-in-shortener chains).</li>
              <li>Non-standard protocols such as javascript: or data: URIs, or IP-literal hosts.</li>
              <li>Harmful, defamatory, fraudulent, or harassing content violating local or international regulations.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">3. Automated Monitoring and Termination</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              We employ real-time automated safety evaluations, including Google Safe Browsing and live server health checks. SafeLink reserves the unconditioned authority to immediately invalidate, deactivate, or blacklist any generated link, IP address, or user session found violating these safety standards. Links pointing to offline or dead destinations will be halted and replaced with an inactive gateway notice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">4. Limitation of Liability and Disclaimers</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              SafeLink is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis without warranties of any kind, whether express or implied. Under no circumstances shall SafeLink or its operators be liable for indirect, punitive, or consequential damages resulting from third-party destination content or temporary downtime.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">5. Contact and Inquiries</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              For legal notifications, compliance questions, or trademark inquiries, please reach out directly to{' '}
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
