import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getSessionUser,
  isValidPhone,
  isValidUsername,
  setSessionCookie,
  updateUserProfile,
} from '@/lib/auth';

const profileSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(60),
    email: z.string().trim().email('Invalid email address.').max(120).optional().or(z.literal('')),
    username: z.string().trim().max(32).optional().or(z.literal('')),
    phone: z.string().trim().max(24).optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    if (!data.email && !data.username && !data.phone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Keep at least one identifier (email, username, or phone).',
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
        message: 'Enter a valid phone number (7-16 digits, optional +).',
      });
    }
  });

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid profile data.' },
        { status: 400 }
      );
    }

    const updated = await updateUserProfile(session.id, {
      name: parsed.data.name,
      email: parsed.data.email ?? '',
      username: parsed.data.username ?? '',
      phone: parsed.data.phone ?? '',
    });

    const res = NextResponse.json({ success: true, user: updated }, { status: 200 });
    setSessionCookie(res, updated);
    return res;
  } catch (err: any) {
    if (err?.message === 'USER_EMAIL_EXISTS') {
      return NextResponse.json({ error: 'That email is already in use.' }, { status: 409 });
    }
    if (err?.message === 'USERNAME_EXISTS') {
      return NextResponse.json({ error: 'That username is already taken.' }, { status: 409 });
    }
    if (err?.message === 'PHONE_EXISTS') {
      return NextResponse.json({ error: 'That phone number is already in use.' }, { status: 409 });
    }
    console.error('Profile update error:', err);
    return NextResponse.json({ error: 'Unable to update profile.' }, { status: 500 });
  }
}

