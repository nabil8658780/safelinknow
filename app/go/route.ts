import { NextRequest, NextResponse } from 'next/server';
import { getLatestLink } from '@/lib/db';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const latestLink = await getLatestLink();
  const origin = req.nextUrl.origin || SITE_URL;

  if (latestLink && latestLink.slug && latestLink.slug !== 'go') {
    return NextResponse.redirect(`${origin}/s/${latestLink.slug}`, {
      status: 302,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  }

  // Fallback to home if no unique link exists yet
  return NextResponse.redirect(`${origin}/`, {
    status: 302,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}
