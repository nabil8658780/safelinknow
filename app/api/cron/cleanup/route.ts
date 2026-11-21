import { NextRequest, NextResponse } from 'next/server';
import { softDeleteZeroClickLinks } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    // If CRON_SECRET is configured, enforce Bearer authorization
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized cron request.' }, { status: 401 });
    }

    const count = await softDeleteZeroClickLinks();

    return NextResponse.json({
      success: true,
      deletedCount: count,
      message: `Successfully soft-deleted ${count} zero-click links older than 30 days.`,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Cron cleanup error:', err);
    return NextResponse.json(
      { error: 'Failed to run cleanup cron task.' },
      { status: 500 }
    );
  }
}
