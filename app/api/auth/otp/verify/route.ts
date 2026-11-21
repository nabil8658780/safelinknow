import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { setSessionCookie, signInOrCreateOtpUser, verifyEmailOtpChallenge } from '@/lib/auth';
import { isEmailOtpEnabled } from '@/lib/mailer';
import { detectDeviceType } from '@/lib/security';

const verifySchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  code: z.string().trim().min(6, 'Enter the 6-digit code.').max(8),
});

export async function POST(req: NextRequest) {
  if (!isEmailOtpEnabled()) {
    return NextResponse.json({ error: 'Email OTP is not configured.' }, { status: 503 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid OTP details.' },
        { status: 400 }
      );
    }

    const ok = await verifyEmailOtpChallenge(parsed.data.email, parsed.data.code, 'login');
    if (!ok) {
      return NextResponse.json({ error: 'Invalid or expired verification code.' }, { status: 401 });
    }

    const device = detectDeviceType(req.headers.get('user-agent'));
    const country = req.headers.get('x-vercel-ip-country') || 'Unknown';
    const user = await signInOrCreateOtpUser({ email: parsed.data.email, device, country });

    const res = NextResponse.json({ success: true, user }, { status: 200 });
    setSessionCookie(res, user);
    return res;
  } catch (err) {
    console.error('Email OTP verify error:', err);
    return NextResponse.json({ error: 'Unable to verify OTP right now.' }, { status: 500 });
  }
}

