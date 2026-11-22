import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { setSessionCookie, signInOrCreateGoogleUser } from '@/lib/auth';
import { isGoogleOAuthEnabled, OAUTH_STATE_COOKIE, getGoogleRedirectUri } from '@/lib/mailer';
import { detectDeviceType, getSigningKey } from '@/lib/security';

function verifyOAuthState(state: string, cookieState: string | undefined): boolean {
  if (!state || !cookieState || state !== cookieState) return false;
  const parts = state.split('.');
  if (parts.length !== 2) return false;
  const [nonce, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(`oauth:${nonce}`)
    .digest('base64url');
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const homeUrl = new URL('/', origin);

  if (!isGoogleOAuthEnabled()) {
    homeUrl.searchParams.set('authError', 'google_not_configured');
    return NextResponse.redirect(homeUrl);
  }

  const code = req.nextUrl.searchParams.get('code') || '';
  const state = req.nextUrl.searchParams.get('state') || '';
  const cookieState = req.cookies.get(OAUTH_STATE_COOKIE)?.value;

  if (!code || !verifyOAuthState(state, cookieState)) {
    homeUrl.searchParams.set('authError', 'google_state_invalid');
    return NextResponse.redirect(homeUrl);
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: getGoogleRedirectUri(req),
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      homeUrl.searchParams.set('authError', 'google_token_failed');
      return NextResponse.redirect(homeUrl);
    }

    const tokenJson = await tokenRes.json();
    const accessToken = tokenJson?.access_token;
    if (!accessToken) {
      homeUrl.searchParams.set('authError', 'google_token_failed');
      return NextResponse.redirect(homeUrl);
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userInfoRes.ok) {
      homeUrl.searchParams.set('authError', 'google_profile_failed');
      return NextResponse.redirect(homeUrl);
    }

    const profile = await userInfoRes.json();
    if (!profile?.email) {
      homeUrl.searchParams.set('authError', 'google_email_missing');
      return NextResponse.redirect(homeUrl);
    }

    const device = detectDeviceType(req.headers.get('user-agent'));
    const country = req.headers.get('x-vercel-ip-country') || 'Unknown';

    const user = await signInOrCreateGoogleUser({
      email: String(profile.email),
      name: String(profile.name || profile.email.split('@')[0]),
      device,
      country,
    });

    const res = NextResponse.redirect(homeUrl);
    res.cookies.delete(OAUTH_STATE_COOKIE);
    setSessionCookie(res, user);
    return res;
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    homeUrl.searchParams.set('authError', 'google_callback_error');
    return NextResponse.redirect(homeUrl);
  }
}

