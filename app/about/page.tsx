import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import BrandLogo from '@/components/BrandLogo';
import SocialLinks from '@/components/SocialLinks';
import { SUPPORT_EMAIL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'About Us | SafeLinkNow',
  description: 'SafeLinkNow is a free URL shortener with direct redirects, QR codes, and click counts.',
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
          <p className="text-sm text-slate-400">Short links that go straight to your page</p>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">Our Mission</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              SafeLinkNow makes long links short and easy to share. You paste a link, get a short one, and see how many people opened it. No account is needed.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">How It Works</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              A short link redirects straight to its destination. People, search engines, and social media crawlers all get the same response, so previews come from the real page.
            </p>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              New links are checked before they are created, and links that break our rules are turned off. The person who creates a link can also choose to show a 5-second countdown page first.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-200">Get in Touch</h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              We love hearing from our community. For feedback, business collaborations, or security reports, feel free to reach our team at{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-indigo-400 font-semibold underline hover:text-indigo-300">
                {SUPPORT_EMAIL}
              </a>
              .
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
