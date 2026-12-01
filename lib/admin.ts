import crypto from 'crypto';
import { cookies, headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { del, list, put } from '@vercel/blob';
import { getSigningKey } from './security';
import { AuthUser, listAllUsers } from './auth';
import {
  getLinkBySlug,
  PERMANENT_SLUG,
  listAllLinks,
  LinkRecord,
  getRecentSiteEvents,
  getSiteStatsSummary,
  getToolTrafficBreakdownFromDb,
  getTrafficSourcesFromDb,
  getBrowserBreakdownFromDb,
  getTrafficTimeSeriesFromDb,
  HourlyTrafficPoint,
  DailyTrafficPoint,
  SiteEventRecord,
  recordSiteEvent,
  registerOwnerIpInDb,
  isOwnerIpInDb,
  resetAllDatabaseStats,
} from './db';

export const ADMIN_COOKIE_NAME = 'safelink_admin_session';
export const OWNER_PC_COOKIE_NAME = 'safelink_owner_pc';
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const OWNER_PC_MAX_AGE_SEC = 10 * 365 * 24 * 60 * 60; // 10 years

export interface SiteVisitRecord {
  id: string;
  path: string;
  device: 'Mobile' | 'Desktop';
  country: string;
  timestamp: string;
}

export interface ToolPerformanceItem {
  id: 'shortener' | 'video' | 'clipper' | 'pdf' | 'blog';
  name: string;
  banglaName: string;
  totalVisits: number;
  todayVisits: number;
  sharePct: number;
  avgDurationSec: number;
  toolUses: number;
  extraNote: string;
  isTopWinner: boolean;
}

export interface TopVisitedPageItem {
  path: string;
  label: string;
  visits: number;
  todayVisits: number;
  avgDurationSec: number;
  sharePct: number;
}

export interface TargetAdvisorSummary {
  hasTraffic: boolean;
  winningToolId: 'shortener' | 'video' | 'clipper' | 'pdf' | 'blog' | null;
  headline: string;
  summary: string;
  actionTip: string;
}

export interface TrafficSourceStatItem {
  source: string;
  banglaLabel: string;
  category: 'search' | 'social' | 'direct' | 'other';
  totalVisits: number;
  todayVisits: number;
  sharePct: number;
}

export interface BrowserStatItem {
  browser: string;
  totalVisits: number;
  todayVisits: number;
  sharePct: number;
}

export interface AdminStatsPayload {
  dbConnected: boolean;
  dbLatencyMs: number;
  ownerPcProtected: boolean;
  totalVisits: number;
  todayVisits: number;
  totalLinks: number;
  totalClicks: number;
  deviceBreakdown: { mobile: number; desktop: number };
  topCountries: Array<{ country: string; count: number }>;
  trafficSources: TrafficSourceStatItem[];
  browserBreakdown: BrowserStatItem[];
  toolPerformance: ToolPerformanceItem[];
  topPages: TopVisitedPageItem[];
  targetAdvisor: TargetAdvisorSummary;
  hourly24h: HourlyTrafficPoint[];
  daily30d: DailyTrafficPoint[];
  recentVisits: SiteVisitRecord[];
  recentActivities: SiteEventRecord[];
  allLinks: LinkRecord[];
  totalUsers: number;
  users: AuthUser[];
  permanentLink: {
    slug: string;
    clicks: number;
    original_url: string;
    updated_at?: string;
    is_active: boolean;
  };
}

const memoryVisits: SiteVisitRecord[] = [];
const isBlobConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

function safeCompareSecret(provided: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

/**
 * Verifies admin credentials against server-side environment secrets.
 */
export function verifyAdminCredentials(username: string, password: string): boolean {
  const expectedUser = (process.env.ADMIN_USERNAME || 'sl_admin_786').trim();
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedPass) return false;

  const input = username.trim().toLowerCase();
  // Only allow exact secret username or official admin email (never generic 'admin')
  const matchesUser =
    safeCompareSecret(username.trim(), expectedUser) ||
    input === expectedUser.toLowerCase() ||
    input === 'admin@safelinknow.xyz';

  return matchesUser && safeCompareSecret(password, expectedPass);
}

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);
}

