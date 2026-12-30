import crypto from 'node:crypto';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { Redis } from '@upstash/redis';
import { customAlphabet } from 'nanoid';
import { getServiceSupabase, isSupabaseConfigured } from './supabase';
import { isSafeRedirectUrl } from './security';

/**
 * Link storage. The first configured backend wins:
 * Neon Postgres, then Upstash Redis, then Supabase, then process memory (local dev only).
 */

export const PERMANENT_SLUG = 'go';

const LINKS_PER_HOUR = 20;

const generateSlug = customAlphabet(
  '123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ',
  7
);

export interface LinkRecord {
  id: string;
  slug: string;
  original_url: string;
  clicks: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface BlockedDomain {
  domain: string;
  created_at: string;
}

type Sql = NeonQueryFunction<false, false>;

// Kept on globalThis so pages and API routes, which Next.js bundles separately, share it.
const memory = globalThis as unknown as {
  safelinkLinks?: Map<string, LinkRecord>;
  safelinkRateLimit?: Map<string, number[]>;
  safelinkLoginAttempts?: Map<string, number[]>;
  safelinkBlockedDomains?: Map<string, BlockedDomain>;
  safelinkEditKeys?: Map<string, string>;
};
export const memoryLinks = (memory.safelinkLinks ??= new Map());
const memoryRateLimit = (memory.safelinkRateLimit ??= new Map());
export const memoryLoginAttempts = (memory.safelinkLoginAttempts ??= new Map());
export const memoryBlockedDomains = (memory.safelinkBlockedDomains ??= new Map());
const memoryEditKeys = (memory.safelinkEditKeys ??= new Map());

let tablesReady = false;
let redisClient: Redis | null = null;

export async function getSql(): Promise<Sql | null> {
  const url =
    process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL;
  if (!url) return null;

  const sql = neon(url);
  if (!tablesReady) {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS links (
          slug TEXT PRIMARY KEY,
          original_url TEXT NOT NULL,
          clicks INTEGER DEFAULT 0,
          is_active BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `;
      await sql`ALTER TABLE links ADD COLUMN IF NOT EXISTS edit_key_hash TEXT;`;
      await sql`
        CREATE TABLE IF NOT EXISTS ip_rate_limits (
          id SERIAL PRIMARY KEY,
          ip TEXT NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_ip_rate_limits_window ON ip_rate_limits (ip, created_at);
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS admin_login_attempts (
          id SERIAL PRIMARY KEY,
          ip TEXT NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS blocked_domains (
          domain TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `;
      tablesReady = true;
    } catch (err) {
      console.error('Table init error:', err);
    }
  }
  return sql;
}

function getRedis(): Redis | null {
  if (redisClient) return redisClient;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) redisClient = new Redis({ url, token });
  return redisClient;
}

export function toLinkRecord(row: Record<string, any>): LinkRecord {
  return {
    id: row.slug,
    slug: row.slug,
    original_url: row.original_url,
    clicks: Number(row.clicks) || 0,
    is_active: Boolean(row.is_active),
    created_at: new Date(row.created_at).toISOString(),
    updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : undefined,
  };
}

/** True when no database is configured, so links live only in this process. */
export function isLocalMemoryStore(): boolean {
  const hasPostgres =
    process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL;
  return !hasPostgres && !getRedis() && !isSupabaseConfigured;
}

/** Allows at most `maxPerHour` link creations per IP in a rolling hour. */
export async function checkAndRecordIpRateLimit(
  ip: string,
  maxPerHour = LINKS_PER_HOUR
): Promise<{ allowed: boolean; remaining: number }> {
  const cleanIp = (ip || 'unknown').trim();

  const sql = await getSql();
  if (sql) {
    try {
      await sql`DELETE FROM ip_rate_limits WHERE created_at < NOW() - INTERVAL '2 hours';`;

      const rows = await sql`
        SELECT COUNT(*)::int AS count
        FROM ip_rate_limits
        WHERE ip = ${cleanIp} AND created_at > NOW() - INTERVAL '1 hour';
      `;
      const count = Number(rows[0]?.count || 0);
      if (count >= maxPerHour) return { allowed: false, remaining: 0 };

      await sql`INSERT INTO ip_rate_limits (ip, created_at) VALUES (${cleanIp}, NOW());`;
      return { allowed: true, remaining: maxPerHour - count - 1 };
    } catch (err) {
      console.error('Neon rate limit error:', err);
    }
  }

  const now = Date.now();
  const recent = (memoryRateLimit.get(cleanIp) || []).filter((t: number) => t > now - 3_600_000);
  if (recent.length >= maxPerHour) return { allowed: false, remaining: 0 };

  recent.push(now);
  memoryRateLimit.set(cleanIp, recent);
  return { allowed: true, remaining: maxPerHour - recent.length };
}

/**
 * Creates a link with a unique code and points /go at the same destination.
 * `edit_key` is the only copy of the secret that lets its holder change the destination.
 */
export async function createUniqueLink(
  originalUrl: string
): Promise<LinkRecord & { edit_key?: string }> {
  const link = await saveLink(generateSlug(), originalUrl);

  try {
    await saveLink(PERMANENT_SLUG, originalUrl, await getLinkBySlug(PERMANENT_SLUG));
  } catch (err) {
    console.error('Failed to update /go:', err);
  }

  return { ...link, edit_key: await issueEditKey(link.slug) };
}

function hashEditKey(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

/** Stores a hash of a new random key. Returns undefined when the link cannot be made editable. */
async function issueEditKey(slug: string): Promise<string | undefined> {
  const key = crypto.randomBytes(24).toString('base64url');
  const hash = hashEditKey(key);

  try {
    const sql = await getSql();
    if (sql) {
      const rows = await sql`
        UPDATE links SET edit_key_hash = ${hash} WHERE slug = ${slug} RETURNING slug;
      `;
      return rows[0] ? key : undefined;
    }

    const redis = getRedis();
    if (redis) {
      await redis.set(`editkey:${slug}`, hash);
      return key;
    }
  } catch (err) {
    console.error('Failed to save edit key:', err);
    return undefined;
  }

  // Supabase has no column for the key, so those links are not editable
  if (isSupabaseConfigured) return undefined;
  memoryEditKeys.set(slug, hash);
  return key;
}

export async function isEditKeyValid(slug: string, key: string): Promise<boolean> {
  let stored: string | null | undefined;
  const sql = await getSql();
  const redis = getRedis();
  if (sql) {
    const rows = await sql`SELECT edit_key_hash FROM links WHERE slug = ${slug};`;
    stored = rows[0]?.edit_key_hash;
  } else if (redis) {
    stored = await redis.get<string>(`editkey:${slug}`);
  } else {
    stored = memoryEditKeys.get(slug);
  }
  if (!key || !stored) return false;

  const a = Buffer.from(hashEditKey(key));
  const b = Buffer.from(String(stored));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Changes where an active link leads; the code and clicks stay the same. /go follows if it had the
 * old destination. Returns null for links that are missing or were turned off by the admin.
 * Errors are thrown so an unsaved change is never reported as saved.
 */
export async function updateLinkDestination(
  slug: string,
  originalUrl: string
): Promise<LinkRecord | null> {
  const current = await getLinkBySlug(slug);
  if (!current || slug === PERMANENT_SLUG) return null;

  const sql = await getSql();
  if (sql) {
    const rows = await sql`
      UPDATE links SET original_url = ${originalUrl}, updated_at = NOW()
      WHERE slug = ${slug} AND is_active = TRUE
      RETURNING slug, original_url, clicks, is_active, created_at, updated_at;
    `;
    if (!rows[0]) return null;
    await sql`
      UPDATE links SET original_url = ${originalUrl}, updated_at = NOW()
      WHERE slug = ${PERMANENT_SLUG} AND original_url = ${current.original_url};
    `;
    return toLinkRecord(rows[0]);
  }

  const updated = { ...current, original_url: originalUrl, updated_at: new Date().toISOString() };
  const go = await getLinkBySlug(PERMANENT_SLUG);
  const changed: LinkRecord[] = [updated];
  if (go?.original_url === current.original_url) changed.push({ ...go, original_url: originalUrl });

  const redis = getRedis();
  for (const link of changed) {
    if (redis) await redis.set(`link:${link.slug}`, JSON.stringify(link));
    else memoryLinks.set(link.slug, link);
  }
  return updated;
}

async function saveLink(
  slug: string,
  originalUrl: string,
  existing: LinkRecord | null = null
): Promise<LinkRecord> {
  const now = new Date().toISOString();
  const record: LinkRecord = {
    id: slug,
    slug,
    original_url: originalUrl,
    clicks: existing?.clicks ?? 0,
    is_active: true,
    created_at: existing?.created_at ?? now,
    updated_at: now,
  };

  const sql = await getSql();
  if (sql) {
    try {
      const rows = await sql`
        INSERT INTO links (slug, original_url, clicks, is_active, updated_at)
        VALUES (${slug}, ${originalUrl}, ${record.clicks}, TRUE, NOW())
        ON CONFLICT (slug) DO UPDATE
        SET original_url = EXCLUDED.original_url,
            is_active = TRUE,
            updated_at = NOW()
        RETURNING slug, original_url, clicks, is_active, created_at, updated_at;
      `;
      if (rows[0]) return toLinkRecord(rows[0]);
    } catch (err) {
      console.error('Neon saveLink error:', err);
    }
  }

  const redis = getRedis();
  if (redis) {
    try {
      await redis.set(`link:${slug}`, JSON.stringify(record));
      if (!existing) await redis.set(`clicks:${slug}`, 0);
      await redis.zadd('links:index', { score: Date.now(), member: slug });
      return record;
    } catch (err) {
      console.error('Redis saveLink error:', err);
    }
  }

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await getServiceSupabase()
        .from('links')
        .upsert(
          { slug, original_url: originalUrl, clicks: record.clicks, is_active: true },
          { onConflict: 'slug' }
        )
        .select('slug, original_url, clicks, is_active, created_at')
        .single();
      if (error) throw error;
      return toLinkRecord(data);
    } catch (err) {
      console.error('Supabase saveLink error:', err);
    }
  }

  memoryLinks.set(slug, record);
  return record;
}

/** Returns the newest active link, or the /go record when only that is available. */
export async function getLatestLink(): Promise<LinkRecord | null> {
  const sql = await getSql();
  if (sql) {
    try {
      const rows = await sql`
        SELECT slug, original_url, clicks, is_active, created_at, updated_at
        FROM links
        WHERE is_active = TRUE AND slug != ${PERMANENT_SLUG}
        ORDER BY created_at DESC
        LIMIT 1;
      `;
      if (rows[0]) return toLinkRecord(rows[0]);
    } catch (err) {
      console.error('Neon getLatestLink error:', err);
    }
  }

  return getLinkBySlug(PERMANENT_SLUG);
}

export async function getLinkBySlug(slug: string): Promise<LinkRecord | null> {
  const sql = await getSql();
  if (sql) {
    try {
      const rows = await sql`
        SELECT slug, original_url, clicks, is_active, created_at, updated_at
        FROM links
        WHERE slug = ${slug} AND is_active = TRUE
        LIMIT 1;
      `;
      if (rows[0]) return toLinkRecord(rows[0]);
    } catch (err) {
      console.error('Neon getLinkBySlug error:', err);
    }
  }

  const redis = getRedis();
  if (redis) {
    try {
      const raw = await redis.get<string | LinkRecord>(`link:${slug}`);
      if (raw) {
        const link: LinkRecord = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!link.is_active) return null;
        const clicks = await redis.get<number>(`clicks:${slug}`);
        return { ...link, clicks: clicks ?? link.clicks ?? 0 };
      }
    } catch (err) {
      console.error('Redis getLinkBySlug error:', err);
    }
  }

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await getServiceSupabase()
        .from('links')
        .select('slug, original_url, clicks, is_active, created_at')
        .eq('slug', slug)
        .maybeSingle();
      if (error) throw error;
      if (data?.is_active) return toLinkRecord(data);
    } catch (err) {
      console.error('Supabase getLinkBySlug error:', err);
    }
  }

  const link = memoryLinks.get(slug);
  return link?.is_active ? link : null;
}

/** Resolves a slug to a destination that still passes URL validation. */
export async function resolveDestinationBySlug(slug: string): Promise<string | null> {
  const link = slug === PERMANENT_SLUG ? await getLatestLink() : await getLinkBySlug(slug);
  if (!link || !isSafeRedirectUrl(link.original_url)) return null;
  return (await isUrlBlocked(link.original_url)) ? null : link.original_url;
}

export async function incrementClicks(slug: string): Promise<number> {
  const sql = await getSql();
  if (sql) {
    try {
      const rows = await sql`
        UPDATE links SET clicks = clicks + 1 WHERE slug = ${slug} RETURNING clicks;
      `;
      if (rows[0]) return Number(rows[0].clicks) || 1;
    } catch (err) {
      console.error('Neon incrementClicks error:', err);
    }
  }

  const redis = getRedis();
  if (redis) {
    try {
      return await redis.incr(`clicks:${slug}`);
    } catch (err) {
      console.error('Redis incrementClicks error:', err);
    }
  }

  if (isSupabaseConfigured) {
    try {
      const { error } = await getServiceSupabase().rpc('increment_link_clicks', {
        link_slug: slug,
      });
      if (error) throw error;
      return 1;
    } catch (err) {
      console.error('Supabase incrementClicks error:', err);
    }
  }

  const link = memoryLinks.get(slug);
  if (!link) return 0;
  link.clicks += 1;
  return link.clicks;
}

/** Deactivates links older than 30 days that were never clicked. Neon only. */
export async function deactivateUnusedLinks(): Promise<number> {
  const sql = await getSql();
  if (!sql) return 0;

  const rows = await sql`
    UPDATE links
    SET is_active = FALSE, updated_at = NOW()
    WHERE clicks = 0
      AND slug != ${PERMANENT_SLUG}
      AND is_active = TRUE
      AND created_at < NOW() - INTERVAL '30 days'
    RETURNING slug;
  `;
  return rows.length;
}

/** True when the URL's host, or a parent domain of it, was blocked by the admin. */
export async function isUrlBlocked(url: string): Promise<boolean> {
  const host = new URL(url).hostname.toLowerCase().replace(/\.$/, '');

  const sql = await getSql();
  if (sql) {
    try {
      const rows = await sql`
        SELECT 1 FROM blocked_domains
        WHERE domain = ${host} OR RIGHT(${host}, LENGTH(domain) + 1) = '.' || domain
        LIMIT 1;
      `;
      return rows.length > 0;
    } catch (err) {
      console.error('Neon isUrlBlocked error:', err);
    }
  }

  return [...memoryBlockedDomains.keys()].some((d) => host === d || host.endsWith(`.${d}`));
}
