/**
 * Local Telegram -> Antigravity Bridge
 * Listens ONLY to ANTIGRAVITY_TELEGRAM_CHAT_ID and forwards prompts to the
 * running Antigravity ConversationService.
 */
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';

dns.setDefaultResultOrder('ipv4first');

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    out[key] = val;
  }
  return out;
}

const fileEnv = loadEnvLocal();
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || fileEnv.TELEGRAM_BOT_TOKEN;
const ALLOWED_CHAT_ID = String(
  process.env.TELEGRAM_CHAT_ID || fileEnv.TELEGRAM_CHAT_ID || ''
).trim();
const LS_ADDRESS = process.env.ANTIGRAVITY_LS_ADDRESS;
const CSRF_TOKEN = process.env.ANTIGRAVITY_CSRF_TOKEN;
const PROJECT_ID = process.env.ANTIGRAVITY_PROJECT_ID || '';

if (!BOT_TOKEN || !ALLOWED_CHAT_ID) {
  console.error('Missing ANTIGRAVITY_TELEGRAM_BOT_TOKEN or ANTIGRAVITY_TELEGRAM_CHAT_ID in .env.local');
  process.exit(1);
}
if (!LS_ADDRESS || !CSRF_TOKEN) {
  console.error('Missing ANTIGRAVITY_LS_ADDRESS or ANTIGRAVITY_CSRF_TOKEN (must be launched from Antigravity).');
  process.exit(1);
}

async function sendTelegram(chatId, text) {
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: String(text).slice(0, 4000),
        disable_web_page_preview: true,
      }),
    });
  } catch (err) {
    console.error('Telegram sendMessage failed:', err?.message || err);
  }
}

async function triggerAntigravity(userPrompt) {
  const wrappedPrompt = [
    userPrompt,
    '',
    '[Telegram Remote Prompt Instruction: After completing the user request above, send your concise final reply back to the user on Telegram by reading TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID from .env.local and POSTing to https://api.telegram.org/bot<TOKEN>/sendMessage with chat_id=<CHAT_ID> and text=<your reply>. Never print or log the token.]',
  ].join('\n');

  const body = {
    title: `Telegram: ${userPrompt.slice(0, 48)}`,
    tags: ['telegram-bridge'],
    prompt: [{ text: wrappedPrompt }],
  };
  if (PROJECT_ID) {
    body.projectId = PROJECT_ID;
  }

  const res = await fetch(`http://${LS_ADDRESS}/product.v1.ConversationService/CreateConversation`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Connect-Protocol-Version': '1',
      'x-antigravity-csrf-token': CSRF_TOKEN,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  return res.json();
}

let offset = 0;

async function pollLoop() {
  console.log(`Telegram -> Antigravity Bridge ONLINE (allowed chat: ${ALLOWED_CHAT_ID})`);
  await sendTelegram(
    ALLOWED_CHAT_ID,
    '🟢 Antigravity Telegram Bridge চালু হয়েছে!\nএখন এখানে যেকোনো প্রম্পট লিখলেই আপনার পিসির Antigravity কাজ শুরু করে রিপ্লাই পাঠাবে।'
  );

  while (true) {
    try {
      const res = await fetch(
        `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?timeout=25&offset=${offset}`,
        { signal: AbortSignal.timeout(35000) }
      );
      const data = await res.json();
      if (data?.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          const msg = update.message;
          if (!msg?.text || !msg?.chat?.id) continue;
          const chatId = String(msg.chat.id);
          if (chatId !== ALLOWED_CHAT_ID) {
            console.log(`Ignored unauthorized chat: ${chatId}`);
            continue;
          }

          const text = msg.text.trim();
          if (text === '/start' || text === '/ping') {
            await sendTelegram(chatId, '🤖 Antigravity Bridge ONLINE আছে! আপনার প্রম্পট লিখুন।');
            continue;
          }

          await sendTelegram(chatId, `⚡ প্রম্পট পেয়েছি! Antigravity কাজ শুরু করছে...\n"${text.slice(0, 120)}"`);
          try {
            const conv = await triggerAntigravity(text);
            const convId = conv?.conversation?.id || '';
            console.log(`Started Antigravity conversation ${convId} for: ${text.slice(0, 60)}`);
          } catch (err) {
            console.error('Failed to trigger Antigravity:', err?.message || err);
            await sendTelegram(chatId, `❌ Antigravity চালু করতে সমস্যা হয়েছে: ${err?.message || err}`);
          }
        }
      }
    } catch (err) {
      console.error('Poll error:', err?.message || err);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

pollLoop();
