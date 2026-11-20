import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { get, list, put } from '@vercel/blob';
import { getSigningKey } from './security';
import { AuthUser, listAllUsers } from './auth';
import { getLinkBySlug, PERMANENT_SLUG } from './db';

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
  totalVisits: number;
  todayVisits: number;
  deviceBreakdown: { mobile: number; desktop: number };
  topCountries: Array<{ country: string; count: number }>;
  recentVisits: SiteVisitRecord[];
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
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass) return false;
  return (
    safeCompareSecret(username.trim(), expectedUser) &&
    safeCompareSecret(password, expectedPass)
  );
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
 * Records a human website visit to private Blob storage (or local memory fallback).
 */
export async function recordSiteVisit(
  path: string,
  device: 'Mobile' | 'Desktop',
  country: string
): Promise<void> {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const record: SiteVisitRecord = {
    id,
    path: path.slice(0, 120) || '/',
    device,
    country: country || 'Unknown',
    timestamp: new Date().toISOString(),
  };

  if (isBlobConfigured()) {
    await put(`visits/${id}.json`, JSON.stringify(record), {
      access: 'private',
      addRandomSuffix: false,
      contentType: 'application/json',
    });
    return;
  }

  memoryVisits.unshift(record);
  if (memoryVisits.length > 500) memoryVisits.pop();
}

/**
 * Aggregates full website traffic, registered user details, and permanent link status for the Admin Panel.
 */
export async function getAdminAnalytics(): Promise<AdminStatsPayload> {
  const [users, permLink] = await Promise.all([
    listAllUsers(),
    getLinkBySlug(PERMANENT_SLUG),
  ]);

  let totalVisits = 0;
  let todayVisits = 0;
  let recentVisits: SiteVisitRecord[] = [];

  const todayCutoff = Date.now() - 24 * 60 * 60 * 1000;

  if (isBlobConfigured()) {
    try {
      const visitsList = await list({ prefix: 'visits/', limit: 1000 });
      totalVisits = visitsList.blobs.length;
      todayVisits = visitsList.blobs.filter((b) => b.uploadedAt.getTime() >= todayCutoff).length;

      const newestBlobs = visitsList.blobs
        .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())
        .slice(0, 30);

      const loaded = await Promise.all(
        newestBlobs.map(async (b) => {
          try {
            const res = await get(b.pathname, { access: 'private', useCache: false });
            if (res && res.statusCode === 200) {
              const txt = await new Response(res.stream).text();
              return JSON.parse(txt) as SiteVisitRecord;
            }
          } catch {
            // ignore
          }
          return null;
        })
      );

      recentVisits = loaded.filter((v): v is SiteVisitRecord => v !== null);
    } catch {
      // ignore visit list error
    }
  } else {
    totalVisits = memoryVisits.length;
    todayVisits = memoryVisits.filter((v) => new Date(v.timestamp).getTime() >= todayCutoff).length;
    recentVisits = memoryVisits.slice(0, 30);
  }

  const deviceBreakdown = recentVisits.reduce(
    (acc, v) => {
      if (v.device === 'Mobile') acc.mobile += 1;
      else acc.desktop += 1;
      return acc;
    },
    { mobile: 0, desktop: 0 }
  );

  const countryMap = new Map<string, number>();
  for (const v of recentVisits) {
    const c = v.country || 'Unknown';
    countryMap.set(c, (countryMap.get(c) || 0) + 1);
  }

  const topCountries = Array.from(countryMap.entries())
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalVisits,
    todayVisits,
    deviceBreakdown,
    topCountries,
    recentVisits: recentVisits.slice(0, 20),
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

