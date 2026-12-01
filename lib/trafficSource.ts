/**
 * Real-time Traffic Source & Channel Classifier for SafeLinkNow Admin Analytics.
 * Combines 3 genuine signals (never invents fake data):
 *  1) URL query parameters (utm_source, ref, fbclid, igshid, ttclid, twclid, gclid, msclkid)
 *  2) External HTTP Referrer / document.referrer (ignoring internal safelinknow.xyz hops)
 *  3) Mobile In-App Browser User-Agent signatures (Facebook, Messenger, Instagram, TikTok, X, etc.)
 */

export type CanonicalTrafficSource =
  | 'Google Search'
  | 'Bing / Search'
  | 'Facebook'
  | 'Messenger'
  | 'Instagram'
  | 'X (Twitter)'
  | 'TikTok'
  | 'YouTube'
  | 'WhatsApp'
  | 'Telegram'
  | 'Reddit'
  | 'Pinterest'
  | 'LinkedIn'
  | 'AI Search'
  | 'Referral'
  | 'Direct';

export function detectTrafficSource(params: {
  referrer?: string | null;
  queryString?: string | null;
  userAgent?: string | null;
}): CanonicalTrafficSource {
  const rawRef = (params.referrer || '').trim();
  const rawQuery = (params.queryString || '').trim();
  const ua = (params.userAgent || '').trim();

  // 1. Inspect explicit UTM / Click-ID query parameters if present
  if (rawQuery) {
    try {
      const sp = new URLSearchParams(rawQuery.startsWith('?') ? rawQuery.slice(1) : rawQuery);
      const utm = (
        sp.get('utm_source') ||
        sp.get('source') ||
        sp.get('ref') ||
        ''
      )
        .toLowerCase()
        .trim();

      if (utm) {
        if (utm.includes('google')) return 'Google Search';
        if (utm.includes('bing') || utm.includes('duckduckgo') || utm.includes('yahoo'))
          return 'Bing / Search';
        if (utm.includes('messenger')) return 'Messenger';
        if (utm === 'fb' || utm.includes('facebook')) return 'Facebook';
        if (utm === 'ig' || utm.includes('instagram')) return 'Instagram';
        if (utm === 'x' || utm.includes('twitter') || utm === 'tw') return 'X (Twitter)';
        if (utm.includes('tiktok') || utm === 'tt') return 'TikTok';
        if (utm.includes('youtube') || utm === 'yt') return 'YouTube';
        if (utm.includes('whatsapp') || utm === 'wa') return 'WhatsApp';
        if (utm.includes('telegram') || utm === 'tg') return 'Telegram';
        if (utm.includes('reddit')) return 'Reddit';
        if (utm.includes('pinterest') || utm === 'pin') return 'Pinterest';
        if (utm.includes('linkedin')) return 'LinkedIn';
        if (utm.includes('chatgpt') || utm.includes('perplexity') || utm.includes('gemini'))
          return 'AI Search';
      }

      if (sp.has('gclid') || sp.has('gad_source')) return 'Google Search';
      if (sp.has('msclkid')) return 'Bing / Search';
      if (sp.has('igshid')) return 'Instagram';
      if (sp.has('ttclid')) return 'TikTok';
      if (sp.has('twclid')) return 'X (Twitter)';
      if (sp.has('fbclid')) {
        if (/Instagram/i.test(ua)) return 'Instagram';
        if (/Messenger|Orca-Android|MessengerForiOS/i.test(ua)) return 'Messenger';
        return 'Facebook';
      }
    } catch {
      // ignore malformed query string
    }
  }

  // 2. Inspect external HTTP Referrer / document.referrer (including Android `android-app://` referrers!)
  if (rawRef) {
    const lowerRef = rawRef.toLowerCase();
    if (lowerRef.startsWith('android-app://')) {
      if (lowerRef.includes('googlequicksearchbox') || lowerRef.includes('com.google.android.gm'))
        return 'Google Search';
      if (lowerRef.includes('org.telegram') || lowerRef.includes('telegram')) return 'Telegram';
      if (lowerRef.includes('com.whatsapp')) return 'WhatsApp';
      if (lowerRef.includes('com.facebook.orca')) return 'Messenger';
      if (lowerRef.includes('com.facebook.')) return 'Facebook';
      if (lowerRef.includes('com.instagram.')) return 'Instagram';
      if (lowerRef.includes('com.twitter.') || lowerRef.includes('com.x.')) return 'X (Twitter)';
      if (lowerRef.includes('musically') || lowerRef.includes('tiktok') || lowerRef.includes('trill'))
        return 'TikTok';
      if (lowerRef.includes('com.google.android.youtube')) return 'YouTube';
      if (lowerRef.includes('com.reddit.')) return 'Reddit';
      if (lowerRef.includes('com.pinterest')) return 'Pinterest';
      if (lowerRef.includes('com.linkedin.')) return 'LinkedIn';
    }

    try {
      const refUrl = new URL(rawRef);
      const host = refUrl.hostname.toLowerCase();

      const isSelfHost =
        host.includes('safelinknow.xyz') ||
        host.endsWith('.vercel.app') ||
        host === 'localhost' ||
        host === '127.0.0.1';

      if (!isSelfHost) {
        // Google search & Google Discover / Android quicksearchbox
        if (
          host.includes('google.') ||
          rawRef.startsWith('android-app://com.google.android.googlequicksearchbox')
        ) {
          if (host.includes('gemini.google')) return 'AI Search';
          return 'Google Search';
        }
        if (
          host.includes('bing.com') ||
          host.includes('duckduckgo.com') ||
          host.includes('yahoo.com') ||
          host.includes('yandex.') ||
          host.includes('baidu.com') ||
          host.includes('ecosia.org') ||
          host.includes('search.brave.com')
        ) {
          return 'Bing / Search';
        }
        if (host.includes('messenger.com')) return 'Messenger';
        if (host.includes('facebook.com') || host === 'fb.com' || host.endsWith('.fb.com'))
          return 'Facebook';
        if (host.includes('instagram.com')) return 'Instagram';
        if (host === 't.co' || host.includes('twitter.com') || host === 'x.com' || host.endsWith('.x.com'))
          return 'X (Twitter)';
        if (host.includes('tiktok.com')) return 'TikTok';
        if (host.includes('youtube.com') || host === 'youtu.be') return 'YouTube';
        if (host.includes('whatsapp.com') || host === 'wa.me') return 'WhatsApp';
        if (host === 't.me' || host.includes('telegram.org')) return 'Telegram';
        if (host.includes('reddit.com') || host === 'redd.it') return 'Reddit';
        if (host.includes('pinterest.') || host === 'pin.it') return 'Pinterest';
        if (host.includes('linkedin.com') || host === 'lnkd.in') return 'LinkedIn';
        if (
          host.includes('chatgpt.com') ||
          host.includes('openai.com') ||
          host.includes('perplexity.ai') ||
          host.includes('claude.ai')
        ) {
          return 'AI Search';
        }
        // Note: search.app wrapper links opened inside social apps -> check in-app UA first!
        if (host !== 'search.app') {
          return 'Referral';
        }
      }
    } catch {
      if (rawRef.startsWith('android-app://com.google.android.googlequicksearchbox')) {
        return 'Google Search';
      }
    }
  }

  // 3. Mobile In-App Browser User-Agent signatures (when social apps strip document.referrer)
  if (ua) {
    if (/Instagram/i.test(ua)) return 'Instagram';
    if (/Messenger|Orca-Android|MessengerForiOS/i.test(ua)) return 'Messenger';
    if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return 'Facebook';
    if (/BytedanceWebview|musical_ly|TikTok/i.test(ua)) return 'TikTok';
    if (/Twitter|TwitterAndroid/i.test(ua)) return 'X (Twitter)';
    if (/WhatsApp/i.test(ua)) return 'WhatsApp';
    if (/Telegram/i.test(ua)) return 'Telegram';
    if (/Pinterest/i.test(ua)) return 'Pinterest';
    if (/LinkedInApp/i.test(ua)) return 'LinkedIn';
    if (/\bReddit\b/i.test(ua)) return 'Reddit';
  }

  return 'Direct';
}

