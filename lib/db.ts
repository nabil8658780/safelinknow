import { neon } from '@neondatabase/serverless';
import { Redis } from '@upstash/redis';
import { customAlphabet } from 'nanoid';
import { getServiceSupabase, isSupabaseConfigured, memoryStore } from './supabase';
import { isSafeRedirectUrl } from './security';

export const PERMANENT_SLUG = 'go';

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
  is_owner?: boolean;
  created_at: string;
  updated_at?: string;
}

function getNeon() {
  const connString =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL;
  if (!connString) return null;
  return neon(connString);
}

let _tableInitialized = false;
async function ensureLinksTable(sql: any) {
  if (_tableInitialized) return;
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS links (
        slug TEXT PRIMARY KEY,
        original_url TEXT NOT NULL,
        clicks INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE,
        is_owner BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;
    await sql`
      ALTER TABLE links ADD COLUMN IF NOT EXISTS is_owner BOOLEAN DEFAULT FALSE;
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS admin_owner_ips (
        ip TEXT PRIMARY KEY,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS admin_login_attempts (
        id SERIAL PRIMARY KEY,
        ip TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS admin_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS support_messages (
        id SERIAL PRIMARY KEY,
        session_id TEXT NOT NULL,
        sender TEXT NOT NULL,
        message TEXT NOT NULL,
        page_path TEXT DEFAULT '/',
        device TEXT DEFAULT 'Desktop',
        country TEXT DEFAULT 'Unknown',
        interaction_id TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_support_messages_session ON support_messages (session_id, created_at ASC);
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS link_history (
        id SERIAL PRIMARY KEY,
        slug TEXT NOT NULL,
        original_url TEXT NOT NULL,
        clicks INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS site_events (
        id SERIAL PRIMARY KEY,
        event_type TEXT NOT NULL,
        path TEXT NOT NULL,
        details TEXT,
        device TEXT DEFAULT 'Desktop',
        country TEXT DEFAULT 'Unknown',
        traffic_source TEXT DEFAULT 'Direct',
        duration_sec INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;
    await sql`
      ALTER TABLE site_events ADD COLUMN IF NOT EXISTS traffic_source TEXT DEFAULT 'Direct';
    `;
    await sql`
      ALTER TABLE site_events ADD COLUMN IF NOT EXISTS browser TEXT DEFAULT 'Unknown';
    `;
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
      CREATE INDEX IF NOT EXISTS idx_site_events_created ON site_events (created_at DESC);
    `;
    _tableInitialized = true;
  } catch (err) {
    console.error('Table init error:', err);
  }
}

// In-memory rate limiting fallback
const memoryRateLimit = new Map<string, number[]>();

/**
 * IP Rate Limiter: max 20 link creations per hour per IP.
 */
export async function checkAndRecordIpRateLimit(
  ip: string,
  maxPerHour = 20
): Promise<{ allowed: boolean; remaining: number }> {
  const cleanIp = (ip || 'unknown').trim();
  const sql = getNeon();

  if (sql) {
    try {
      await ensureLinksTable(sql);

      // Clean older records lazily
      await sql`
        DELETE FROM ip_rate_limits
        WHERE created_at < NOW() - INTERVAL '2 hours';
      `;

      const countRes = await sql`
        SELECT COUNT(*)::int AS count
        FROM ip_rate_limits
        WHERE ip = ${cleanIp} AND created_at > NOW() - INTERVAL '1 hour';
      `;
      const currentCount = Number(countRes[0]?.count || 0);

      if (currentCount >= maxPerHour) {
        return { allowed: false, remaining: 0 };
      }

      await sql`
        INSERT INTO ip_rate_limits (ip, created_at)
        VALUES (${cleanIp}, NOW());
      `;

      return { allowed: true, remaining: maxPerHour - currentCount - 1 };
    } catch (err) {
      console.error('Neon rate limit error:', err);
    }
  }

  // In-memory fallback
  const now = Date.now();
  const windowStart = now - 3600_000;
  const timestamps = (memoryRateLimit.get(cleanIp) || []).filter((t) => t > windowStart);

  if (timestamps.length >= maxPerHour) {
    return { allowed: false, remaining: 0 };
  }

  timestamps.push(now);
  memoryRateLimit.set(cleanIp, timestamps);
  return { allowed: true, remaining: maxPerHour - timestamps.length };
}

let _redis: Redis | null = null;
export function getRedis(): Redis | null {
  if (_redis) return _redis;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    _redis = new Redis({ url, token });
    return _redis;
  }
  return null;
}

/**
 * Creates a unique short link (e.g. /s/x7Kapc) and updates /go to point to it as latest.
 */
export async function createUniqueLink(
  originalUrl: string,
  isOwner = false
): Promise<LinkRecord> {
  const slug = generateSlug();
  const linkRecord = await saveLink(slug, originalUrl, null, isOwner);

  // Keep /go updated to the latest destination for fast redirection
  await saveOrUpdatePermanentLink(originalUrl).catch(() => {});

  return linkRecord;
}

/**
 * Retrieves the latest created link.
 */
