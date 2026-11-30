import { NextRequest, NextResponse } from 'next/server';
import {
  getSupportSessionMessages,
  insertSupportMessage,
} from '@/lib/db';
import { generateSupportAiReply } from '@/lib/supportAi';
import { detectDeviceType } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sessionId = (req.nextUrl.searchParams.get('sessionId') || '').trim();
  if (!sessionId || sessionId.length < 8) {
    return NextResponse.json({ messages: [] }, { headers: { 'Cache-Control': 'no-store' } });
  }

  const messages = await getSupportSessionMessages(sessionId);
  return NextResponse.json(
    { messages },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const pagePath = typeof body?.pagePath === 'string' ? body.pagePath.trim() : '/';

    if (!sessionId || sessionId.length < 8) {
      return NextResponse.json({ error: 'Invalid chat session.' }, { status: 400 });
    }
    if (!message) {
      return NextResponse.json({ error: 'Please enter a message.' }, { status: 400 });
    }
    if (message.length > 1500) {
      return NextResponse.json({ error: 'Message is too long (max 1500 characters).' }, { status: 400 });
    }

    const device = detectDeviceType(req.headers.get('user-agent'));
    const country = req.headers.get('x-vercel-ip-country') || 'Unknown';

    // Load prior history for multi-turn context before inserting the new turn
    const history = await getSupportSessionMessages(sessionId);

    // 1. Store the real user message in Neon PostgreSQL
    const savedUserMsg = await insertSupportMessage({
      sessionId,
      sender: 'user',
      message,
      pagePath,
      device,
      country,
    });

    // 2. Generate AI Support response via Gemini API (trained on all SafeLink tools)
    const aiResult = await generateSupportAiReply({
      userMessage: message,
      currentPath: pagePath,
      history,
    });

    // 3. Store the AI response in the same session thread
    const savedAiMsg = await insertSupportMessage({
      sessionId,
      sender: 'ai',
      message: aiResult.reply,
      pagePath,
      device,
      country,
      interactionId: aiResult.interactionId,
    });

    const updatedMessages = await getSupportSessionMessages(sessionId);

    return NextResponse.json(
      {
        success: true,
        userMessage: savedUserMsg,
        aiMessage: savedAiMsg,
        messages: updatedMessages,
        usedGemini: aiResult.usedGemini,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('Support chat POST error:', err);
    return NextResponse.json(
      { error: 'Unable to send message right now. Please try again.' },
      { status: 500 }
    );
  }
}
