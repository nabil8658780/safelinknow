import { NextResponse } from 'next/server';
import { getSessionUser, regenerateRecoveryCode } from '@/lib/auth';

export async function POST() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const recoveryCode = await regenerateRecoveryCode(session.id);
    return NextResponse.json({ success: true, recoveryCode }, { status: 200 });
  } catch (err) {
    console.error('Regenerate recovery code error:', err);
    return NextResponse.json({ error: 'Unable to generate recovery code.' }, { status: 500 });
  }
}