export async function getLatestLink(): Promise<LinkRecord | null> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      const rows = await sql`
        SELECT slug, original_url, clicks, is_active, created_at, updated_at
        FROM links
        WHERE is_active = TRUE AND slug != ${PERMANENT_SLUG}
        ORDER BY created_at DESC
        LIMIT 1;
      `;
      if (rows && rows.length > 0) {
        const r = rows[0];
        return {
          id: r.slug,
          slug: r.slug,
          original_url: r.original_url,
          clicks: Number(r.clicks) || 0,
          is_active: Boolean(r.is_active),
          created_at: new Date(r.created_at).toISOString(),
          updated_at: new Date(r.updated_at).toISOString(),
        };
      }
    } catch (err) {
      console.error('getLatestLink error:', err);
    }
  }

  // Fallback to PERMANENT_SLUG
  return await getLinkBySlug(PERMANENT_SLUG);
}

/**
 * Saves or updates the single permanent short link ('go').
 */
export async function saveOrUpdatePermanentLink(originalUrl: string): Promise<LinkRecord> {
  const existing = await getLinkBySlug(PERMANENT_SLUG);
  const now = new Date().toISOString();
  const fallbackRecord: LinkRecord = {
    id: PERMANENT_SLUG,
    slug: PERMANENT_SLUG,
    original_url: originalUrl,
    clicks: existing?.clicks ?? 0,
    is_active: true,
    created_at: existing?.created_at ?? now,
    updated_at: now,
  };

  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      const rows = await sql`
        INSERT INTO links (slug, original_url, clicks, is_active, updated_at)
        VALUES (${PERMANENT_SLUG}, ${originalUrl}, ${fallbackRecord.clicks}, TRUE, NOW())
        ON CONFLICT (slug) DO UPDATE
        SET original_url = EXCLUDED.original_url,
            is_active = TRUE,
            updated_at = NOW()
        RETURNING slug, original_url, clicks, is_active, created_at, updated_at;
      `;
      if (rows && rows.length > 0) {
        const r = rows[0];
        const rec: LinkRecord = {
          id: r.slug,
          slug: r.slug,
          original_url: r.original_url,
          clicks: Number(r.clicks) || 0,
          is_active: Boolean(r.is_active),
          created_at: new Date(r.created_at).toISOString(),
          updated_at: new Date(r.updated_at).toISOString(),
        };
        memoryStore.set(PERMANENT_SLUG, rec);
        try {
          await sql`
            INSERT INTO link_history (slug, original_url, clicks, created_at)
            VALUES (${PERMANENT_SLUG}, ${originalUrl}, 0, NOW());
          `;
        } catch {
          // non-critical
        }
        return rec;
      }
    } catch (err) {
      console.error('Neon save error:', err);
    }
  }

  // Redis fallback
  const redis = getRedis();
  if (redis) {
    try {
      await redis.set(`link:${PERMANENT_SLUG}`, JSON.stringify(fallbackRecord));
      await redis.zadd('links:index', { score: Date.now(), member: PERMANENT_SLUG });
      memoryStore.set(PERMANENT_SLUG, fallbackRecord);
      return fallbackRecord;
    } catch (err) {
      console.error('Redis save error:', err);
    }
  }

  // In-memory fallback
  memoryStore.clear();
  memoryStore.set(PERMANENT_SLUG, fallbackRecord);
  return fallbackRecord;
}

/**
 * Creates and persists a short link with an arbitrary slug.
 */
export async function saveLink(
  slug: string,
  originalUrl: string,
  existing?: LinkRecord | null,
  isOwner = false
): Promise<LinkRecord> {
  const now = new Date().toISOString();
  const record: LinkRecord = {
    id: slug,
    slug,
    original_url: originalUrl,
    clicks: existing?.clicks ?? 0,
    is_active: true,
    is_owner: isOwner,
    created_at: existing?.created_at ?? now,
    updated_at: now,
  };

  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      const rows = await sql`
        INSERT INTO links (slug, original_url, clicks, is_active, is_owner, updated_at)
        VALUES (${slug}, ${originalUrl}, ${record.clicks}, TRUE, ${isOwner}, NOW())
        ON CONFLICT (slug) DO UPDATE
        SET original_url = EXCLUDED.original_url,
            is_active = TRUE,
            updated_at = NOW()
        RETURNING slug, original_url, clicks, is_active, is_owner, created_at, updated_at;
      `;
      if (rows && rows.length > 0) {
        const r = rows[0];
        const rec: LinkRecord = {
          id: r.slug,
          slug: r.slug,
          original_url: r.original_url,
          clicks: Number(r.clicks) || 0,
          is_active: Boolean(r.is_active),
          is_owner: Boolean(r.is_owner),
          created_at: new Date(r.created_at).toISOString(),
          updated_at: new Date(r.updated_at).toISOString(),
        };
        memoryStore.set(slug, rec);

        try {
          await sql`
            INSERT INTO link_history (slug, original_url, clicks, created_at)
            VALUES (${slug}, ${originalUrl}, 0, NOW());
          `;
        } catch {
          // non-critical
        }
        return rec;
      }
    } catch (err) {
      console.error('Neon saveLink error:', err);
    }
  }

  // Redis fallback
  const redis = getRedis();
  if (redis) {
    try {
      await redis.set(`link:${slug}`, JSON.stringify(record));
      if (!existing) {
        await redis.set(`clicks:${slug}`, 0);
      }
      await redis.zadd('links:index', { score: Date.now(), member: slug });
      return record;
    } catch (err) {
      console.error('Redis saveLink error:', err);
    }
  }

  // Supabase fallback
  if (isSupabaseConfigured) {
    try {
      const supabase = getServiceSupabase();
      const { data, error } = await supabase
        .from('links')
        .upsert(
          {
            slug,
            original_url: originalUrl,
            clicks: existing?.clicks ?? 0,
            is_active: true,
          },
          { onConflict: 'slug' }
        )
        .select('id, slug, original_url, clicks, created_at, is_active')
        .single();
      if (!error && data) return data as LinkRecord;
    } catch (err) {
      console.error('Supabase saveLink error:', err);
    }
  }

  // In-memory
  memoryStore.set(slug, record);
  return record;
}

