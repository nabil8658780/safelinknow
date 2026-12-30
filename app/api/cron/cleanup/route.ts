import { NextRequest, NextResponse } from 'next/server';
import { deactivateUnusedLinks } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Daily Vercel cron: deactivates links that were never clicked in 30 days. */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers.get('authorization') !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized cron request.' }, { status: 401 });
  }

  try {
    const deactivatedCount = await deactivateUnusedLinks();
    return NextResponse.json({ success: true, deactivatedCount });
  } catch (err) {
    console.error('Cron cleanup error:', err);
    return NextResponse.json({ error: 'Failed to run daily cleanup.' }, { status: 500 });
  }
}
