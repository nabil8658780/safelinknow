import { NextRequest, NextResponse } from 'next/server';
import { getLinkHistoryFromDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const history = await getLinkHistoryFromDb(100);
    return NextResponse.json({
      success: true,
      total: history.length,
      history,
    });
  } catch (err) {
    console.error('History API error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
