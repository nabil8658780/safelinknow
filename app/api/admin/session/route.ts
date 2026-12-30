import { NextRequest, NextResponse } from 'next/server';
import {
  clearAdminCookie,
  isAdminConfigured,
  setAdminCookie,
  verifyAdminCredentials,
} from '@/lib/admin';
import { clearLoginAttempts, registerLoginAttempt } from '@/lib/adminDb';

/** Log in. At most 5 attempts per IP in 15 minutes. */
export async function POST(req: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: 'সার্ভারে ADMIN_USERNAME ও ADMIN_PASSWORD সেট করা নেই।' },
      { status: 503 }
    );
  }

  try {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';

    if (!(await registerLoginAttempt(ip))) {
      return NextResponse.json(
        { error: 'অনেকবার ভুল হয়েছে। ১৫ মিনিট পর আবার চেষ্টা করুন।' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const username = typeof body?.username === 'string' ? body.username : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!verifyAdminCredentials(username, password)) {
      return NextResponse.json({ error: 'ইউজারনেম বা পাসওয়ার্ড ভুল।' }, { status: 401 });
    }

    await clearLoginAttempts(ip);
    const res = NextResponse.json({ success: true });
    setAdminCookie(res);
    return res;
  } catch (err) {
    console.error('Admin login error:', err);
    return NextResponse.json({ error: 'এখন লগইন করা যাচ্ছে না।' }, { status: 500 });
  }
}

/** Log out. */
export async function DELETE() {
  const res = NextResponse.json({ success: true });
  clearAdminCookie(res);
  return res;
}