/**
 * Fetches an active link by slug.
 */
export async function getLinkBySlug(slug: string): Promise<LinkRecord | null> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      const rows = await sql`
        SELECT slug, original_url, clicks, is_active, created_at, updated_at
        FROM links
        WHERE slug = ${slug} AND is_active = TRUE
        LIMIT 1;
      `;
      if (rows && rows.length > 0) {
        const r = rows[0];
        return {
          id: r.slug,
          slug: r.slug,
          original_url: r.original_url,
          clicks: Number(r.clicks) || 0,
          is_active: Boolean(r.is_active),
          created_at: new Date(r.created_at).toISOString(),
          updated_at: new Date(r.updated_at).toISOString(),
        };
      }
    } catch (err) {
      console.error('Neon getLinkBySlug error:', err);
    }
  }

  // Redis fallback
  const redis = getRedis();
  if (redis) {
    try {
      const raw = await redis.get<string | LinkRecord>(`link:${slug}`);
      if (raw) {
        const parsed: LinkRecord = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!parsed.is_active) return null;
        const clicks = await redis.get<number>(`clicks:${slug}`);
        parsed.clicks = clicks ?? parsed.clicks ?? 0;
        return parsed;
      }
    } catch (err) {
      console.error('Redis getLinkBySlug error:', err);
    }
  }

  // Supabase fallback
  if (isSupabaseConfigured) {
    try {
      const supabase = getServiceSupabase();
      const { data, error } = await supabase
        .from('links')
        .select('id, slug, original_url, clicks, created_at, is_active')
        .eq('slug', slug)
        .single();
      if (!error && data && data.is_active) return data as LinkRecord;
    } catch (err) {
      console.error('Supabase getLinkBySlug error:', err);
    }
  }

  const mem = memoryStore.get(slug);
  if (mem && mem.is_active) return mem;

  return null;
}

/**
 * Resolves destination URL for any active slug (including 'go' which points to the latest).
 */
export async function resolveDestinationBySlug(slug: string): Promise<string | null> {
  if (slug === PERMANENT_SLUG) {
    const latest = await getLatestLink();
    if (latest && isSafeRedirectUrl(latest.original_url)) {
      return latest.original_url;
    }
  }

  const stored = await getLinkBySlug(slug);
  if (!stored || !isSafeRedirectUrl(stored.original_url)) {
    return null;
  }

  return stored.original_url;
}

/**
 * Atomically increments clicks.
 */
export async function incrementClicks(slug: string): Promise<number> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      const rows = await sql`
        UPDATE links
        SET clicks = clicks + 1
        WHERE slug = ${slug}
        RETURNING clicks;
      `;
      if (rows && rows.length > 0) {
        return Number(rows[0].clicks) || 1;
      }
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
      const supabase = getServiceSupabase();
      await supabase.rpc('increment_link_clicks', { link_slug: slug });
      return 1;
    } catch (err) {
      console.error('Supabase incrementClicks error:', err);
    }
  }

  const mem = memoryStore.get(slug);
  if (mem) {
    mem.clicks += 1;
    return mem.clicks;
  }
  return 0;
}

/**
 * Soft deletes links with zero clicks older than 30 days.
 */
export async function softDeleteZeroClickLinks(): Promise<number> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      const res = await sql`
        UPDATE links
        SET is_active = FALSE, updated_at = NOW()
        WHERE clicks = 0
          AND slug != ${PERMANENT_SLUG}
          AND is_active = TRUE
          AND created_at < NOW() - INTERVAL '30 days'
        RETURNING slug;
      `;
      return res.length;
    } catch (err) {
      console.error('softDeleteZeroClickLinks error:', err);
    }
  }
  return 0;
}

export async function getLinksBySlugs(slugs: string[]): Promise<LinkRecord[]> {
  const uniqueSlugs = Array.from(new Set(slugs.map((s) => s.trim()).filter(Boolean))).slice(0, 100);
  if (uniqueSlugs.length === 0) return [];

  const results = await Promise.all(
    uniqueSlugs.map(async (slug) => {
      try {
        return await getLinkBySlug(slug);
      } catch {
        return null;
      }
    })
  );

  return results.filter((r): r is LinkRecord => r !== null);
}

