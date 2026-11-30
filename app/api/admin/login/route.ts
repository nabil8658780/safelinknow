import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  extractClientIp,
  isAdminConfigured,
  registerOwnerDeviceFromRequest,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from '@/lib/admin';
import {
  checkAdminLoginAllowed,
  clearAdminLoginFailures,
  recordAdminLoginFailure,
} from '@/lib/db';

const adminLoginSchema = z.object({
  username: z.string().trim().min(1, 'ID is required.').max(120),
  password: z.string().min(1, 'Password is required.').max(200),
});

export async function POST(req: NextRequest) {
  try {
    if (!isAdminConfigured()) {
      return NextResponse.json(
        { error: 'Admin credentials are not configured on the server.' },
        { status: 503 }
      );
    }

    const clientIp = extractClientIp(req.headers) || 'unknown';

    // Strict brute-force lockout: max 5 failed attempts per 15 minutes per IP
    const guard = await checkAdminLoginAllowed(clientIp, 5);
    if (!guard.allowed) {
      const mins = Math.ceil(guard.retryAfterSec / 60);
      return NextResponse.json(
        {
          error: `Too many failed login attempts. Access locked for ${mins} minute(s).`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(guard.retryAfterSec) },
        }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid credentials format.' },
        { status: 400 }
      );
    }

    const { username, password } = parsed.data;
    if (!verifyAdminCredentials(username, password)) {
      await recordAdminLoginFailure(clientIp);
      return NextResponse.json(
        { error: 'Invalid ID or password.' },
        { status: 401 }
      );
    }

    await clearAdminLoginFailures(clientIp);

    const res = NextResponse.json({
      success: true,
      admin: { username },
      ownerPcProtected: true,
    });
    setAdminSessionCookie(res, username);
    await registerOwnerDeviceFromRequest(req, res);
    return res;
  } catch {
    return NextResponse.json({ error: 'Unable to log in right now.' }, { status: 500 });
  }
}
