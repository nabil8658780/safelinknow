import { NextRequest, NextResponse } from 'next/server';
import { getLinksBySlugs } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const slugsParam = req.nextUrl.searchParams.get('slugs');
    if (!slugsParam) {
      return NextResponse.json({ links: [] });
    }

    const slugs = slugsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const links = await getLinksBySlugs(slugs);
    return NextResponse.json({
      links: links.map((link) => ({
        id: link.id,
        slug: link.slug,
        clicks: link.clicks,
        is_active: link.is_active,
        created_at: link.created_at,
      })),
    });
  } catch (err) {
    console.error('List links error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
