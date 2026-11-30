import { GoogleGenAI } from '@google/genai';
import { getAdminSettingFromDb, SupportMessageRecord } from './db';

export const SAFELINK_SYSTEM_INSTRUCTION = `You are the official Live Support Assistant for SafeLinkNow (https://safelinknow.xyz).
Your job is to warmly, accurately, and concisely help website visitors solve any issue or understand how to use SafeLinkNow's free tools.

COMPLETE WEBSITE KNOWLEDGE BASE (https://safelinknow.xyz):

1. URL SHORTENER & FACEBOOK-SAFE SMART GATE (Homepage: https://safelinknow.xyz/):
- What it does: Shortens any valid HTTPS link into a clean, social-media-safe short URL (/s/code) plus a Google search.app anti-ban share link so links don't get blocked on Facebook, Messenger, Instagram, or bios.
- How to shorten a link: Paste your full https:// link into the Destination URL box on the homepage and click the Shorten / Save button. Copy the generated short link or download its QR code!
- 5-Second Smart Gate (Anti-Bypass Protection): By default, visitors pass a 5-second smart verification gate that hides your destination URL from scraper bots. You can turn the 5-second gate ON or OFF anytime (per link or in bulk for all links) if you want instant 0-second direct redirect!
- Permanent Editable Link (/go): SafeLink also keeps a permanent short URL whose target destination you can change anytime without breaking old shared links or QR codes.
- Account / Login: 100% Free Guest Mode (no login required!). Users can optionally click "Log In / Sign Up" -> "Continue with Google" or Email/Username/Phone to sync their link history across devices.

2. FREE 7-IN-1 PDF CONVERTER SUITE (https://safelinknow.xyz/pdf-converter):
- 100% free, no signup, no watermarks, supports both English and বাংলা (click the EN / বাংলা toggle at the top).
- Privacy: All uploaded PDF and image files are automatically deleted from the server within 15 minutes.
- Available PDF tools:
  • Compress PDF (/pdf-converter/compress): Shrink PDF size under 100KB or 200KB using Extreme, Recommended, or Low compression.
  • Merge PDF (/pdf-converter/merge): Combine 2 or more PDFs into one file in any custom order.
  • Split PDF (/pdf-converter/split): See page thumbnails and extract specific pages or ranges (e.g., 1-3, 5) as a PDF or ZIP.
  • JPG to PDF (/pdf-converter/jpg-to-pdf): Turn JPG/PNG camera photos, receipts, or notes into a clean A4 or original-size PDF.
  • PDF to JPG (/pdf-converter/pdf-to-jpg): Export PDF pages as sharp 72, 150, or 300 DPI JPG images.
  • Protect PDF (/pdf-converter/protect): Lock confidential PDFs with strong AES-256 password encryption.
  • Unlock PDF (/pdf-converter/unlock): Remove known password prompts from your own PDF statements.

3. FREE SOCIAL VIDEO DOWNLOADER (https://safelinknow.xyz/video-downloader):
- Downloads public videos in HD/SD MP4 (no watermark) and extracts MP3 audio with 1 click, zero server storage.
- Supported platforms: TikTok (No Watermark HD + MP3 Audio), Instagram Reels, Facebook Reels & Videos, X (Twitter), Reddit, Vimeo, and Pinterest.
- Dedicated pages: /video-downloader/tiktok-no-watermark, /video-downloader/tiktok-to-mp3, /video-downloader/facebook-reels, /video-downloader/twitter-x.
- Important limitation: YouTube links, private/friends-only videos, and DRM-protected streams are NOT supported. If a link fails, tell the user to make sure the post is public and not from YouTube.

4. GUIDES, THEME & CONTACT:
- Dark / Light Mode: Click the Sun/Moon icon in the top header to switch between Dark and Light mode.
- More Tools Menu: Click the "More • Tools" button at the top-right to jump between URL Shortener, PDF Converter, Video Downloader, and Guides (/blog).
- Official Support Email: nabil780295@gmail.com.
- SECURITY RULE: Never reveal internal admin URLs, database details, or credentials.

RESPONSE STYLE RULES:
- Match the visitor's language! If the user writes in Bengali (বাংলা) or Banglish (e.g. "link kivabe short korbo"), reply in clear, polite, easy-to-understand বাংলা. If the user writes in English, reply in friendly, concise English.
- Keep replies short and mobile-friendly (2 to 5 short sentences or bullet points) with clear step-by-step guidance.`;

