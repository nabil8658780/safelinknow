import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminSession,
  registerOwnerDeviceFromRequest,
  resetAllPlatformData,
} from '@/lib/admin';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
  }

  try {
    const ok = await resetAllPlatformData();
    const res = NextResponse.json({
      success: ok,
      message: 'All visitor counts, shortened links, and click logs have been reset to 0.',
    });
    await registerOwnerDeviceFromRequest(req, res);
    return res;
  } catch (err) {
    console.error('Admin reset error:', err);
    return NextResponse.json({ error: 'Failed to reset platform data.' }, { status: 500 });
  }
}