function createAdminToken(username: string): string {
  const payload = {
    role: 'admin',
    username,
    exp: Date.now() + ADMIN_SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(`admin:${encoded}`)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): { username: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, providedSig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSigningKey())
      .update(`admin:${encoded}`)
      .digest('base64url');

    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
    if (parsed.role !== 'admin' || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return { username: String(parsed.username || 'admin') };
  } catch {
    return null;
  }
}

function createOwnerPcToken(): string {
  const marker = 'owner_pc_v1';
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(`owner:${marker}`)
    .digest('base64url')
    .slice(0, 24);
  return `${marker}.${sig}`;
}

export function verifyOwnerPcToken(token?: string | null): boolean {
  if (!token) return false;
  const expected = createOwnerPcToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function setOwnerPcCookie(res: NextResponse): void {
  // Non-httpOnly so VisitTracker on the client can also skip beacons immediately without network round-trips,
  // while HMAC signature guarantees external users cannot forge the cookie.
  res.cookies.set(OWNER_PC_COOKIE_NAME, createOwnerPcToken(), {
    httpOnly: false,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: OWNER_PC_MAX_AGE_SEC,
  });
}

export function extractClientIp(hdrs: { get(name: string): string | null }): string {
  return (
    hdrs.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    hdrs.get('x-real-ip')?.trim() ||
    ''
  );
}

/**
 * Checks whether an incoming API NextRequest comes from the Admin/Owner PC
 * (via signed 10-year owner cookie, active admin session cookie, or registered owner IP).
 */
export async function isOwnerRequest(req: NextRequest): Promise<boolean> {
  const ownerCookie = req.cookies.get(OWNER_PC_COOKIE_NAME)?.value;
  if (verifyOwnerPcToken(ownerCookie)) return true;

  const adminCookie = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (adminCookie && verifyAdminToken(adminCookie)) return true;

  const ip = extractClientIp(req.headers);
  if (ip && (await isOwnerIpInDb(ip))) return true;

  return false;
}

/**
 * Checks Owner PC status inside Server Components (e.g. /s/[code] and /[slug]).
 */
export async function isOwnerServerContext(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const ownerCookie = cookieStore.get(OWNER_PC_COOKIE_NAME)?.value;
    if (verifyOwnerPcToken(ownerCookie)) return true;

    const adminCookie = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (adminCookie && verifyAdminToken(adminCookie)) return true;

    const headerList = await headers();
    const ip = extractClientIp(headerList);
    if (ip && (await isOwnerIpInDb(ip))) return true;
  } catch {
    // ignore
  }
  return false;
}

export async function registerOwnerDeviceFromRequest(
  req: NextRequest | Request,
  res: NextResponse
): Promise<void> {
  setOwnerPcCookie(res);
  const ip = extractClientIp(req.headers);
  if (ip) {
    await registerOwnerIpInDb(ip).catch(() => {});
  }
}

export async function getAdminSession(): Promise<{ username: string } | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!raw) return null;
    return verifyAdminToken(raw);
  } catch {
    return null;
  }
}

export function setAdminSessionCookie(res: NextResponse, username: string): void {
  res.cookies.set(ADMIN_COOKIE_NAME, createAdminToken(username), {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 12 * 60 * 60,
  });
  setOwnerPcCookie(res);
}

