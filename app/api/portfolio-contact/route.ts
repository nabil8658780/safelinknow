import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? '').trim().slice(0, 120);
    const email = String(body?.email ?? '').trim().slice(0, 160);
    const message = String(body?.message ?? '').trim().slice(0, 2000);
    const source = String(body?.source ?? 'https://safelinknow.xyz/nabil-rahman').trim().slice(0, 200);

    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: 'Please fill in your name, email, and message.' },
        { status: 400 }
      );
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

    if (!botToken || !chatId) {
      return NextResponse.json(
        { ok: false, error: 'Telegram notification is not configured yet.' },
        { status: 503 }
      );
    }

    const telegramText = [
      '📩 <b>New Portfolio Client Message</b>',
      '',
      `👤 <b>Name:</b> ${escapeHtml(name)}`,
      `📧 <b>Email:</b> ${escapeHtml(email)}`,
      `🌐 <b>Source:</b> ${escapeHtml(source)}`,
      '',
      '💬 <b>Message:</b>',
      escapeHtml(message),
    ].join('\n');

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const tgData = await tgRes.json().catch(() => ({}));
    if (!tgRes.ok || !tgData?.ok) {
      return NextResponse.json(
        { ok: false, error: 'Failed to deliver message to Telegram.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request payload.' },
      { status: 400 }
    );
  }
}
