import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  isAdminConfigured,
  registerOwnerDeviceFromRequest,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from '@/lib/admin';

const adminLoginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required.'),
  password: z.string().min(1, 'Password is required.'),
});

export async function POST(req: NextRequest) {
  try {
    if (!isAdminConfigured()) {
      return NextResponse.json(
        { error: 'Admin credentials are not configured on the server.' },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid credentials format.' },
        { status: 400 }
      );
    }

    const { username, password } = parsed.data;
    if (!verifyAdminCredentials(username, password)) {
      return NextResponse.json(
        { error: 'Invalid admin username or password.' },
        { status: 401 }
      );
    }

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
