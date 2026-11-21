import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { isGoogleOAuthEnabled, OAUTH_STATE_COOKIE } from '@/lib/mailer';
import { getSigningKey } from '@/lib/security';

function signOAuthState(nonce: string): string {
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(`oauth:${nonce}`)
    .digest('base64url');
  return `${nonce}.${sig}`;
}

export async function GET(req: NextRequest) {
  if (!isGoogleOAuthEnabled()) {
    return NextResponse.redirect(new URL('/?authError=google_not_configured', req.url));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID!;
  const origin = req.nextUrl.origin;
  const redirectUri = `${origin}/api/auth/google/callback`;

  const nonce = crypto.randomBytes(16).toString('hex');
  const signedState = signOAuthState(nonce);

  const googleUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleUrl.searchParams.set('client_id', clientId);
  googleUrl.searchParams.set('redirect_uri', redirectUri);
  googleUrl.searchParams.set('response_type', 'code');
  googleUrl.searchParams.set('scope', 'openid email profile');
  googleUrl.searchParams.set('state', signedState);
  googleUrl.searchParams.set('prompt', 'select_account');

  const res = NextResponse.redirect(googleUrl.toString());
  res.cookies.set(OAUTH_STATE_COOKIE, signedState, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 10 * 60,
  });
  return res;
}