export async function listAllLinks(limit = 100, activeOnly = false): Promise<LinkRecord[]> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      const rows = activeOnly
        ? await sql`
            SELECT slug, original_url, clicks, is_active, is_owner, created_at, updated_at
            FROM links
            WHERE is_active = TRUE AND slug != ${PERMANENT_SLUG}
            ORDER BY created_at DESC
            LIMIT ${limit};
          `
        : await sql`
            SELECT slug, original_url, clicks, is_active, is_owner, created_at, updated_at
            FROM links
            WHERE slug != ${PERMANENT_SLUG}
            ORDER BY created_at DESC
            LIMIT ${limit};
          `;
      return rows.map((r: any) => ({
        id: r.slug,
        slug: r.slug,
        original_url: r.original_url,
        clicks: Number(r.clicks) || 0,
        is_active: Boolean(r.is_active),
        is_owner: Boolean(r.is_owner),
        created_at: new Date(r.created_at).toISOString(),
        updated_at: new Date(r.updated_at).toISOString(),
      }));
    } catch (err) {
      console.error('Neon listAllLinks error:', err);
    }
  }

  return Array.from(memoryStore.values())
    .filter((l) => l.slug !== PERMANENT_SLUG && (activeOnly ? l.is_active : true))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function deleteLinkFromDb(slug: string): Promise<boolean> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      await sql`DELETE FROM links WHERE slug = ${slug};`;
      await sql`DELETE FROM link_history WHERE slug = ${slug};`;
      memoryStore.delete(slug);
      return true;
    } catch (err) {
      console.error('deleteLinkFromDb error:', err);
      return false;
    }
  }
  memoryStore.delete(slug);
  return true;
}

export async function toggleLinkActiveInDb(slug: string, isActive: boolean): Promise<boolean> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      await sql`
        UPDATE links
        SET is_active = ${isActive}, updated_at = NOW()
        WHERE slug = ${slug};
      `;
      const mem = memoryStore.get(slug);
      if (mem) mem.is_active = isActive;
      return true;
    } catch (err) {
      console.error('toggleLinkActiveInDb error:', err);
      return false;
    }
  }
  const mem = memoryStore.get(slug);
  if (mem) mem.is_active = isActive;
  return true;
}

export interface SiteEventRecord {
  id?: number;
  event_type: 'page_view' | 'create_link' | 'click_link' | 'use_tool';
  path: string;
  details?: string;
  device?: string;
  country?: string;
  traffic_source?: string;
  browser?: string;
  duration_sec?: number;
  created_at?: string;
}

export async function recordSiteEvent(event: {
  event_type: 'page_view' | 'create_link' | 'click_link' | 'use_tool';
  path: string;
  details?: string;
  device?: string;
  country?: string;
  traffic_source?: string;
  browser?: string;
  duration_sec?: number;
}): Promise<number | null> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      const rows = await sql`
        INSERT INTO site_events (event_type, path, details, device, country, traffic_source, browser, duration_sec)
        VALUES (
          ${event.event_type},
          ${(event.path || '/').slice(0, 150)},
          ${(event.details || '').slice(0, 300)},
          ${event.device || 'Desktop'},
          ${event.country || 'Unknown'},
          ${(event.traffic_source || 'Direct').slice(0, 50)},
          ${(event.browser || 'Unknown').slice(0, 50)},
          ${Number(event.duration_sec) || 0}
        )
        RETURNING id;
      `;
      return rows?.[0]?.id ? Number(rows[0].id) : null;
    } catch (err) {
      console.error('Neon recordSiteEvent error:', err);
    }
  }
  return null;
}

export async function updateSiteEventDuration(id: number, durationSec: number): Promise<void> {
  const sql = getNeon();
  if (!sql || !id || durationSec <= 0) return;
  try {
    await ensureLinksTable(sql);
    await sql`
      UPDATE site_events
      SET duration_sec = GREATEST(COALESCE(duration_sec, 0), ${Math.min(Math.round(durationSec), 86400)})
      WHERE id = ${id};
    `;
  } catch (err) {
    console.error('updateSiteEventDuration error:', err);
  }
}

export async function registerOwnerIpInDb(ip: string): Promise<void> {
  const clean = (ip || '').trim();
  if (!clean || clean === '127.0.0.1' || clean === 'unknown') return;
  const sql = getNeon();
  if (!sql) return;
  try {
    await ensureLinksTable(sql);
    await sql`
      INSERT INTO admin_owner_ips (ip, updated_at)
      VALUES (${clean}, NOW())
      ON CONFLICT (ip) DO UPDATE SET updated_at = NOW();
    `;
  } catch (err) {
    console.error('registerOwnerIpInDb error:', err);
  }
}

export async function isOwnerIpInDb(ip: string): Promise<boolean> {
  const clean = (ip || '').trim();
  if (!clean || clean === 'unknown') return false;
  const sql = getNeon();
  if (!sql) return false;
  try {
    await ensureLinksTable(sql);
    const rows = await sql`
      SELECT ip FROM admin_owner_ips WHERE ip = ${clean} LIMIT 1;
    `;
    return rows.length > 0;
  } catch {
    return false;
  }
}