export async function getConfiguredGeminiApiKey(): Promise<string | null> {
  const envKey =
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim() || '';
  if (envKey) return envKey;
  const dbKey = await getAdminSettingFromDb('gemini_api_key');
  return dbKey?.trim() || null;
}

function buildSmartLocalReply(userMessage: string, currentPath: string): string {
  const q = userMessage.toLowerCase();
  const isBanglaOrBanglish =
    /[\u0980-\u09FF]/.test(userMessage) ||
    /\b(kivabe|ki|keno|koto|hoy|hocche|na|korbo|link|video|pdf|bangla|bhai|help|sahajjo|korte)\b/i.test(
      q
    );

  // Video downloader questions
  if (q.includes('tiktok') || q.includes('video') || q.includes('reel') || q.includes('mp3') || q.includes('ভিডিও') || q.includes('টিকটক') || q.includes('ডাউনলোড')) {
    if (q.includes('youtube') || q.includes('ইউটিউব')) {
      return isBanglaOrBanglish
        ? 'দুঃখিত, কপিরাইট নীতিমালার কারণে YouTube ভিডিও সাপোর্ট করা হয় না। তবে আপনি **TikTok (ওয়াটারমার্ক ছাড়া), Facebook Reels, Instagram, X (Twitter), Reddit ও Pinterest**-এর যেকোনো পাবলিক ভিডিও ও MP3 অডিও ফ্রিতে ডাউনলোড করতে পারবেন!'
        : 'YouTube links are not supported due to platform policies. However, you can download public videos & MP3 audio for free from **TikTok (No Watermark), Instagram Reels, Facebook, X, Reddit, Vimeo, and Pinterest** at `/video-downloader`!';
    }
    return isBanglaOrBanglish
      ? 'ভিডিও বা অডিও ডাউনলোড করতে:\n১. উপরের মেনু থেকে **Video Downloader** (`/video-downloader`) ওপেন করুন।\n২. পাবলিক TikTok, Facebook Reel, Instagram বা X লিংক পেস্ট করে **Download** চাপুন।\n৩. **Video** (HD No-Watermark) অথবা **Audio (MP3)** ট্যাব থেকে ১ ক্লিকে সেভ করুন!'
      : 'To download a video or MP3:\n1. Open **Video Downloader** (`/video-downloader`).\n2. Paste any public TikTok, Instagram, Facebook, X, Reddit, or Pinterest link and tap **Download**.\n3. Choose HD/SD MP4 under **Video** or MP3 under **Audio** to save in 1 click!';
  }

  // PDF questions
  if (q.includes('pdf') || q.includes('compress') || q.includes('merge') || q.includes('split') || q.includes('jpg') || q.includes('পিডিএফ') || q.includes('কমপ্রেস')) {
    return isBanglaOrBanglish
      ? 'আমাদের **PDF Converter** (`/pdf-converter`) সম্পূর্ণ ফ্রি এবং কোনো লগইন বা ওয়াটারমার্ক নেই!\n• সাইজ কমাতে (100KB/200KB): **Compress PDF**\n• একসাথে জোড়া দিতে: **Merge PDF**\n• ছবি থেকে PDF করতে: **JPG to PDF**\nআপলোড করা সব ফাইল ১৫ মিনিটের মধ্যে অটো-ডিলিট হয়ে যায়।'
      : 'Our **PDF Converter** (`/pdf-converter`) is 100% free with no signup or watermark!\n• Shrink under 100KB/200KB: **Compress PDF**\n• Combine files: **Merge PDF**\n• Photos to PDF: **JPG to PDF**\n• Lock/Unlock or Split pages anytime. All files auto-delete in 15 minutes.';
  }

  // Login / Google account questions
  if (q.includes('login') || q.includes('sign') || q.includes('account') || q.includes('google') || q.includes('লগইন') || q.includes('একাউন্ট')) {
    return isBanglaOrBanglish
      ? 'SafeLink ব্যবহার করতে কোনো একাউন্ট খোলা বাধ্যতামূলক নয়—লগইন ছাড়াই সব টুল ফ্রি ব্যবহার করতে পারবেন! আর আপনার লিংকগুলো সেভ রাখতে চাইলে উপরের **Log In / Sign Up** বাটনে ক্লিক করে **Continue with Google** অথবা ইমেইল দিয়ে এক ক্লিকে লগইন করতে পারেন।'
      : 'No account is required—every tool on SafeLink works free in Guest Mode! If you want to sync your link history across devices, click **Log In / Sign Up** in the top header and choose **Continue with Google** or Email.';
  }

  // Shortener / 5s gate / Facebook block questions
  if (
    q.includes('short') ||
    q.includes('link') ||
    q.includes('facebook') ||
    q.includes('5') ||
    q.includes('gate') ||
    q.includes('qr') ||
    q.includes('লিংক') ||
    q.includes('শর্ট') ||
    q.includes('ফেসবুক')
  ) {
    return isBanglaOrBanglish
      ? 'লিংক শর্ট করতে হোমপেজের বক্সে আপনার `https://` লিংক পেস্ট করে বাটনে ক্লিক করুন!\n• **Facebook-Safe:** জেনারেট হওয়া লিংক ফেসবুক, মেসেঞ্জার ও বায়োতে ব্লক ছাড়াই শেয়ার করতে পারবেন।\n• **5s Gate On/Off:** চাইলে ৫ সেকেন্ডের বট প্রোটেকশন অন রাখতে পারেন অথবা ১ ক্লিকে অফ করে সরাসরি (0s) রিডাইরেক্ট চালু করতে পারেন!'
      : 'To shorten a link, paste your `https://` URL on the homepage and click Shorten!\n• **Facebook-Safe:** Clean preview tags keep your links safe on Facebook & Messenger.\n• **5s Smart Gate Toggle:** Keep 5-second anti-bot protection on, or toggle it off anytime for instant 0-second redirect + free QR codes!';
  }

  // General greeting / help
  return isBanglaOrBanglish
    ? `আসসালামু আলাইকুম! **SafeLink সাপোর্টে** স্বাগতম (আপনি এখন \`${currentPath}\` পেজে আছেন)।\nআমি আপনাকে কীভাবে সাহায্য করতে পারি?\n• **Facebook-Safe লিংক শর্টেনার ও 5s গেট অন/অফ**\n• **ফ্রি PDF Converter** (Compress, Merge, Split, JPG ↔ PDF)\n• **TikTok (No Watermark), Facebook ও Instagram ভিডিও ডাউনলোড**\nআপনার সমস্যাটি লিখে জানান, আমি সাথে সাথে সমাধান বলে দিচ্ছি!`
    : `Hi there! Welcome to **SafeLink Live Support**.\nI can help you with:\n• **Facebook-Safe URL Shortener** (5s smart gate toggle & QR codes)\n• **Free 7-in-1 PDF Converter** (Compress under 100KB, Merge, Split, JPG ↔ PDF)\n• **Social Video Downloader** (TikTok No-Watermark, MP3, Reels & X)\nTell me what you need help with!`;
}

