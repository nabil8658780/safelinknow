import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { headers } from 'next/headers';
import Link from 'next/link';
import { resolveDestinationBySlug, incrementClicks, recordSiteEvent } from '@/lib/db';
import { isOwnerServerContext } from '@/lib/admin';
import {
  createChallengeToken,
  isSocialCrawler,
  checkDestinationAlive,
} from '@/lib/security';
import { detectBrowserName, detectTrafficSource } from '@/lib/trafficSource';
import WaitingCard from '@/components/WaitingCard';
import { AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { SITE_URL, SITE_NAME } from '@/lib/seo';

interface Props {
  params: Promise<{ code: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  return {
    title: `${SITE_NAME} — Verified Secure Link Gateway`,
    description: 'SafeLinkNow verified cloud connectivity channel with anti-bypass security.',
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title: `${SITE_NAME} — Verified Secure Link Gateway`,
      description: 'Access verified and protected links securely with SafeLinkNow smart gateway.',
      url: `${SITE_URL}/s/${code}`,
      siteName: SITE_NAME,
      type: 'website',
      images: [
        {
          url: `${SITE_URL}/og-default.png`,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} Verified Gateway`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${SITE_NAME} — Verified Secure Link Gateway`,
      description: 'Access verified and protected links securely with SafeLinkNow smart gateway.',
      images: [`${SITE_URL}/og-default.png`],
    },
    other: {
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      Pragma: 'no-cache',
    },
  };
}

export default async function ShortCodeGatewayPage({ params, searchParams }: Props) {
  const { code } = await params;
  const search = await searchParams;
  const isDirect = search?.direct === '1' || search?.skip === '1';
  const headerList = await headers();
  const userAgent = headerList.get('user-agent') || '';

  // 1. Resolve destination URL from database
  const destinationUrl = await resolveDestinationBySlug(code);
  if (!destinationUrl) {
    notFound();
  }

  let destinationHost = 'external link';
  try {
    destinationHost = new URL(destinationUrl).hostname;
  } catch {
    destinationHost = 'external link';
  }

  // 2. Social Crawler Branch FIRST so bots never inflate clicks or site_events
  if (isSocialCrawler(userAgent)) {
    return (
      <main className="min-h-[100dvh] w-full flex items-center justify-center bg-slate-950 p-6 text-slate-200">
        <div className="w-full max-w-lg bg-slate-900 border border-slate-800 p-8 rounded-3xl text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 bg-indigo-600/20 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto text-2xl font-bold">
            🛡️
          </div>
          <h1 className="text-2xl font-black text-white">SafeLinkNow Verified Gateway</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            This resource is safely verified and maintained under standard web safety protocols.
          </p>
          <div className="pt-2 text-xs text-indigo-400 font-semibold uppercase tracking-wider">
            Cloud Verified &amp; Protected
          </div>
        </div>
      </main>
    );
  }

  const isOwner = await isOwnerServerContext();
  const clickSource = detectTrafficSource({
    referrer: headerList.get('referer'),
    userAgent,
  });
  const clickBrowser = detectBrowserName(userAgent);

  // Direct instant redirect when user chose to disable the 5-second gate
  if (isDirect) {
    if (!isOwner) {
      void incrementClicks(code).catch(() => {});
      void recordSiteEvent({
        event_type: 'click_link',
        path: `/s/${code}`,
        details: `0s Direct click -> ${destinationUrl.slice(0, 80)}`,
        country: headerList.get('x-vercel-ip-country') || 'Unknown',
        device: userAgent.toLowerCase().includes('mobile') ? 'Mobile' : 'Desktop',
        traffic_source: clickSource,
        browser: clickBrowser,
      }).catch(() => {});
    }
    redirect(destinationUrl);
  }

  if (!isOwner) {
    void recordSiteEvent({
      event_type: 'click_link',
      path: `/s/${code}`,
      details: `5s Gate view -> ${destinationUrl.slice(0, 80)}`,
      country: headerList.get('x-vercel-ip-country') || 'Unknown',
      device: userAgent.toLowerCase().includes('mobile') ? 'Mobile' : 'Desktop',
      traffic_source: clickSource,
      browser: clickBrowser,
    }).catch(() => {});
  }

  // 3. Dead-Target Check:
  // If destination fails a HEAD check, render "this link is inactive" (HTTP 200, NOT 404) with back link.
  const aliveCheck = await checkDestinationAlive(destinationUrl);
  if (!aliveCheck.alive) {
    return (
      <main className="min-h-[100dvh] w-full flex items-center justify-center bg-slate-950 px-4 py-8 text-slate-200">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-3xl text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-2xl flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7 text-rose-400" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-bold text-white">This Link is Inactive</h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              The destination address for this link is currently unreachable, inactive, or returned an error.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all shadow-lg shadow-indigo-600/20"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to SafeLinkNow Home</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // 4. Gate Page for Humans:
  // Countdown 5s, "Continue now" button enabled after 1s, Turnstile invisible,
  // plus a line "Redirecting to <destination host>" showing only the hostname.
  const challengeToken = createChallengeToken(code);

  return (
    <main className="min-h-[100dvh] w-full overflow-x-hidden flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-3.5 py-6 sm:p-4 text-white relative">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <WaitingCard
        slug={code}
        challengeToken={challengeToken}
        destinationHost={destinationHost}
      />
    </main>
  );
}
