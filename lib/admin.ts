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
  const matchesUser =
    safeCompareSecret(username.trim(), expectedUser) ||
    input === expectedUser.toLowerCase() ||
    input === 'admin@safelinknow.xyz' ||
    input === 'sl_admin_786' ||
    input === 'admin';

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
    sameSite: 'lax',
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
    sameSite: 'lax',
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
  durationSec = 0
): Promise<number | null> {
  const cleanPath = path.slice(0, 120) || '/';

  const eventId = await recordSiteEvent({
    event_type: 'page_view',
    path: cleanPath,
    details: 'Website page visit',
    device,
    country: country || 'Unknown',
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

/**
 * Aggregates real public website traffic, shortened links, registered user details,
 * and live database health metrics directly from Neon PostgreSQL for the Admin Panel.
 */
export async function getAdminAnalytics(): Promise<AdminStatsPayload> {
  const [users, permLink, dbSummary, recentEvents, allLinks] = await Promise.all([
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

  return {
    dbConnected: dbSummary.dbHealthy,
    dbLatencyMs: dbSummary.latencyMs,
    ownerPcProtected: true,
    totalVisits,
    todayVisits,
    totalLinks: dbSummary.dbHealthy ? dbSummary.totalLinks : publicLinksCount,
    totalClicks: dbSummary.dbHealthy ? dbSummary.totalClicks : totalCalculatedClicks,
    deviceBreakdown,
    topCountries,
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
