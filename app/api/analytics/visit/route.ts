import { NextRequest, NextResponse } from 'next/server';
import { isOwnerRequest, recordSiteVisit } from '@/lib/admin';
import { updateSiteEventDuration } from '@/lib/db';
import { detectDeviceType, isCrawlerOrBot } from '@/lib/security';
import { detectBrowserName, detectTrafficSource } from '@/lib/trafficSource';

export async function POST(req: NextRequest) {
  try {
    const userAgent = req.headers.get('user-agent');
    if (isCrawlerOrBot(userAgent)) {
      return NextResponse.json({ tracked: false, reason: 'bot' });
    }

    if (await isOwnerRequest(req)) {
      return NextResponse.json({ tracked: false, reason: 'owner_pc' });
    }

    const body = await req.json().catch(() => null);

    // Update session duration on an existing page_view row without double-counting visitors
    if (body?.action === 'duration') {
      const eventId = Number(body?.eventId || 0);
      const duration = Number(body?.duration || 0);
      if (eventId > 0 && duration >= 3) {
        await updateSiteEventDuration(eventId, duration);
      }
      return NextResponse.json({ tracked: true, updated: true });
    }

    const rawReferrer =
      typeof body?.referrer === 'string' && body.referrer
        ? body.referrer
        : req.headers.get('referer') || '';
    const rawQuery = typeof body?.queryString === 'string' ? body.queryString : '';

    const trafficSource = detectTrafficSource({
      referrer: rawReferrer,
      queryString: rawQuery,
      userAgent,
    });
    const browser = detectBrowserName(userAgent);

    // Record real public tool usage event (e.g. Video Downloader extract, PDF conversion, AI Clipper)
    if (body?.action === 'tool_use' || body?.eventType === 'use_tool') {
      const toolPath = typeof body?.path === 'string' ? body.path : '/';
      const details = typeof body?.details === 'string' ? body.details : 'Used online tool';
      const device = detectDeviceType(userAgent);
      const country = req.headers.get('x-vercel-ip-country') || 'Unknown';
      const { recordSiteEvent } = await import('@/lib/db');
      await recordSiteEvent({
        event_type: 'use_tool',
        path: toolPath,
        details,
        device,
        country,
        traffic_source: trafficSource,
        browser,
      });
      return NextResponse.json({ tracked: true });
    }

    const path = typeof body?.path === 'string' ? body.path : '/';
    if (path.startsWith('/admin') || path.startsWith('/api')) {
      return NextResponse.json({ tracked: false });
    }

    const device = detectDeviceType(userAgent);
    const country = req.headers.get('x-vercel-ip-country') || 'Unknown';

    const eventId = await recordSiteVisit(path, device, country, 0, trafficSource, browser);
    return NextResponse.json({ tracked: true, eventId });
  } catch {
    return NextResponse.json({ tracked: false }, { status: 200 });
  }
}
