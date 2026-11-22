import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin';
import { getSiteStatsSummary } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized admin.' }, { status: 401 });
  }

  const summary = await getSiteStatsSummary();
  return NextResponse.json({
    success: summary.dbHealthy,
    status: summary.dbHealthy ? 'healthy' : 'disconnected',
    latencyMs: summary.latencyMs,
    totalLinks: summary.totalLinks,
    totalClicks: summary.totalClicks,
    totalVisits: summary.totalVisits,
    timestamp: new Date().toISOString(),
  });
}
