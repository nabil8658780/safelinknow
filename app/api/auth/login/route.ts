import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateUser, setSessionCookie } from '@/lib/auth';
import { setAdminSessionCookie, verifyAdminCredentials } from '@/lib/admin';

const loginSchema = z.object({
  identifier: z.string().trim().optional(),
  email: z.string().trim().optional(),
  password: z.string().min(1, 'Password is required.'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    const identifier = parsed.success ? (parsed.data.identifier || parsed.data.email || '').trim() : '';

    if (!parsed.success || !identifier) {
      return NextResponse.json(
        { error: 'Please enter your email, username, or phone number.' },
        { status: 400 }
      );
    }

    const password = parsed.data.password;

    // Allow secret admin credentials to log in cleanly from the same site modal
    if (verifyAdminCredentials(identifier, password)) {
      const res = NextResponse.json({
        success: true,
        isAdmin: true,
        redirectTo: '/admin',
      });
      setAdminSessionCookie(res, identifier);
      return res;
    }

    const user = await authenticateUser(identifier, password);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials. Check your email/username/phone and password.' },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ success: true, user }, { status: 200 });
    setSessionCookie(res, user);
    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Unable to log in right now.' }, { status: 500 });
  }
}
