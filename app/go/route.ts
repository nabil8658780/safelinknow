import { NextRequest, NextResponse } from 'next/server';
import { getLatestLink } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** /go always leads to the most recently created link. */
export async function GET(req: NextRequest) {
  const latest = await getLatestLink();
  const target = new URL(latest ? `/s/${latest.slug}` : '/', req.nextUrl.origin);
  if (latest) target.search = req.nextUrl.search;

  return NextResponse.redirect(target, {
    status: 302,
    headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
  });
}
