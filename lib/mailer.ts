export const OAUTH_STATE_COOKIE = 'safelink_google_oauth_state';

export function isEmailOtpEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export function isGoogleOAuthEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/**
 * Returns the exact canonical Google OAuth redirect URI.
 * On production safelinknow.xyz, canonicalizes to https://safelinknow.xyz/api/auth/google/callback.
 */
export function getGoogleRedirectUri(req?: any): string {
  if (!req) return 'https://safelinknow.xyz/api/auth/google/callback';
  
  const host =
    req.headers?.get('x-forwarded-host') ||
    req.headers?.get('host') ||
    req.nextUrl?.host ||
    'safelinknow.xyz';

  if (host.includes('safelinknow.xyz')) {
    return 'https://safelinknow.xyz/api/auth/google/callback';
  }

  const proto =
    req.headers?.get('x-forwarded-proto') ||
    (host.includes('localhost') ? 'http' : 'https');
  return `${proto}://${host}/api/auth/google/callback`;
}

/**
 * Sends a transactional verification/OTP code email via Resend REST API.
 */
export async function sendOtpEmail(toEmail: string, code: string, purpose: 'login' | 'reset'): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('EMAIL_PROVIDER_NOT_CONFIGURED');
  }

  const from = process.env.RESEND_FROM_EMAIL || 'SafeLinkNow <onboarding@resend.dev>';
  const subject =
    purpose === 'reset'
      ? `Your SafeLinkNow password reset code: ${code}`
      : `Your SafeLinkNow sign-in code: ${code}`;

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:460px;margin:0 auto;padding:24px;background:#0f172a;color:#e2e8f0;border-radius:16px;">
      <h2 style="margin:0 0 8px;color:#ffffff;">SafeLinkNow Verification</h2>
      <p style="margin:0 0 18px;font-size:14px;color:#94a3b8;">
        Use the 6-digit code below to ${purpose === 'reset' ? 'reset your password' : 'sign in to your account'}. This code expires in 10 minutes.
      </p>
      <div style="font-size:28px;font-weight:700;letter-spacing:6px;text-align:center;padding:16px;background:#020617;border:1px solid #334155;border-radius:12px;color:#818cf8;">
        ${code}
      </div>
      <p style="margin:18px 0 0;font-size:12px;color:#64748b;">
        If you did not request this code, you can safely ignore this email.
      </p>
    </div>
  `;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [toEmail],
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`EMAIL_SEND_FAILED: ${res.status} ${errText}`);
  }
}