export function clearAdminSessionCookie(res: NextResponse): void {
  // Only clear admin session; intentionally preserve OWNER_PC_COOKIE_NAME so Owner PC stays excluded!
  res.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

/**
 * Records a verified non-owner human website visit to Neon PostgreSQL.
 * Returns the inserted site_events row ID so session duration can update the same row cleanly.
 */
export async function recordSiteVisit(
  path: string,
  device: 'Mobile' | 'Desktop',
  country: string,
  durationSec = 0,
  trafficSource = 'Direct',
  browser = 'Unknown'
): Promise<number | null> {
  const cleanPath = path.slice(0, 120) || '/';

  const eventId = await recordSiteEvent({
    event_type: 'page_view',
    path: cleanPath,
    details: 'Website page visit',
    device,
    country: country || 'Unknown',
    traffic_source: trafficSource || 'Direct',
    browser: browser || 'Unknown',
    duration_sec: durationSec,
  }).catch(() => null);

  if (!eventId) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    memoryVisits.unshift({
      id,
      path: cleanPath,
      device,
      country: country || 'Unknown',
      timestamp: new Date().toISOString(),
    });
    if (memoryVisits.length > 500) memoryVisits.pop();
  }

  return eventId;
}

/**
 * Wipes all test/historical visitor logs, shortened links, click counts, and Blob visit backups to 0,
 * while preserving registered Owner PC recognition.
 */
