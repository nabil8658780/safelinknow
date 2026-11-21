import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createEmailOtpChallenge } from '@/lib/auth';
import { isEmailOtpEnabled, sendOtpEmail } from '@/lib/mailer';

const reqSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

export async function POST(req: NextRequest) {
  if (!isEmailOtpEnabled()) {
    return NextResponse.json(
      { error: 'Email OTP is not configured yet (missing RESEND_API_KEY).' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = reqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid email address.' },
        { status: 400 }
      );
    }

    const code = await createEmailOtpChallenge(parsed.data.email, 'login');
    await sendOtpEmail(parsed.data.email, code, 'login');

    return NextResponse.json(
      { success: true, message: 'A 6-digit verification code has been sent to your email.' },
      { status: 200 }
    );
  } catch (err) {
    console.error('Email OTP request error:', err);
    return NextResponse.json({ error: 'Unable to send OTP right now.' }, { status: 500 });
  }
}

