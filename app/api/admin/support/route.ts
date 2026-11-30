import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin';
import {
  deleteSupportThreadFromDb,
  insertSupportMessage,
  listAllSupportThreadsForAdmin,
  setAdminSettingInDb,
} from '@/lib/db';
import { getConfiguredGeminiApiKey } from '@/lib/supportAi';

export const dynamic = 'force-dynamic';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
  }

  const [threads, activeKey] = await Promise.all([
    listAllSupportThreadsForAdmin(60),
    getConfiguredGeminiApiKey(),
  ]);

  return NextResponse.json(
    {
      threads,
      geminiConfigured: Boolean(activeKey),
      geminiKeyMasked: activeKey
        ? `${activeKey.slice(0, 6)}••••••••${activeKey.slice(-4)}`
        : null,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);

  // Action 1: Save or update GEMINI_API_KEY directly from the Admin Panel
  if (body?.action === 'save_gemini_key') {
    const apiKey = typeof body?.apiKey === 'string' ? body.apiKey.trim() : '';
    if (!apiKey || apiKey.length < 15) {
      return NextResponse.json({ error: 'Please enter a valid Gemini API key.' }, { status: 400 });
    }
    const ok = await setAdminSettingInDb('gemini_api_key', apiKey);
    if (!ok) {
      return NextResponse.json({ error: 'Failed to save API key to database.' }, { status: 500 });
    }
    return NextResponse.json({
      success: true,
      geminiConfigured: true,
      geminiKeyMasked: `${apiKey.slice(0, 6)}••••••••${apiKey.slice(-4)}`,
    });
  }

  // Action 2: Send a live human Admin reply straight into the visitor's chat widget!
  if (body?.action === 'reply') {
    const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!sessionId || !message) {
      return NextResponse.json({ error: 'Session ID and reply message required.' }, { status: 400 });
    }

    const saved = await insertSupportMessage({
      sessionId,
      sender: 'admin',
      message,
      pagePath: '/admin',
      device: 'Admin',
      country: 'Support Team',
    });

    return NextResponse.json({ success: Boolean(saved), reply: saved });
  }

  return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
  }

  const sessionId = (req.nextUrl.searchParams.get('sessionId') || '').trim();
  if (!sessionId) {
    return NextResponse.json({ error: 'Missing sessionId.' }, { status: 400 });
  }

  const ok = await deleteSupportThreadFromDb(sessionId);
  return NextResponse.json({ success: ok });
}
