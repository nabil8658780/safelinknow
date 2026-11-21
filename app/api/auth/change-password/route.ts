import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { changeUserPassword, getSessionUser } from '@/lib/auth';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().optional(),
    newPassword: z.string().min(6, 'New password must be at least 6 characters.').max(100),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
  });

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid password input.' },
        { status: 400 }
      );
    }

    await changeUserPassword(session.id, parsed.data.currentPassword, parsed.data.newPassword);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    if (err?.message === 'INVALID_CURRENT_PASSWORD') {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 });
    }
    console.error('Change password error:', err);
    return NextResponse.json({ error: 'Unable to change password right now.' }, { status: 500 });
  }
}

