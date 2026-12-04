import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import BrandLogo from '@/components/BrandLogo';
import SocialLinks from '@/components/SocialLinks';
import { SUPPORT_EMAIL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'About Us | SafeLinkNow',
  description: 'Learn about SafeLinkNow mission to protect links from crawler bans, phishing attacks, and unstable redirects with branded gateway technology.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <BrandLogo size="sm" />
          </Link>
          <Link href="/" className="text-sm font-medium text-slate-400 hover:text-white transition">
            &larr; Back to Home
          </Link>
        </div>

        <article className="prose prose-invert max-w-none space-y-6">
          <h1 className="text-3xl font-extrabold text-white">About SafeLinkNow</h1>
          <p className="text-sm text-slate-400">Pioneering Secure, Ban-Resistant Link Distribution</p>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">Our Mission</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              SafeLinkNow was engineered to solve one of the most frustrating challenges facing modern content creators, affiliate publishers, digital agencies, and everyday internet users: unpredictable link bans, shadow-blocks, and cloaking penalties enforced by major social media platforms such as Facebook, Twitter/X, and Telegram. When standard shorteners trigger aggressive algorithmic scrapers with multi-hop hops or dynamic redirects, legitimate campaigns suffer collateral damage. SafeLinkNow bridges this gap by offering a hardened, compliant gateway infrastructure that keeps links alive and trustworthy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">How Our Technology Works</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              Unlike legacy URL shorteners that blindly bounce traffic through arbitrary 301/302 sequences, SafeLinkNow operates an intelligent multi-layer verification proxy. Whenever verified social media scrapers (like FacebookExternalHit or Googlebot) inspect a SafeLinkNow address, our Edge servers instantly serve a static, branded 200 OK OpenGraph page featuring high-resolution 1200x630 cards and strict noindex directives. Scrapers receive exactly what they need without triggering anti-cloaking algorithms.
            </p>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              When genuine human visitors click your link, our system provides a safe gateway experience with real-time destination health checks, threat intelligence verification against malware databases, and seamless routing.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">Enterprise Reliability on Global Edge</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              Built on serverless edge computing and fault-tolerant serverless Postgres, SafeLinkNow delivers sub-100ms response latencies worldwide. Whether you manage ten high-traffic marketing links or thousands of individual campaigns, our architecture scales effortlessly while maintaining zero downtime.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">Get in Touch</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              We love hearing from our community. For feedback, business collaborations, or security reports, feel free to reach our team at{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-indigo-400 font-semibold underline hover:text-indigo-300">
                {SUPPORT_EMAIL}
              </a>
              {' '}or visit the founder&apos;s portfolio at{' '}
              <a href="/nabil-rahman" className="text-violet-400 font-semibold underline hover:text-violet-300">
                Nabil Rahman — Developer Portfolio
              </a>.
            </p>
            <div className="pt-2">
              <span className="text-xs text-slate-400 uppercase font-semibold block mb-3">Connect With Us</span>
              <SocialLinks iconSize="md" showLabels className="flex-wrap" />
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
