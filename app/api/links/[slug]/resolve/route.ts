import { NextRequest, NextResponse } from 'next/server';
import { resolveDestinationBySlug } from '@/lib/db';
import {
  isCrawlerOrBot,
  verifyChallengeToken,
  verifyTurnstileToken,
  checkDestinationAlive,
} from '@/lib/security';

const MIN_CAPTCHA_ELAPSED_MS = 1000;
const MIN_TIMER_ELAPSED_MS = 1000;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const userAgent = req.headers.get('user-agent');
    if (isCrawlerOrBot(userAgent)) {
      return NextResponse.json(
        { error: 'Automated requests cannot resolve destination URLs.' },
        {
          status: 403,
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        }
      );
    }

    const { slug } = await params;
    const body = await req.json().catch(() => null);
    const token = typeof body?.token === 'string' ? body.token : '';
    const turnstileToken = typeof body?.turnstileToken === 'string' ? body.turnstileToken : '';
    const method = body?.method === 'captcha' ? 'captcha' : 'timer';
    const interacted = Boolean(body?.interacted);

    if (!token) {
      return NextResponse.json(
        { error: 'Verification token required.' },
        {
          status: 400,
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        }
      );
    }

    const check = verifyChallengeToken(token, slug);
    if (!check.valid) {
      return NextResponse.json(
        { error: check.reason || 'Invalid verification token.' },
        {
          status: 403,
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        }
      );
    }

    if (method === 'captcha' && !interacted) {
      return NextResponse.json(
        { error: 'Human interaction required.' },
        {
          status: 403,
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        }
      );
    }

    // Verify Cloudflare Turnstile token if secret key is present
    if (process.env.TURNSTILE_SECRET_KEY) {
      const clientIp =
        req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        req.headers.get('x-real-ip') ||
        '';
      const turnstileCheck = await verifyTurnstileToken(turnstileToken, clientIp);
      if (!turnstileCheck.valid) {
        return NextResponse.json(
          { error: turnstileCheck.reason || 'Turnstile verification challenge failed.' },
          {
            status: 403,
            headers: {
              'Cache-Control': 'no-store, no-cache, must-revalidate',
              'X-Robots-Tag': 'noindex, nofollow',
            },
          }
        );
      }
    }

    const elapsedMs = Date.now() - check.issuedAt;
    const requiredMs = method === 'captcha' ? MIN_CAPTCHA_ELAPSED_MS : MIN_TIMER_ELAPSED_MS;

    if (elapsedMs < requiredMs) {
      return NextResponse.json(
        {
          error: 'Verification wait time not elapsed.',
          retryAfterMs: requiredMs - elapsedMs + 100,
        },
        {
          status: 429,
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        }
      );
    }

    const destinationUrl = await resolveDestinationBySlug(slug);
    if (!destinationUrl) {
      return NextResponse.json(
        { error: 'Link not found or inactive.' },
        {
          status: 404,
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        }
      );
    }

    // Dead-target check
    const aliveCheck = await checkDestinationAlive(destinationUrl);
    if (!aliveCheck.alive) {
      return NextResponse.json(
        {
          error: 'This link destination is currently inactive or unreachable.',
          inactive: true,
        },
        {
          status: 200,
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        }
      );
    }

    return NextResponse.json(
      { url: destinationUrl },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          Pragma: 'no-cache',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      }
    );
  } catch (err) {
    console.error('Resolve error:', err);
    return NextResponse.json(
      { error: 'Failed to resolve link.' },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      }
    );
  }
}
