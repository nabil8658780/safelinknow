import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { after } from 'next/server';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import WaitingCard from '@/components/WaitingCard';
import { incrementClicks, resolveDestinationBySlug } from '@/lib/db';
import {
  checkDestinationAlive,
  createChallengeToken,
  isCrawlerOrBot,
} from '@/lib/security';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export type GatewaySearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

/** Metadata for the optional countdown page. Direct links redirect, so previews come from the destination. */
export function buildGatewayMetadata(path: string): Metadata {
  const title = `Short link on ${SITE_NAME}`;
  const description = 'You will continue to the destination site after a 5-second countdown.';

  return {
    title: { absolute: title },
    description,
    referrer: 'no-referrer',
    robots: { index: false, follow: false },
    openGraph: { title, description, url: `${SITE_URL}${path}`, siteName: SITE_NAME, type: 'website' },
    twitter: { card: 'summary', title, description },
  };
}

interface LinkGatewayProps {
  slug: string;
  searchParams?: GatewaySearchParams;
}

/**
 * Redirects straight to the destination, or shows the countdown page when the link has `?gate=1`.
 * Every visitor gets the same response, including social media crawlers. Do not vary it by user agent.
 */
export default async function LinkGateway({ slug, searchParams }: LinkGatewayProps) {
  const search = await searchParams;

  const destinationUrl = await resolveDestinationBySlug(slug);
  if (!destinationUrl) notFound();

  if (search?.gate !== '1') {
    // Bots are redirected like everyone else; they are only left out of the click count
    if (!isCrawlerOrBot((await headers()).get('user-agent'))) {
      after(() =>
        incrementClicks(slug).catch((err) => console.error('Click increment error:', err))
      );
    }
    redirect(destinationUrl);
  }

  const { alive } = await checkDestinationAlive(destinationUrl);
  if (!alive) return <InactiveCard />;

  return (
    <main className="min-h-[100dvh] w-full overflow-x-hidden flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-3.5 py-6 sm:p-4 text-white relative">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <WaitingCard
        slug={slug}
        challengeToken={createChallengeToken(slug)}
        destinationHost={new URL(destinationUrl).hostname}
      />
    </main>
  );
}

function InactiveCard() {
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
