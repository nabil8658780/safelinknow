import crypto from 'crypto';

// Strict crawler User-Agents for Facebook link-ban prevention & social scrapers
export const SOCIAL_CRAWLER_REGEX =
  /facebookexternalhit|Facebot|facebookcatalog|Twitterbot|TelegramBot|Googlebot/i;

// Broader bot regex for general scraper filtering
export const ALL_BOT_REGEX =
  /facebookexternalhit|Facebot|facebookcatalog|Twitterbot|TelegramBot|Googlebot|meta-externalagent|meta-externalfetcher|LinkedInBot|WhatsApp|Discordbot|Slackbot|Pinterestbot|bingbot|Applebot|Baiduspider|YandexBot|DuckDuckBot|SemrushBot|AhrefsBot|HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium|WebDriver|curl\/|wget\/|python-requests|python-urllib|Go-http-client|Java\/|okhttp|axios\/|node-fetch|undici|libwww-perl|Scrapy/i;

// Known shortener domains to prevent shortener-in-shortener chains
const KNOWN_SHORTENERS = new Set([
  'bit.ly',
  'bitly.com',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'is.gd',
  'buff.ly',
  'ow.ly',
  'adf.ly',
  'linkvertise.com',
  'rb.gy',
  'shorturl.at',
  'goo.gl',
  'v.gd',
  'tiny.cc',
  'rebrandly.com',
  'rebrand.ly',
  'qr.ae',
  'clck.ru',
  'rotf.lol',
  't.ly',
  'lnkd.in',
  'safelinknow.xyz',
  'www.safelinknow.xyz',
  'shortner-sigma-seven.vercel.app',
]);

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
]);

// IPv4 literal regex
const IPV4_REGEX =
  /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

// IPv6 literal check
function isIpv6(host: string): boolean {
  return host.includes(':') || host.startsWith('[') || host.endsWith(']');
}

// Decimal/Hex/Octal integer IP check
function isIntegerOrHexIp(host: string): boolean {
  return /^(0x[0-9a-fA-F]+|[0-9]+)$/.test(host);
}

/**
 * Validates a destination URL against strict security rules:
 * - Protocol must be http or https
 * - Rejects javascript: and data:
 * - Rejects length > 2000 chars
 * - Rejects IP-literal hosts (IPv4, IPv6, hex/integer)
 * - Rejects shortener-in-shortener
 */
export function validateDestinationUrl(targetUrl: string): {
  valid: boolean;
  error?: string;
  normalizedUrl?: string;
} {
  if (!targetUrl || typeof targetUrl !== 'string') {
    return { valid: false, error: 'URL is required.' };
  }

  const trimmed = targetUrl.trim();

  // Length check (max 2000 chars)
  if (trimmed.length > 2000) {
    return { valid: false, error: 'URL length cannot exceed 2000 characters.' };
  }

  // Reject dangerous protocols
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.includes('javascript:')) {
    return { valid: false, error: 'JavaScript protocol is strictly forbidden.' };
  }
  if (lower.startsWith('data:') || lower.includes('data:')) {
    return { valid: false, error: 'Data protocol is strictly forbidden.' };
  }
  if (lower.startsWith('vbscript:') || lower.startsWith('file:')) {
    return { valid: false, error: 'Unsupported protocol.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`);
  } catch {
    return { valid: false, error: 'Invalid URL format. Please provide a complete valid URL.' };
  }

  // Protocol check
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return { valid: false, error: 'Only HTTP and HTTPS destination links are permitted.' };
  }

  const hostname = parsed.hostname.toLowerCase();

  // Block loopback and internal hosts
  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.localhost')
  ) {
    return { valid: false, error: 'Localhost and internal network addresses are forbidden.' };
  }

  // Reject IP literals (IPv4, IPv6, Hex/Integer IP)
  if (IPV4_REGEX.test(hostname) || isIpv6(hostname) || isIntegerOrHexIp(hostname)) {
    return { valid: false, error: 'IP-literal hosts are not allowed. Please use a valid domain name.' };
  }

  // Reject shortener-in-shortener
  for (const shortener of KNOWN_SHORTENERS) {
    if (hostname === shortener || hostname.endsWith(`.${shortener}`)) {
      return {
        valid: false,
        error: `Shortening another shortener link (${shortener}) is prohibited. Please use the original destination link.`,
      };
    }
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

export function isSafeRedirectUrl(targetUrl: string): boolean {
  return validateDestinationUrl(targetUrl).valid;
}

/**
 * Checks if the request is from a social crawler (Facebook, Twitter, Telegram, Googlebot)
 */
export function isSocialCrawler(userAgent: string | null | undefined): boolean {
  const ua = (userAgent || '').trim();
  if (!ua) return false;
  return SOCIAL_CRAWLER_REGEX.test(ua);
}

export function isCrawlerOrBot(userAgent: string | null | undefined): boolean {
  const ua = (userAgent || '').trim();
  if (!ua || ua.length < 12) return true;
  return ALL_BOT_REGEX.test(ua);
}

export function detectDeviceType(userAgent: string | null | undefined): 'Mobile' | 'Desktop' {
  const ua = userAgent || '';
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)
    ? 'Mobile'
    : 'Desktop';
}