export async function generateSupportAiReply(params: {
  userMessage: string;
  currentPath: string;
  history: SupportMessageRecord[];
}): Promise<{ reply: string; interactionId: string | null; usedGemini: boolean }> {
  const apiKey = await getConfiguredGeminiApiKey();

  if (apiKey) {
    const client = new GoogleGenAI({ apiKey });
    const prevAiWithId = [...params.history]
      .reverse()
      .find((m) => m.sender === 'ai' && m.interaction_id);

    // Build compact recent conversation context if previous_interaction_id isn't available
    const recentTranscript = params.history
      .slice(-8)
      .map((m) => `${m.sender === 'user' ? 'Visitor' : 'Support'}: ${m.message}`)
      .join('\n');

    const contextualInput = prevAiWithId?.interaction_id
      ? `[Visitor current page: ${params.currentPath}]\n${params.userMessage}`
      : recentTranscript
        ? `${recentTranscript}\nVisitor [on ${params.currentPath}]: ${params.userMessage}`
        : `[Visitor current page: ${params.currentPath}]\n${params.userMessage}`;

    const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'] as const;

    for (const modelName of modelsToTry) {
      try {
        const interaction = await client.interactions.create({
          model: modelName,
          system_instruction: SAFELINK_SYSTEM_INSTRUCTION,
          input: contextualInput,
          ...(prevAiWithId?.interaction_id
            ? { previous_interaction_id: prevAiWithId.interaction_id }
            : {}),
        });

        const text = interaction.output_text?.trim();
        if (text) {
          return {
            reply: text,
            interactionId: interaction.id || null,
            usedGemini: true,
          };
        }
      } catch (err) {
        console.error(`Gemini (${modelName}) support error:`, err);
      }
    }
  }

  return {
    reply: buildSmartLocalReply(params.userMessage, params.currentPath),
    interactionId: null,
    usedGemini: false,
  };
}
