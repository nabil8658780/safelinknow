import { NextRequest, NextResponse } from 'next/server';
import { createUniqueLink, checkAndRecordIpRateLimit } from '@/lib/db';
import { checkDestination, getClientIp } from '@/lib/linkChecks';
import { verifyTurnstileToken } from '@/lib/security';

export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req.headers);

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
    const turnstileToken =
      typeof body.turnstileToken === 'string' ? body.turnstileToken : '';

    // 1. IP Rate Limiting (20 links per hour per IP)
    const rateLimit = await checkAndRecordIpRateLimit(clientIp);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error:
            'Rate limit exceeded: You can create or edit a maximum of 20 links per hour. Please try again later.',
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

    // 3. URL rules, admin block list, and Google Safe Browsing
    const destination = await checkDestination(rawUrl);
    if (destination.error !== undefined) {
      return NextResponse.json({ error: destination.error }, { status: 400 });
    }

    // 4. Unique code generation:
    // Every share gets its own unique code (/s/[code]), /go points to latest
    const host = req.headers.get('host') || 'safelinknow.xyz';
    const protocol = req.headers.get('x-forwarded-proto') || 'https';

    const savedRecord = await createUniqueLink(destination.url);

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