export async function resetAllDatabaseStats(): Promise<boolean> {
  const sql = getNeon();
  memoryStore.clear();
  if (!sql) return false;
  try {
    await ensureLinksTable(sql);
    await sql`
      TRUNCATE TABLE site_events, links, link_history, ip_rate_limits RESTART IDENTITY;
    `;
    return true;
  } catch (err) {
    console.error('resetAllDatabaseStats error:', err);
    return false;
  }
}

export async function getRecentSiteEvents(limit = 40): Promise<SiteEventRecord[]> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      const rows = await sql`
        SELECT id, event_type, path, details, device, country,
          COALESCE(NULLIF(traffic_source, ''), 'Direct') AS traffic_source,
          COALESCE(NULLIF(browser, ''), 'Unknown') AS browser,
          duration_sec, created_at
        FROM site_events
        ORDER BY created_at DESC
        LIMIT ${limit};
      `;
      return rows.map((r: any) => ({
        id: Number(r.id),
        event_type: r.event_type,
        path: r.path,
        details: r.details,
        device: r.device,
        country: r.country,
        traffic_source: r.traffic_source || 'Direct',
        browser: r.browser || 'Unknown',
        duration_sec: Number(r.duration_sec) || 0,
        created_at: new Date(r.created_at).toISOString(),
      }));
    } catch (err) {
      console.error('getRecentSiteEvents error:', err);
    }
  }
  return [];
}

export interface BrowserDbRow {
  browser: string;
  total_visits: number;
  today_visits: number;
}

export async function getBrowserBreakdownFromDb(): Promise<BrowserDbRow[]> {
  const sql = getNeon();
  if (!sql) return [];
  try {
    await ensureLinksTable(sql);
    const rows = await sql`
      SELECT
        COALESCE(NULLIF(browser, ''), 'Unknown') AS browser,
        COUNT(*)::int AS total_visits,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours')::int AS today_visits
      FROM site_events
      WHERE event_type IN ('page_view', 'click_link')
      GROUP BY 1
      ORDER BY total_visits DESC, today_visits DESC;
    `;
    return rows.map((r: any) => ({
      browser: String(r.browser || 'Unknown'),
      total_visits: Number(r.total_visits) || 0,
      today_visits: Number(r.today_visits) || 0,
    }));
  } catch (err) {
    console.error('getBrowserBreakdownFromDb error:', err);
    return [];
  }
}

export interface TrafficSourceDbRow {
  source: string;
  total_visits: number;
  today_visits: number;
}

export async function getTrafficSourcesFromDb(): Promise<TrafficSourceDbRow[]> {
  const sql = getNeon();
  if (!sql) return [];
  try {
    await ensureLinksTable(sql);
    const rows = await sql`
      SELECT
        COALESCE(NULLIF(traffic_source, ''), 'Direct') AS source,
        COUNT(*)::int AS total_visits,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours')::int AS today_visits
      FROM site_events
      WHERE event_type IN ('page_view', 'click_link')
      GROUP BY 1
      ORDER BY total_visits DESC, today_visits DESC;
    `;
    return rows.map((r: any) => ({
      source: String(r.source || 'Direct'),
      total_visits: Number(r.total_visits) || 0,
      today_visits: Number(r.today_visits) || 0,
    }));
  } catch (err) {
    console.error('getTrafficSourcesFromDb error:', err);
    return [];
  }
}

export interface ToolCategoryDbRow {
  category: 'shortener' | 'video' | 'clipper' | 'pdf' | 'blog' | 'other';
  total_visits: number;
  today_visits: number;
  avg_duration_sec: number;
  tool_uses: number;
}

export interface TopPageDbRow {
  path: string;
  visits: number;
  today_visits: number;
  avg_duration_sec: number;
}

export async function getToolTrafficBreakdownFromDb(): Promise<{
  categories: ToolCategoryDbRow[];
  topPages: TopPageDbRow[];
}> {
  const sql = getNeon();
  if (!sql) return { categories: [], topPages: [] };

  try {
    await ensureLinksTable(sql);
    const [catRows, pageRows] = await Promise.all([
      sql`
        SELECT
          CASE
            WHEN path LIKE '/video-clipper%' THEN 'clipper'
            WHEN path LIKE '/video-downloader%' THEN 'video'
            WHEN path LIKE '/pdf-converter%' THEN 'pdf'
            WHEN path LIKE '/blog%' THEN 'blog'
            WHEN path = '/' OR path = '/go' OR path LIKE '/s/%' THEN 'shortener'
            ELSE 'other'
          END AS category,
          COUNT(*) FILTER (WHERE event_type = 'page_view')::int AS total_visits,
          COUNT(*) FILTER (
            WHERE event_type = 'page_view' AND created_at >= NOW() - INTERVAL '24 hours'
          )::int AS today_visits,
          COALESCE(
            ROUND(AVG(NULLIF(duration_sec, 0)) FILTER (WHERE event_type = 'page_view')),
            0
          )::int AS avg_duration_sec,
          COUNT(*) FILTER (WHERE event_type IN ('use_tool', 'create_link'))::int AS tool_uses
        FROM site_events
        GROUP BY 1;
      `,
      sql`
        SELECT
          path,
          COUNT(*)::int AS visits,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours')::int AS today_visits,
          COALESCE(ROUND(AVG(NULLIF(duration_sec, 0))), 0)::int AS avg_duration_sec
        FROM site_events
        WHERE event_type = 'page_view'
        GROUP BY path
        ORDER BY visits DESC, today_visits DESC
        LIMIT 10;
      `,
    ]);

    return {
      categories: catRows.map((r: any) => ({
        category: r.category,
        total_visits: Number(r.total_visits) || 0,
        today_visits: Number(r.today_visits) || 0,
        avg_duration_sec: Number(r.avg_duration_sec) || 0,
        tool_uses: Number(r.tool_uses) || 0,
      })),
      topPages: pageRows.map((r: any) => ({
        path: String(r.path || '/'),
        visits: Number(r.visits) || 0,
        today_visits: Number(r.today_visits) || 0,
        avg_duration_sec: Number(r.avg_duration_sec) || 0,
      })),
    };
  } catch (err) {
    console.error('getToolTrafficBreakdownFromDb error:', err);
    return { categories: [], topPages: [] };
  }
}