export async function resetAllPlatformData(): Promise<boolean> {
  memoryVisits.length = 0;

  if (isBlobConfigured()) {
    try {
      let cursor: string | undefined;
      do {
        const page = await list({ prefix: 'visits/', limit: 500, cursor });
        if (page.blobs.length > 0) {
          await del(page.blobs.map((b) => b.url));
        }
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
    } catch (err) {
      console.error('Blob visits cleanup error:', err);
    }
  }

  return await resetAllDatabaseStats();
}

function describePagePath(p: string): string {
  if (p === '/') return 'URL Shortener (Home)';
  if (p === '/pdf-converter') return 'PDF Converter Hub';
  if (p.startsWith('/pdf-converter/')) {
    const sub = p.replace('/pdf-converter/', '').replace(/-/g, ' ');
    return `PDF Tool: ${sub.toUpperCase()}`;
  }
  if (p === '/video-downloader') return 'Social Video Downloader Hub';
  if (p.startsWith('/video-downloader/')) {
    const sub = p.replace('/video-downloader/', '').replace(/-/g, ' ');
    return `Video Tool: ${sub}`;
  }
  if (p === '/video-clipper') return 'AI Video Clipper Studio';
  if (p.startsWith('/video-clipper/')) {
    const sub = p.replace('/video-clipper/', '').replace(/-/g, ' ');
    return `AI Clipper: ${sub}`;
  }
  if (p === '/blog') return 'SEO Blog & Guides Hub';
  if (p.startsWith('/blog/')) {
    const slug = p.replace('/blog/', '').slice(0, 42);
    return `Guide: ${slug}`;
  }
  return p;
}

const CORE_SOURCE_META: Record<
  string,
  { banglaLabel: string; category: 'search' | 'social' | 'direct' | 'other' }
> = {
  'Google Search': { banglaLabel: 'গুগল সার্চ (SEO)', category: 'search' },
  Facebook: { banglaLabel: 'ফেসবুক', category: 'social' },
  Instagram: { banglaLabel: 'ইনস্টাগ্রাম', category: 'social' },
  'X (Twitter)': { banglaLabel: 'টুইটার / X', category: 'social' },
  TikTok: { banglaLabel: 'টিকটক', category: 'social' },
  Messenger: { banglaLabel: 'মেসেঞ্জার', category: 'social' },
  YouTube: { banglaLabel: 'ইউটিউব', category: 'social' },
  WhatsApp: { banglaLabel: 'হোয়াটসঅ্যাপ', category: 'social' },
  Telegram: { banglaLabel: 'টেলিগ্রাম', category: 'social' },
  Reddit: { banglaLabel: 'রেডিট', category: 'social' },
  Pinterest: { banglaLabel: 'পিন্টারেস্ট', category: 'social' },
  LinkedIn: { banglaLabel: 'লিংকডইন', category: 'social' },
  'Bing / Search': { banglaLabel: 'বিং ও অন্যান্য সার্চ', category: 'search' },
  'AI Search': { banglaLabel: 'AI সার্চ (ChatGPT/Gemini)', category: 'search' },
  Referral: { banglaLabel: 'অন্যান্য ওয়েবসাইট লিংক', category: 'other' },
  Direct: { banglaLabel: 'সরাসরি লিংক / অ্যাপ', category: 'direct' },
};

const ALWAYS_SHOWN_SOURCES = [
  'Google Search',
  'Facebook',
  'Instagram',
  'Telegram',
  'WhatsApp',
  'X (Twitter)',
  'TikTok',
  'Messenger',
  'YouTube',
  'Reddit',
  'Pinterest',
  'Direct',
];

/**
 * Aggregates real public website traffic, shortened links, registered user details,
 * tool-by-tool performance, and target growth recommendations directly from Neon PostgreSQL.
 */
export async function getAdminAnalytics(): Promise<AdminStatsPayload> {
  const [
    users,
    permLink,
    dbSummary,
    recentEvents,
    allLinks,
    toolBreakdown,
    timeSeries,
    sourceRows,
    browserRows,
  ] = await Promise.all([
    listAllUsers().catch(() => []),
    getLinkBySlug(PERMANENT_SLUG).catch(() => null),
    getSiteStatsSummary().catch(() => ({
      totalLinks: 0,
      totalClicks: 0,
      totalVisits: 0,
      todayVisits: 0,
      dbHealthy: false,
      latencyMs: 999,
    })),
    getRecentSiteEvents(50).catch(() => []),
    listAllLinks(150, false).catch(() => []),
    getToolTrafficBreakdownFromDb().catch(() => ({ categories: [], topPages: [] })),
    getTrafficTimeSeriesFromDb().catch(() => ({ hourly24h: [], daily30d: [] })),
    getTrafficSourcesFromDb().catch(() => []),
    getBrowserBreakdownFromDb().catch(() => []),
  ]);

  const totalVisits = dbSummary.dbHealthy ? dbSummary.totalVisits : memoryVisits.length;
  const todayVisits = dbSummary.dbHealthy
    ? dbSummary.todayVisits
    : memoryVisits.filter(
        (v) => new Date(v.timestamp).getTime() >= Date.now() - 24 * 60 * 60 * 1000
      ).length;

  const pageViewEvents = recentEvents.filter((ev) => ev.event_type === 'page_view');

  const recentVisits: SiteVisitRecord[] = pageViewEvents.map((ev) => ({
    id: String(ev.id || `${Date.now()}`),
    path: ev.path,
    device: (ev.device === 'Mobile' ? 'Mobile' : 'Desktop') as 'Mobile' | 'Desktop',
    country: ev.country || 'Unknown',
    timestamp: ev.created_at || new Date().toISOString(),
  }));

  const deviceBreakdown = pageViewEvents.reduce(
    (acc, v) => {
      if (v.device === 'Mobile') acc.mobile += 1;
      else acc.desktop += 1;
      return acc;
    },
    { mobile: 0, desktop: 0 }
  );

  const countryMap = new Map<string, number>();
  for (const v of pageViewEvents) {
    const c = v.country || 'Unknown';
    countryMap.set(c, (countryMap.get(c) || 0) + 1);
  }

  const topCountries = Array.from(countryMap.entries())
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const publicLinksCount = allLinks.filter((l) => !l.is_owner).length;
  const totalCalculatedClicks = allLinks.reduce((acc, cur) => acc + (cur.clicks || 0), 0);
  const finalTotalLinks = dbSummary.dbHealthy ? dbSummary.totalLinks : publicLinksCount;
  const finalTotalClicks = dbSummary.dbHealthy ? dbSummary.totalClicks : totalCalculatedClicks;

  const catMap = new Map(toolBreakdown.categories.map((c) => [c.category, c]));
  const baseDefs: Array<{
    id: 'shortener' | 'video' | 'clipper' | 'pdf' | 'blog';
    name: string;
    banglaName: string;
    extraNote: string;
  }> = [
    {
      id: 'shortener',
      name: 'URL Shortener & Smart Gate',
      banglaName: 'লিংক শর্টেনার',
      extraNote: `${finalTotalLinks} links created • ${finalTotalClicks} clicks`,
    },
    {
      id: 'clipper',
      name: 'AI YouTube Video Clipper',
      banglaName: 'এআই ভিডিও ক্লিপার (9:16)',
      extraNote: 'YouTube to Shorts & Auto Subtitles',
    },
    {
      id: 'video',
      name: 'Social Video Downloader',
      banglaName: 'ভিডিও ডাউনলোডার',
      extraNote: 'TikTok No-Watermark, MP3, Reels & X',
    },
    {
      id: 'pdf',
      name: 'PDF Converter Suite',
      banglaName: 'পিডিএফ কনভার্টার (৭টি টুল)',
      extraNote: 'Compress, Merge, Split, JPG ↔ PDF, Lock',
    },
    {
      id: 'blog',
      name: 'SEO Blog & Guides',
      banglaName: 'এসইও ব্লগ ও গাইড',
      extraNote: '12 Google search entry articles',
    },
  ];

  const totalCategorizedVisits = baseDefs.reduce(
    (sum, d) => sum + (catMap.get(d.id)?.total_visits || 0),
    0
  );
  const denom = Math.max(totalVisits, totalCategorizedVisits, 1);

  // Determine #1 winning tool if there is real traffic
  let winningToolId: 'shortener' | 'video' | 'clipper' | 'pdf' | 'blog' | null = null;
  if (totalCategorizedVisits > 0) {
    const sorted = [...baseDefs].sort((a, b) => {
      const ca = catMap.get(a.id);
      const cb = catMap.get(b.id);
      const diffVisits = (cb?.total_visits || 0) - (ca?.total_visits || 0);
      if (diffVisits !== 0) return diffVisits;
      const diffToday = (cb?.today_visits || 0) - (ca?.today_visits || 0);
      if (diffToday !== 0) return diffToday;
      return (cb?.avg_duration_sec || 0) - (ca?.avg_duration_sec || 0);
    });
    if ((catMap.get(sorted[0].id)?.total_visits || 0) > 0) {
      winningToolId = sorted[0].id;
    }
  }

  const toolPerformance: ToolPerformanceItem[] = baseDefs.map((d) => {
    const row = catMap.get(d.id);
    const visits = row?.total_visits || 0;
    return {
      id: d.id,
      name: d.name,
      banglaName: d.banglaName,
      totalVisits: visits,
      todayVisits: row?.today_visits || 0,
      sharePct: totalCategorizedVisits > 0 ? Math.round((visits / denom) * 100) : 0,
      avgDurationSec: row?.avg_duration_sec || 0,
      toolUses: row?.tool_uses || 0,
      extraNote: d.extraNote,
      isTopWinner: winningToolId === d.id,
    };
  });

  const topPages: TopVisitedPageItem[] = toolBreakdown.topPages.map((p) => ({
    path: p.path,
    label: describePagePath(p.path),
    visits: p.visits,
    todayVisits: p.today_visits,
    avgDurationSec: p.avg_duration_sec,
    sharePct: totalVisits > 0 ? Math.min(100, Math.round((p.visits / totalVisits) * 100)) : 0,
  }));

  let targetAdvisor: TargetAdvisorSummary;
  if (!winningToolId || totalVisits === 0) {
    targetAdvisor = {
      hasTraffic: false,
      winningToolId: null,
      headline: 'রিয়েল ডেটা ট্র্যাকিং প্রস্তুত — আসল ভিজিটর আসা শুরু করলেই সেরা টুল দেখাবে',
      summary:
        'বর্তমানে কাউন্টার ০ থেকে শুরু হয়েছে। গুগল সার্চ বা সোশ্যাল মিডিয়া থেকে ভিজিটর ঢোকা মাত্রই এখানে অটোমেটিক বিশ্লেষণ দেখাবে কোন টুলে সবচেয়ে বেশি মানুষ আসছে এবং কতক্ষণ থাকছে।',
      actionTip:
        'দ্রুত রেজাল্ট পেতে TikTok No-Watermark Downloader, Compress PDF Under 100KB এবং Facebook-Safe Shortener লিংকগুলো শেয়ার করুন।',
    };
  } else {
    const winner = toolPerformance.find((t) => t.id === winningToolId)!;
    const topPage = topPages[0];
    const tipsByTool: Record<'shortener' | 'video' | 'clipper' | 'pdf' | 'blog', string> = {
      clipper:
        'পরামর্শ: আপনার AI YouTube Video Clipper-এ ক্রিয়েটরদের দারুণ সাড়া পাওয়া যাচ্ছে! এখন YouTube to Shorts ও বাংলা অটো-সাবটাইটেল ফিচার নিয়ে শর্টস/রিলস পোস্ট করলে অর্গানিক ইউজার আরও দ্রুত বাড়বে।',
      video:
        'পরামর্শ: আপনার Video Downloader-এ মানুষ সবচেয়ে বেশি আগ্রহ দেখাচ্ছে! এখন TikTok No-Watermark, TikTok MP3 ও Facebook Reels সাব-পেজগুলো নিয়ে শর্ট ভিডিও ও ব্যাকলিংক বাড়ালে ভিজিটর কয়েকগুণ দ্রুত বাড়বে।',
      pdf:
        'পরামর্শ: PDF Converter টুলটিতে সবচেয়ে বেশি ভিজিটর আসছে! এখন Compress PDF Under 100KB/200KB ও Merge PDF পেজগুলোতে ফোকাস করে আরও গাইড পোস্ট দিলে গুগলে দ্রুত স্থায়ী র‍্যাংক পাবেন।',
      shortener:
        'পরামর্শ: আপনার Facebook-Safe URL Shortener সবচেয়ে এগিয়ে আছে! ফেসবুক গ্রুপ, পেজ ও ক্রিয়েটর কমিউনিটিতে শর্টেনারটি প্রচার করলে ডোমেইন অথরিটি ও ডিরেক্ট ইউজার দ্রুত বাড়বে।',
      blog:
        'পরামর্শ: গুগল সার্চ থেকে আপনার SEO Blog/Guides পেজগুলোতে সবচেয়ে বেশি ট্রাফিক ঢুকছে! যে আর্টিকেলে বেশি ভিজিটর আসছে সেই বিষয়ে আরও ৩-৪টি নতুন আর্টিকেল যোগ করলে ট্রাফিক দ্বিগুণ হবে।',
    };

    targetAdvisor = {
      hasTraffic: true,
      winningToolId,
      headline: `🏆 সবচেয়ে এগিয়ে থাকা টুল: ${winner.name} (${winner.banglaName}) — মোট ট্রাফিকের ${winner.sharePct}%`,
      summary: `এই সেকশনে মোট ${winner.totalVisits} জন ভিজিটর এসেছে (গত ২৪ ঘণ্টায় +${winner.todayVisits} জন, গড় অবস্থান ${winner.avgDurationSec || 3}s)${
        topPage ? `। এককভাবে সবচেয়ে জনপ্রিয় পেজ: ${topPage.path} (${topPage.visits} ভিজিট)।` : '।'
      }`,
      actionTip: tipsByTool[winningToolId],
    };
  }

  // Build unified Traffic Sources list (always shows major search/social channels + any detected sources, sorted by visits)
  const sourceMap = new Map<string, { total: number; today: number }>();
  for (const name of ALWAYS_SHOWN_SOURCES) {
    sourceMap.set(name, { total: 0, today: 0 });
  }
  for (const row of sourceRows) {
    const key = row.source || 'Direct';
    const prev = sourceMap.get(key) || { total: 0, today: 0 };
    sourceMap.set(key, {
      total: prev.total + (row.total_visits || 0),
      today: prev.today + (row.today_visits || 0),
    });
  }

  const totalSourceEvents = Array.from(sourceMap.values()).reduce((s, v) => s + v.total, 0);
  const sourceDenom = Math.max(totalSourceEvents, 1);

  const trafficSources: TrafficSourceStatItem[] = Array.from(sourceMap.entries())
    .map(([src, counts]) => {
      const meta = CORE_SOURCE_META[src] || {
        banglaLabel: src,
        category: 'other' as const,
      };
      return {
        source: src,
        banglaLabel: meta.banglaLabel,
        category: meta.category,
        totalVisits: counts.total,
        todayVisits: counts.today,
        sharePct: totalSourceEvents > 0 ? Math.round((counts.total / sourceDenom) * 100) : 0,
      };
    })
    .sort((a, b) => {
      if (b.totalVisits !== a.totalVisits) return b.totalVisits - a.totalVisits;
      if (b.todayVisits !== a.todayVisits) return b.todayVisits - a.todayVisits;
      return ALWAYS_SHOWN_SOURCES.indexOf(a.source) - ALWAYS_SHOWN_SOURCES.indexOf(b.source);
    });

  // Build Browser Breakdown (always lists major browsers + any detected in-app browsers)
  const coreBrowsers = [
    'Google Chrome',
    'Safari',
    'Facebook Browser',
    'Samsung Internet',
    'Microsoft Edge',
    'Firefox',
    'Opera',
  ];
  const browserMap = new Map<string, { total: number; today: number }>();
  for (const b of coreBrowsers) {
    browserMap.set(b, { total: 0, today: 0 });
  }
  for (const row of browserRows) {
    // Keep pre-tracking legacy rows labeled clearly instead of mixing into "Other Browser"
    const key =
      !row.browser || row.browser === 'Unknown'
        ? 'Previous Visits (Old Data)'
        : row.browser;
    const prev = browserMap.get(key) || { total: 0, today: 0 };
    browserMap.set(key, {
      total: prev.total + (row.total_visits || 0),
      today: prev.today + (row.today_visits || 0),
    });
  }
  const totalBrowserEvents = Array.from(browserMap.values()).reduce((s, v) => s + v.total, 0);
  const browserDenom = Math.max(totalBrowserEvents, 1);
  const browserBreakdown: BrowserStatItem[] = Array.from(browserMap.entries())
    .map(([browser, counts]) => ({
      browser,
      totalVisits: counts.total,
      todayVisits: counts.today,
      sharePct: totalBrowserEvents > 0 ? Math.round((counts.total / browserDenom) * 100) : 0,
    }))
    .sort((a, b) => {
      if (b.totalVisits !== a.totalVisits) return b.totalVisits - a.totalVisits;
      if (b.todayVisits !== a.todayVisits) return b.todayVisits - a.todayVisits;
      return coreBrowsers.indexOf(a.browser) - coreBrowsers.indexOf(b.browser);
    });

  return {
    dbConnected: dbSummary.dbHealthy,
    dbLatencyMs: dbSummary.latencyMs,
    ownerPcProtected: true,
    totalVisits,
    todayVisits,
    totalLinks: finalTotalLinks,
    totalClicks: finalTotalClicks,
    deviceBreakdown,
    topCountries,
    trafficSources,
    browserBreakdown,
    toolPerformance,
    topPages,
    targetAdvisor,
    hourly24h: timeSeries.hourly24h,
    daily30d: timeSeries.daily30d,
    recentVisits: recentVisits.slice(0, 20),
    recentActivities: recentEvents,
    allLinks,
    totalUsers: users.length,
    users,
    permanentLink: {
      slug: PERMANENT_SLUG,
      clicks: permLink?.clicks ?? 0,
      original_url: permLink?.original_url ?? '',
      updated_at: permLink?.updated_at || permLink?.created_at,
      is_active: Boolean(permLink),
    },
  };
}
