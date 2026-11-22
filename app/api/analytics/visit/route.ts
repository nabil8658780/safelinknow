import { NextRequest, NextResponse } from 'next/server';
import { recordSiteVisit } from '@/lib/admin';
import { detectDeviceType, isCrawlerOrBot } from '@/lib/security';

export async function POST(req: NextRequest) {
  try {
    const userAgent = req.headers.get('user-agent');
    if (isCrawlerOrBot(userAgent)) {
      return NextResponse.json({ tracked: false });
    }

    const body = await req.json().catch(() => null);
    const path = typeof body?.path === 'string' ? body.path : '/';

    if (path.startsWith('/admin') || path.startsWith('/api')) {
      return NextResponse.json({ tracked: false });
    }

    const device = detectDeviceType(userAgent);
    const country = req.headers.get('x-vercel-ip-country') || 'Unknown';
    const duration = typeof body?.duration === 'number' ? Math.round(body.duration) : 0;

    await recordSiteVisit(path, device, country, duration);
    return NextResponse.json({ tracked: true });
  } catch {
    return NextResponse.json({ tracked: false }, { status: 200 });
  }
}