const memoryAdminAttempts = new Map<string, number[]>();

export async function checkAdminLoginAllowed(
  ip: string,
  maxFailures = 5
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const cleanIp = (ip || 'unknown').trim();
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      await sql`DELETE FROM admin_login_attempts WHERE created_at < NOW() - INTERVAL '30 minutes';`;
      const rows = await sql`
        SELECT COUNT(*)::int AS cnt, MIN(created_at) AS oldest
        FROM admin_login_attempts
        WHERE ip = ${cleanIp} AND created_at > NOW() - INTERVAL '15 minutes';
      `;
      const cnt = Number(rows[0]?.cnt || 0);
      if (cnt >= maxFailures) {
        const oldestMs = rows[0]?.oldest ? new Date(rows[0].oldest).getTime() : Date.now();
        const remSec = Math.max(60, Math.ceil((oldestMs + 15 * 60 * 1000 - Date.now()) / 1000));
        return { allowed: false, retryAfterSec: remSec };
      }
      return { allowed: true, retryAfterSec: 0 };
    } catch {
      // fall through to memory check
    }
  }

  const cutoff = Date.now() - 15 * 60 * 1000;
  const list = (memoryAdminAttempts.get(cleanIp) || []).filter((t) => t > cutoff);
  memoryAdminAttempts.set(cleanIp, list);
  if (list.length >= maxFailures) {
    const remSec = Math.max(60, Math.ceil((list[0] + 15 * 60 * 1000 - Date.now()) / 1000));
    return { allowed: false, retryAfterSec: remSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export async function recordAdminLoginFailure(ip: string): Promise<void> {
  const cleanIp = (ip || 'unknown').trim();
  const list = memoryAdminAttempts.get(cleanIp) || [];
  list.push(Date.now());
  memoryAdminAttempts.set(cleanIp, list);

  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      await sql`INSERT INTO admin_login_attempts (ip) VALUES (${cleanIp});`;
    } catch {}
  }
}

export async function clearAdminLoginFailures(ip: string): Promise<void> {
  const cleanIp = (ip || 'unknown').trim();
  memoryAdminAttempts.delete(cleanIp);
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      await sql`DELETE FROM admin_login_attempts WHERE ip = ${cleanIp};`;
    } catch {}
  }
}

export interface HourlyTrafficPoint {
  bucketIso: string;
  visits: number;
  actions: number;
}

export interface DailyTrafficPoint {
  dateKey: string;
  visits: number;
  linksCreated: number;
  linkClicks: number;
  toolUses: number;
}

export async function getTrafficTimeSeriesFromDb(): Promise<{
  hourly24h: HourlyTrafficPoint[];
  daily30d: DailyTrafficPoint[];
}> {
  const sql = getNeon();
  if (!sql) return { hourly24h: [], daily30d: [] };

  try {
    await ensureLinksTable(sql);
    const [hourlyRows, dailyRows] = await Promise.all([
      sql`
        WITH hours AS (
          SELECT generate_series(
            date_trunc('hour', NOW()) - INTERVAL '23 hours',
            date_trunc('hour', NOW()),
            INTERVAL '1 hour'
          ) AS bucket
        )
        SELECT
          h.bucket AS bucket_iso,
          COUNT(e.id) FILTER (WHERE e.event_type = 'page_view')::int AS visits,
          COUNT(e.id) FILTER (
            WHERE e.event_type IN ('create_link', 'click_link', 'use_tool')
          )::int AS actions
        FROM hours h
        LEFT JOIN site_events e
          ON date_trunc('hour', e.created_at) = h.bucket
        GROUP BY h.bucket
        ORDER BY h.bucket ASC;
      `,
      sql`
        WITH days AS (
          SELECT generate_series(
            date_trunc('day', NOW() AT TIME ZONE 'Asia/Dhaka') - INTERVAL '29 days',
            date_trunc('day', NOW() AT TIME ZONE 'Asia/Dhaka'),
            INTERVAL '1 day'
          ) AS day_bucket
        )
        SELECT
          to_char(d.day_bucket, 'YYYY-MM-DD') AS date_key,
          COUNT(e.id) FILTER (WHERE e.event_type = 'page_view')::int AS visits,
          COUNT(e.id) FILTER (WHERE e.event_type = 'create_link')::int AS links_created,
          COUNT(e.id) FILTER (WHERE e.event_type = 'click_link')::int AS link_clicks,
          COUNT(e.id) FILTER (WHERE e.event_type = 'use_tool')::int AS tool_uses
        FROM days d
        LEFT JOIN site_events e
          ON date_trunc('day', e.created_at AT TIME ZONE 'Asia/Dhaka') = d.day_bucket
        GROUP BY d.day_bucket
        ORDER BY d.day_bucket ASC;
      `,
    ]);

    return {
      hourly24h: hourlyRows.map((r: any) => ({
        bucketIso: new Date(r.bucket_iso).toISOString(),
        visits: Number(r.visits) || 0,
        actions: Number(r.actions) || 0,
      })),
      daily30d: dailyRows.map((r: any) => ({
        dateKey: String(r.date_key),
        visits: Number(r.visits) || 0,
        linksCreated: Number(r.links_created) || 0,
        linkClicks: Number(r.link_clicks) || 0,
        toolUses: Number(r.tool_uses) || 0,
      })),
    };
  } catch (err) {
    console.error('getTrafficTimeSeriesFromDb error:', err);
    return { hourly24h: [], daily30d: [] };
  }
}

