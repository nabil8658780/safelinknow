import { NextRequest, NextResponse } from 'next/server';
import { checkAndRecordIpRateLimit } from '@/lib/db';
import { normalizeGoogleLink } from '@/lib/googleLink';
import { getClientIp } from '@/lib/linkChecks';
import { SITE_URL } from '@/lib/seo';

const bareHost = (host: string) => host.split(':')[0].replace(/^www\./, '');

/** Checks that a pasted share.google link leads to this short link. Nothing is stored. */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const body = await req.json().catch(() => null);
  const googleUrl = normalizeGoogleLink(typeof body?.url === 'string' ? body.url : '');
  if (!googleUrl) {
    return NextResponse.json(
      { error: 'এটা Google লিংক নয়। https://share.google/... এমন লিংক দিন।' },
      { status: 400 }
    );
  }

  const rateLimit = await checkAndRecordIpRateLimit(getClientIp(req.headers));
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'অনেকবার চেষ্টা হয়েছে। এক ঘণ্টা পরে আবার চেষ্টা করুন।' },
      { status: 429 }
    );
  }

  let target: URL | null = null;
  try {
    const res = await fetch(googleUrl, {
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    const location = res.headers.get('location');
    if (location) target = new URL(location, googleUrl);
  } catch (err) {
    console.error('Google link check error:', err);
  }

  // Google may show a robot check instead of redirecting, so that is not proof of a wrong link
  if (!target || bareHost(target.hostname) === 'google.com') {
    return NextResponse.json({ google_url: googleUrl, verified: false });
  }

  const ownHosts = [bareHost(req.headers.get('host') || ''), bareHost(new URL(SITE_URL).hostname)];
  if (!ownHosts.includes(bareHost(target.hostname)) || target.pathname !== `/s/${slug}`) {
    return NextResponse.json(
      { error: `এই Google লিংক আপনার শর্ট লিংকে যায় না, যায় ${target.hostname}-এ।` },
      { status: 400 }
    );
  }
  return NextResponse.json({ google_url: googleUrl, verified: true });
}
