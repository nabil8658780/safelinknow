import { NextRequest, NextResponse } from 'next/server';
import { isOwnerRequest } from '@/lib/admin';
import { incrementClicks } from '@/lib/db';
import { isCrawlerOrBot } from '@/lib/security';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    if (isCrawlerOrBot(req.headers.get('user-agent')) || (await isOwnerRequest(req))) {
      return NextResponse.json({ success: true, ignored: true });
    }
    const { slug } = await params;
    const newCount = await incrementClicks(slug);
    return NextResponse.json({ success: true, clicks: newCount });
  } catch (err) {
    console.error('Click increment error:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