export interface SupportMessageRecord {
  id: number;
  session_id: string;
  sender: 'user' | 'ai' | 'admin';
  message: string;
  page_path: string;
  device: string;
  country: string;
  interaction_id?: string | null;
  created_at: string;
}

export interface SupportThreadSummary {
  session_id: string;
  device: string;
  country: string;
  last_page: string;
  message_count: number;
  user_message_count: number;
  last_user_message: string;
  updated_at: string;
  messages: SupportMessageRecord[];
}

export async function getAdminSettingFromDb(key: string): Promise<string | null> {
  const sql = getNeon();
  if (!sql) return null;
  try {
    await ensureLinksTable(sql);
    const rows = await sql`SELECT value FROM admin_settings WHERE key = ${key} LIMIT 1;`;
    return rows?.[0]?.value ? String(rows[0].value) : null;
  } catch {
    return null;
  }
}

export async function setAdminSettingInDb(key: string, value: string): Promise<boolean> {
  const sql = getNeon();
  if (!sql) return false;
  try {
    await ensureLinksTable(sql);
    await sql`
      INSERT INTO admin_settings (key, value, updated_at)
      VALUES (${key}, ${value}, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW();
    `;
    return true;
  } catch (err) {
    console.error('setAdminSettingInDb error:', err);
    return false;
  }
}

export async function insertSupportMessage(params: {
  sessionId: string;
  sender: 'user' | 'ai' | 'admin';
  message: string;
  pagePath?: string;
  device?: string;
  country?: string;
  interactionId?: string | null;
}): Promise<SupportMessageRecord | null> {
  const sql = getNeon();
  if (!sql) return null;
  try {
    await ensureLinksTable(sql);
    const rows = await sql`
      INSERT INTO support_messages (session_id, sender, message, page_path, device, country, interaction_id)
      VALUES (
        ${params.sessionId.slice(0, 80)},
        ${params.sender},
        ${params.message.slice(0, 2000)},
        ${(params.pagePath || '/').slice(0, 150)},
        ${params.device || 'Desktop'},
        ${params.country || 'Unknown'},
        ${params.interactionId || null}
      )
      RETURNING id, session_id, sender, message, page_path, device, country, interaction_id, created_at;
    `;
    const r = rows?.[0];
    if (!r) return null;
    return {
      id: Number(r.id),
      session_id: String(r.session_id),
      sender: r.sender,
      message: String(r.message),
      page_path: String(r.page_path || '/'),
      device: String(r.device || 'Desktop'),
      country: String(r.country || 'Unknown'),
      interaction_id: r.interaction_id ? String(r.interaction_id) : null,
      created_at: new Date(r.created_at).toISOString(),
    };
  } catch (err) {
    console.error('insertSupportMessage error:', err);
    return null;
  }
}

export async function getSupportSessionMessages(
  sessionId: string
): Promise<SupportMessageRecord[]> {
  const sql = getNeon();
  if (!sql || !sessionId) return [];
  try {
    await ensureLinksTable(sql);
    const rows = await sql`
      SELECT id, session_id, sender, message, page_path, device, country, interaction_id, created_at
      FROM support_messages
      WHERE session_id = ${sessionId.slice(0, 80)}
      ORDER BY created_at ASC, id ASC
      LIMIT 80;
    `;
    return rows.map((r: any) => ({
      id: Number(r.id),
      session_id: String(r.session_id),
      sender: r.sender,
      message: String(r.message),
      page_path: String(r.page_path || '/'),
      device: String(r.device || 'Desktop'),
      country: String(r.country || 'Unknown'),
      interaction_id: r.interaction_id ? String(r.interaction_id) : null,
      created_at: new Date(r.created_at).toISOString(),
    }));
  } catch (err) {
    console.error('getSupportSessionMessages error:', err);
    return [];
  }
}

