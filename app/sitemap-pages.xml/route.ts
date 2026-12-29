import { NextResponse } from 'next/server';
import { buildPagesSitemapXmlAsync } from '@/lib/sitemap';

export const dynamic = 'force-dynamic';

export async function GET() {
  const xml = await buildPagesSitemapXmlAsync();
  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=900, stale-while-revalidate=3600',
    },
  });
}
