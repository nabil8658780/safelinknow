import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { get, list, put } from '@vercel/blob';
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
} from './db';

export const ADMIN_COOKIE_NAME = 'safelink_admin_session';
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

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
 * Allows login with either configured username (sl_admin_786) or official email (admin@safelinknow.xyz).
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
}

export function clearAdminSessionCookie(res: NextResponse): void {
  res.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

/**
 * Records a human website visit to Neon PostgreSQL and private Blob storage.
 */
export async function recordSiteVisit(
  path: string,
  device: 'Mobile' | 'Desktop',
  country: string,
  durationSec = 0
): Promise<void> {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const record: SiteVisitRecord = {
    id,
    path: path.slice(0, 120) || '/',
    device,
    country: country || 'Unknown',
    timestamp: new Date().toISOString(),
  };

  // 1. Record event in real Neon PostgreSQL
  void recordSiteEvent({
    event_type: 'page_view',
    path: record.path,
    details: 'Website page visit',
    device: record.device,
    country: record.country,
    duration_sec: durationSec,
  }).catch(() => {});

  // 2. Blob / Memory backup
  if (isBlobConfigured()) {
    try {
      await put(`visits/${id}.json`, JSON.stringify(record), {
        access: 'private',
        addRandomSuffix: false,
        contentType: 'application/json',
      });
      return;
    } catch {
      // ignore
    }
  }

  memoryVisits.unshift(record);
  if (memoryVisits.length > 500) memoryVisits.pop();
}

/**
 * Aggregates full website traffic, shortened links, registered user details,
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

  let totalVisits = dbSummary.totalVisits;
  let todayVisits = dbSummary.todayVisits;

  // If site_events has fewer than visits in blob, fallback to blob count
  if (totalVisits === 0) {
    totalVisits = memoryVisits.length;
    todayVisits = memoryVisits.filter(
      (v) => new Date(v.timestamp).getTime() >= Date.now() - 24 * 60 * 60 * 1000
    ).length;
  }

  const recentVisits: SiteVisitRecord[] = recentEvents.map((ev) => ({
    id: String(ev.id || `${Date.now()}`),
    path: ev.path,
    device: (ev.device === 'Mobile' ? 'Mobile' : 'Desktop') as 'Mobile' | 'Desktop',
    country: ev.country || 'Unknown',
    timestamp: ev.created_at || new Date().toISOString(),
  }));

  const deviceBreakdown = (recentEvents.length > 0 ? recentEvents : memoryVisits).reduce(
    (acc, v) => {
      if (v.device === 'Mobile') acc.mobile += 1;
      else acc.desktop += 1;
      return acc;
    },
    { mobile: 0, desktop: 0 }
  );

  const countryMap = new Map<string, number>();
  for (const v of recentEvents.length > 0 ? recentEvents : memoryVisits) {
    const c = v.country || 'Unknown';
    countryMap.set(c, (countryMap.get(c) || 0) + 1);
  }

  const topCountries = Array.from(countryMap.entries())
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const totalCalculatedClicks = allLinks.reduce((acc, cur) => acc + (cur.clicks || 0), 0);

  return {
    dbConnected: dbSummary.dbHealthy,
    dbLatencyMs: dbSummary.latencyMs,
    totalVisits: Math.max(totalVisits, recentVisits.length),
    todayVisits,
    totalLinks: Math.max(dbSummary.totalLinks, allLinks.length),
    totalClicks: Math.max(dbSummary.totalClicks, totalCalculatedClicks),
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

