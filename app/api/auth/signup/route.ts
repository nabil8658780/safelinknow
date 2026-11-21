import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isValidPhone, isValidUsername, registerUser, setSessionCookie } from '@/lib/auth';
import { detectDeviceType } from '@/lib/security';

const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(60),
    email: z.string().trim().email('Please enter a valid email address.').max(120).optional().or(z.literal('')),
    username: z.string().trim().max(32).optional().or(z.literal('')),
    phone: z.string().trim().max(24).optional().or(z.literal('')),
    password: z.string().min(6, 'Password must be at least 6 characters.').max(100),
    confirmPassword: z.string().min(1, 'Please confirm your password.').optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.email && !data.username && !data.phone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please provide an email address, username, or phone number.',
      });
    }
    if (data.username && !isValidUsername(data.username)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Username must be 3-30 characters (letters, numbers, _, ., -).',
      });
    }
    if (data.phone && !isValidPhone(data.phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please enter a valid phone number (7-16 digits, optional +).',
      });
    }
    if (data.confirmPassword !== undefined && data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match.',
      });
    }
  });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid sign up data.' },
        { status: 400 }
      );
    }

    const device = detectDeviceType(req.headers.get('user-agent'));
    const country = req.headers.get('x-vercel-ip-country') || 'Unknown';
    const { user, recoveryCode } = await registerUser({
      name: parsed.data.name,
      email: parsed.data.email || undefined,
      username: parsed.data.username || undefined,
      phone: parsed.data.phone || undefined,
      password: parsed.data.password,
      meta: { device, country },
    });

    const res = NextResponse.json({ success: true, user, recoveryCode }, { status: 201 });
    setSessionCookie(res, user);
    return res;
  } catch (err: any) {
    const msg = err?.message;
    if (msg === 'USER_EMAIL_EXISTS') {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please log in.' },
        { status: 409 }
      );
    }
    if (msg === 'USERNAME_EXISTS') {
      return NextResponse.json(
        { error: 'This username is already taken. Please choose another.' },
        { status: 409 }
      );
    }
    if (msg === 'PHONE_EXISTS') {
      return NextResponse.json(
        { error: 'An account with this phone number already exists. Please log in.' },
        { status: 409 }
      );
    }
    console.error('Signup error:', err);
    return NextResponse.json({ error: 'Unable to sign up right now.' }, { status: 500 });
  }
}
