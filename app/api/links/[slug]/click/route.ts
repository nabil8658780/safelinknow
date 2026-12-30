import { NextRequest, NextResponse } from 'next/server';
import { incrementClicks } from '@/lib/db';
import { isCrawlerOrBot } from '@/lib/security';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    if (isCrawlerOrBot(req.headers.get('user-agent'))) {
      return NextResponse.json({ success: true, ignored: true });
    }
    const clicks = await incrementClicks((await params).slug);
    return NextResponse.json({ success: true, clicks });
  } catch (err) {
    console.error('Click increment error:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