/**
 * Detects the real visitor browser name from HTTP User-Agent in strict priority order
 * (so Edge, Opera, Samsung Internet, and In-App browsers aren't mislabeled as Chrome/Safari).
 */
export function detectBrowserName(userAgent?: string | null): string {
  const ua = (userAgent || '').trim();
  if (!ua) return 'Unknown';

  if (/Instagram/i.test(ua)) return 'Instagram Browser';
  if (/Messenger|Orca-Android|MessengerForiOS/i.test(ua)) return 'Messenger Browser';
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return 'Facebook Browser';
  if (/BytedanceWebview|musical_ly|TikTok/i.test(ua)) return 'TikTok Browser';
  if (/SamsungBrowser/i.test(ua)) return 'Samsung Internet';
  if (/OPR\/|Opera|OPT\//i.test(ua)) return 'Opera';
  if (/Edg\/|EdgA\/|EdgiOS\//i.test(ua)) return 'Microsoft Edge';
  if (/Brave/i.test(ua)) return 'Brave';
  if (/UCBrowser/i.test(ua)) return 'UC Browser';
  if (/Firefox|FxiOS/i.test(ua)) return 'Firefox';
  if (/CriOS|Chrome/i.test(ua)) return 'Google Chrome';
  if (/Safari/i.test(ua)) return 'Safari';

  return 'Other Browser';
}
