import { NextResponse } from 'next/server';
import { getAdminAnalytics, getAdminSession } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json(
      { error: 'Admin authentication required.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const stats = await getAdminAnalytics();
    return NextResponse.json(
      { admin, stats },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('Admin stats error:', err);
    return NextResponse.json({ error: 'Failed to load analytics.' }, { status: 500 });
  }
}

