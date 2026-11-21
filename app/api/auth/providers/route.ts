import { NextResponse } from 'next/server';
import { isEmailOtpEnabled, isGoogleOAuthEnabled } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      googleEnabled: isGoogleOAuthEnabled(),
      emailOtpEnabled: isEmailOtpEnabled(),
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}

