import { NextRequest, NextResponse } from 'next/server';
import { incrementClicks } from '@/lib/db';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const newCount = await incrementClicks(slug);
    return NextResponse.json({ success: true, clicks: newCount });
  } catch (err) {
    console.error('Click increment error:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
