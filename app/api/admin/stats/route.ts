import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminAnalytics,
  getAdminSession,
  registerOwnerDeviceFromRequest,
} from '@/lib/admin';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json(
      { error: 'Admin authentication required.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const stats = await getAdminAnalytics();
    const res = NextResponse.json(
      { admin, stats },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
    // Automatically keep this PC's 10-year Owner cookie & IP synced whenever Admin views the dashboard
    await registerOwnerDeviceFromRequest(req, res);
    return res;
  } catch (err) {
    console.error('Admin stats error:', err);
    return NextResponse.json({ error: 'Failed to load analytics.' }, { status: 500 });
  }
}