/**
 * Google Safe Browsing Lookup API v4
 * Checks URL against MALWARE, SOCIAL_ENGINEERING, UNWANTED_SOFTWARE.
 */
export async function checkGoogleSafeBrowsing(targetUrl: string): Promise<{
  safe: boolean;
  threatType?: string;
  error?: string;
}> {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_KEY;
  if (!apiKey) {
    return { safe: true };
  }

  try {
    const endpoint = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`;
    const payload = {
      client: {
        clientId: 'safelink-gateway',
        clientVersion: '2.0.0',
      },
      threatInfo: {
        threatTypes: [
          'MALWARE',
          'SOCIAL_ENGINEERING',
          'UNWANTED_SOFTWARE',
          'POTENTIALLY_HARMFUL_APPLICATION',
        ],
        platformTypes: ['ANY_PLATFORM'],
        threatEntryTypes: ['URL'],
        threatEntries: [{ url: targetUrl }],
      },
    };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });

    if (!res.ok) {
      console.warn('Safe Browsing API non-200:', res.status);
      return { safe: true };
    }

    const data = await res.json();
    if (data.matches && data.matches.length > 0) {
      const match = data.matches[0];
      const threatType = match.threatType || 'MALWARE';
      return {
        safe: false,
        threatType,
        error: `URL flagged by Google Safe Browsing as ${threatType.replace('_', ' ')}. Submission rejected.`,
      };
    }

    return { safe: true };
  } catch (err: any) {
    console.error('Safe Browsing API request error:', err.message);
    return { safe: true };
  }
}

/**
 * Cloudflare Turnstile token verification
 */
export async function verifyTurnstileToken(
  token?: string | null,
  ip?: string | null
): Promise<{ valid: boolean; reason?: string }> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    // If no secret key is configured, allow in development/fallback mode
    return { valid: true };
  }

  if (!token) {
    return { valid: false, reason: 'Turnstile verification token is missing.' };
  }

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', token);
    if (ip) formData.append('remoteip', ip);

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
      cache: 'no-store',
    });

    const data = await res.json();
    if (data.success) {
      return { valid: true };
    }

    return {
      valid: false,
      reason: data['error-codes']?.[0] || 'Turnstile verification challenge failed.',
    };
  } catch (err: any) {
    console.error('Turnstile verification error:', err.message);
    return { valid: false, reason: 'Failed to verify Turnstile challenge with Cloudflare.' };
  }
}

/**
 * Dead-target check:
 * Fast HEAD check (with GET fallback and 2.5s timeout).
 * Returns whether destination is alive or dead (404, 410, 5xx, or network drop).
 */
export async function checkDestinationAlive(
  targetUrl: string,
  timeoutMs = 2500
): Promise<{ alive: boolean; status?: number; error?: string }> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    let res: Response;
    try {
      res = await fetch(targetUrl, {
        method: 'HEAD',
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 SafeLink-StatusCheck/1.0',
          Accept: '*/*',
        },
        redirect: 'follow',
      });
    } catch (headErr: any) {
      if (headErr.name === 'AbortError') {
        clearTimeout(timeout);
        return { alive: false, error: 'Connection timed out' };
      }
      // Many hosts return 405 Method Not Allowed or reject HEAD requests; fallback to a 1-byte GET
      res = await fetch(targetUrl, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 SafeLink-StatusCheck/1.0',
          Range: 'bytes=0-0',
          Accept: '*/*',
        },
      });
    }

    clearTimeout(timeout);

    // If destination status is explicit 404, 410, or 500+, consider dead
    if ([404, 410].includes(res.status) || res.status >= 500) {
      return { alive: false, status: res.status };
    }

    return { alive: true, status: res.status };
  } catch (err: any) {
    return { alive: false, error: err.message || 'Target host unreachable' };
  }
}

export function getSigningKey(): Buffer {
  const rawSecret =
    process.env.LINK_SIGNING_SECRET ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'safelink-local-dev-signing-key-hardened';
  return crypto.createHash('sha256').update(rawSecret).digest();
}

/**
 * Generates an HMAC-SHA256 signed challenge token bound to a slug and server timestamp.
 */
export function createChallengeToken(slug: string): string {
  const payload = {
    slug,
    iat: Date.now(),
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifyChallengeToken(
  token: string,
  expectedSlug: string
): { valid: boolean; issuedAt: number; reason?: string } {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) {
      return { valid: false, issuedAt: 0, reason: 'Malformed token' };
    }
    const [encodedPayload, providedSig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSigningKey())
      .update(encodedPayload)
      .digest('base64url');

    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { valid: false, issuedAt: 0, reason: 'Invalid signature' };
    }

    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf-8'));
    if (parsed.slug !== expectedSlug || typeof parsed.iat !== 'number') {
      return { valid: false, issuedAt: 0, reason: 'Slug mismatch' };
    }

    // Expire challenge tokens after 5 minutes
    if (Date.now() - parsed.iat > 300_000) {
      return { valid: false, issuedAt: parsed.iat, reason: 'Token expired' };
    }

    return { valid: true, issuedAt: parsed.iat };
  } catch {
    return { valid: false, issuedAt: 0, reason: 'Verification failed' };
  }
}
