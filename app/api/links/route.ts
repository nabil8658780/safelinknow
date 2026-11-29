import { NextRequest, NextResponse } from 'next/server';
import { createUniqueLink, checkAndRecordIpRateLimit, recordSiteEvent } from '@/lib/db';
import { isOwnerRequest } from '@/lib/admin';
import {
  validateDestinationUrl,
  checkGoogleSafeBrowsing,
  verifyTurnstileToken,
} from '@/lib/security';
import { getSessionUser, saveUserTargetUrl } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      '127.0.0.1';

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
    const turnstileToken =
      typeof body.turnstileToken === 'string' ? body.turnstileToken : '';

    // 1. IP Rate Limiting (20 links per hour per IP)
    const rateLimit = await checkAndRecordIpRateLimit(clientIp, 20);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error:
            'Rate limit exceeded: You can create a maximum of 20 links per hour. Please try again later.',
        },
        { status: 429 }
      );
    }

    // 2. Cloudflare Turnstile Verification (if TURNSTILE_SECRET_KEY is configured)
    if (process.env.TURNSTILE_SECRET_KEY) {
      const turnstileCheck = await verifyTurnstileToken(turnstileToken, clientIp);
      if (!turnstileCheck.valid) {
        return NextResponse.json(
          { error: turnstileCheck.reason || 'Turnstile verification challenge failed.' },
          { status: 403 }
        );
      }
    }

    // 3. Strict URL Validation:
    // - Reject javascript:, data:
    // - Reject IP-literal hosts (IPv4, IPv6, hex/integer)
    // - Reject >2000 chars
    // - Reject any shortener-in-shortener
    const validation = validateDestinationUrl(rawUrl);
    if (!validation.valid || !validation.normalizedUrl) {
      return NextResponse.json(
        { error: validation.error || 'Invalid destination URL.' },
        { status: 400 }
      );
    }

    const targetUrl = validation.normalizedUrl;

    // 4. Google Safe Browsing Lookup API:
    // Reject on MALWARE, SOCIAL_ENGINEERING, UNWANTED_SOFTWARE with clear message
    const safeBrowsing = await checkGoogleSafeBrowsing(targetUrl);
    if (!safeBrowsing.safe) {
      return NextResponse.json(
        {
          error:
            safeBrowsing.error ||
            'Unsafe URL detected by Google Safe Browsing (Malware or Deceptive Site).',
        },
        { status: 400 }
      );
    }

    // 5. Unique code generation:
    // Every share gets its own unique code (/s/[code]), /go points to latest
    const host = req.headers.get('host') || 'safelinknow.xyz';
    const protocol = req.headers.get('x-forwarded-proto') || 'https';

    const isOwner = await isOwnerRequest(req);
    const savedRecord = await createUniqueLink(targetUrl, isOwner);

    // Only record public user link creations in the live public activity feed
    if (!isOwner) {
      void recordSiteEvent({
        event_type: 'create_link',
        path: `/s/${savedRecord.slug}`,
        details: `Shortened to: ${targetUrl.slice(0, 80)}`,
        country: req.headers.get('x-vercel-ip-country') || 'Unknown',
        device: req.headers.get('user-agent')?.toLowerCase().includes('mobile') ? 'Mobile' : 'Desktop',
      }).catch(() => {});
    }

    // If user optionally signed in, remember their latest target URL on their profile
    const sessionUser = await getSessionUser();
    if (sessionUser) {
      await saveUserTargetUrl(sessionUser.id, targetUrl).catch(() => {});
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          ...savedRecord,
          code: savedRecord.slug,
          short_url: `${protocol}://${host}/s/${savedRecord.slug}`,
          legacy_go_url: `${protocol}://${host}/go`,
        },
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error('API Link creation error:', err);
    return NextResponse.json(
      { error: 'An unexpected server error occurred while creating the short link.' },
      { status: 500 }
    );
  }
}