export async function listAllSupportThreadsForAdmin(
  maxThreads = 50
): Promise<SupportThreadSummary[]> {
  const sql = getNeon();
  if (!sql) return [];
  try {
    await ensureLinksTable(sql);
    const rows = await sql`
      SELECT id, session_id, sender, message, page_path, device, country, interaction_id, created_at
      FROM support_messages
      WHERE session_id IN (
        SELECT session_id
        FROM support_messages
        GROUP BY session_id
        ORDER BY MAX(created_at) DESC
        LIMIT ${maxThreads}
      )
      ORDER BY created_at ASC, id ASC;
    `;

    const map = new Map<string, SupportMessageRecord[]>();
    for (const r of rows) {
      const msg: SupportMessageRecord = {
        id: Number(r.id),
        session_id: String(r.session_id),
        sender: r.sender,
        message: String(r.message),
        page_path: String(r.page_path || '/'),
        device: String(r.device || 'Desktop'),
        country: String(r.country || 'Unknown'),
        interaction_id: r.interaction_id ? String(r.interaction_id) : null,
        created_at: new Date(r.created_at).toISOString(),
      };
      const arr = map.get(msg.session_id) || [];
      arr.push(msg);
      map.set(msg.session_id, arr);
    }

    const threads: SupportThreadSummary[] = [];
    for (const [sid, msgs] of map.entries()) {
      const userMsgs = msgs.filter((m) => m.sender === 'user');
      if (userMsgs.length === 0) continue; // Only show threads where a real user actually sent a message!
      const last = msgs[msgs.length - 1];
      const lastUser = userMsgs[userMsgs.length - 1];
      threads.push({
        session_id: sid,
        device: lastUser.device,
        country: lastUser.country,
        last_page: lastUser.page_path,
        message_count: msgs.length,
        user_message_count: userMsgs.length,
        last_user_message: lastUser.message,
        updated_at: last.created_at,
        messages: msgs,
      });
    }

    threads.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
    return threads;
  } catch (err) {
    console.error('listAllSupportThreadsForAdmin error:', err);
    return [];
  }
}

export async function deleteSupportThreadFromDb(sessionId: string): Promise<boolean> {
  const sql = getNeon();
  if (!sql || !sessionId) return false;
  try {
    await ensureLinksTable(sql);
    await sql`DELETE FROM support_messages WHERE session_id = ${sessionId};`;
    return true;
  } catch {
    return false;
  }
}

export async function getSiteStatsSummary(): Promise<{
  totalLinks: number;
  totalClicks: number;
  totalVisits: number;
  todayVisits: number;
  dbHealthy: boolean;
  latencyMs: number;
}> {
  const sql = getNeon();
  const startTime = Date.now();
  let totalLinks = 0;
  let totalClicks = 0;
  let totalVisits = 0;
  let todayVisits = 0;
  let dbHealthy = false;

  if (sql) {
    try {
      await ensureLinksTable(sql);
      const [linksCount, clicksSum, visitsCount, todayVisitsCount] = await Promise.all([
        sql`SELECT COUNT(*)::int AS count FROM links WHERE slug != ${PERMANENT_SLUG} AND COALESCE(is_owner, FALSE) = FALSE;`,
        sql`SELECT COALESCE(SUM(clicks), 0)::int AS sum FROM links WHERE slug != ${PERMANENT_SLUG};`,
        sql`SELECT COUNT(*)::int AS count FROM site_events WHERE event_type = 'page_view';`,
        sql`SELECT COUNT(*)::int AS count FROM site_events WHERE event_type = 'page_view' AND created_at >= NOW() - INTERVAL '24 hours';`,
      ]);

      totalLinks = Number(linksCount[0]?.count || 0);
      totalClicks = Number(clicksSum[0]?.sum || 0);
      totalVisits = Number(visitsCount[0]?.count || 0);
      todayVisits = Number(todayVisitsCount[0]?.count || 0);
      dbHealthy = true;
    } catch (err) {
      console.error('Neon getSiteStatsSummary error:', err);
    }
  }

  const latencyMs = Date.now() - startTime;
  return {
    totalLinks,
    totalClicks,
    totalVisits,
    todayVisits,
    dbHealthy,
    latencyMs,
  };
}

export async function deactivateLink(idOrSlug: string): Promise<boolean> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      await sql`
        UPDATE links
        SET is_active = FALSE
        WHERE slug = ${idOrSlug};
      `;
      return true;
    } catch (err) {
      console.error('Neon deactivateLink error:', err);
    }
  }

  const mem = memoryStore.get(idOrSlug);
  if (mem) mem.is_active = false;
  return true;
}

export async function getLinkHistoryFromDb(limit = 100): Promise<{
  id: string;
  serial: number;
  slug: string;
  original_url: string;
  clicks: number;
  created_at: string;
}[]> {
  const sql = getNeon();
  if (sql) {
    try {
      await ensureLinksTable(sql);
      const rows = await sql`
        SELECT id, slug, original_url, clicks, created_at
        FROM link_history
        ORDER BY id DESC
        LIMIT ${limit};
      `;
      return rows.map((r: any, idx: number) => ({
        id: String(r.id),
        serial: rows.length - idx,
        slug: r.slug,
        original_url: r.original_url,
        clicks: Number(r.clicks) || 0,
        created_at: new Date(r.created_at).toISOString(),
      }));
    } catch (err) {
      console.error('getLinkHistoryFromDb error:', err);
    }
  }
  return [];
}
