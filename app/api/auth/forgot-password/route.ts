import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createEmailOtpChallenge,
  resetPasswordWithRecoveryCode,
  resetPasswordWithVerifiedOtp,
  setSessionCookie,
  verifyEmailOtpChallenge,
} from '@/lib/auth';
import { isEmailOtpEnabled, sendOtpEmail } from '@/lib/mailer';

const recoverySchema = z
  .object({
    method: z.literal('recovery'),
    identifier: z.string().trim().min(1, 'Please enter your email, username, or phone.'),
    recoveryCode: z.string().trim().min(4, 'Please enter your recovery code.'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters.').max(100),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

const otpRequestSchema = z.object({
  method: z.literal('otp-request'),
  email: z.string().trim().email('Please enter a valid email address.'),
});

const otpVerifySchema = z
  .object({
    method: z.literal('otp-verify'),
    email: z.string().trim().email('Please enter a valid email address.'),
    code: z.string().trim().min(6, 'Enter the 6-digit code.').max(8),
    newPassword: z.string().min(6, 'New password must be at least 6 characters.').max(100),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const method = body?.method || 'recovery';

    if (method === 'recovery') {
      const parsed = recoverySchema.safeParse({ ...body, method: 'recovery' });
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.errors[0]?.message || 'Invalid password reset input.' },
          { status: 400 }
        );
      }

      const { user, newRecoveryCode } = await resetPasswordWithRecoveryCode(
        parsed.data.identifier,
        parsed.data.recoveryCode,
        parsed.data.newPassword
      );

      const res = NextResponse.json({ success: true, user, newRecoveryCode }, { status: 200 });
      setSessionCookie(res, user);
      return res;
    }

    if (method === 'otp-request') {
      if (!isEmailOtpEnabled()) {
        return NextResponse.json(
          { error: 'Email OTP is not configured on the server. Use your Backup Recovery Code instead.' },
          { status: 503 }
        );
      }

      const parsed = otpRequestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.errors[0]?.message || 'Please enter a valid email.' },
          { status: 400 }
        );
      }

      const code = await createEmailOtpChallenge(parsed.data.email, 'reset');
      await sendOtpEmail(parsed.data.email, code, 'reset');
      return NextResponse.json({ success: true, message: 'Reset code sent to your email.' }, { status: 200 });
    }

    if (method === 'otp-verify') {
      if (!isEmailOtpEnabled()) {
        return NextResponse.json(
          { error: 'Email OTP is not configured on the server.' },
          { status: 503 }
        );
      }

      const parsed = otpVerifySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.errors[0]?.message || 'Invalid verification input.' },
          { status: 400 }
        );
      }

      const valid = await verifyEmailOtpChallenge(parsed.data.email, parsed.data.code, 'reset');
      if (!valid) {
        return NextResponse.json({ error: 'Invalid or expired verification code.' }, { status: 400 });
      }

      const user = await resetPasswordWithVerifiedOtp(parsed.data.email, parsed.data.newPassword);
      const res = NextResponse.json({ success: true, user }, { status: 200 });
      setSessionCookie(res, user);
      return res;
    }

    return NextResponse.json({ error: 'Unsupported reset method.' }, { status: 400 });
  } catch (err: any) {
    if (err?.message === 'INVALID_RECOVERY') {
      return NextResponse.json(
        { error: 'Account or Backup Recovery Code did not match.' },
        { status: 401 }
      );
    }
    if (err?.message === 'USER_NOT_FOUND') {
      return NextResponse.json(
        { error: 'No account found with this email address.' },
        { status: 404 }
      );
    }
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: 'Unable to reset password right now.' }, { status: 500 });
  }
}

