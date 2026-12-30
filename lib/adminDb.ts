import {
  PERMANENT_SLUG,
  getSql,
  isLocalMemoryStore,
  memoryBlockedDomains,
  memoryLinks,
  memoryLoginAttempts,
  toLinkRecord,
  type BlockedDomain,
  type LinkRecord,
} from './db';

/**
 * Admin queries. They need Neon Postgres; process memory is used only for local dev.
 * Errors are thrown so the panel never reports a change that was not saved.
 */

export const ADMIN_PAGE_SIZE = 25;
const MAX_LOGIN_ATTEMPTS = 5;
const DAY_MS = 86_400_000;
const DHAKA_OFFSET_MS = 6 * 3_600_000;

export interface AdminStats {
  totalLinks: number;
  activeLinks: number;
  totalClicks: number;
  todayLinks: number;
}

async function getAdminSql() {
  const sql = await getSql();
  if (!sql && !isLocalMemoryStore()) {
    throw new Error('The admin panel needs DATABASE_URL (Neon Postgres).');
  }
  return sql;
}

/** Records a login attempt and reports whether the IP is still under the 15-minute limit. */
export async function registerLoginAttempt(ip: string): Promise<boolean> {
  const sql = await getAdminSql();
  if (sql) {
    await sql`DELETE FROM admin_login_attempts WHERE created_at < NOW() - INTERVAL '15 minutes';`;
    await sql`INSERT INTO admin_login_attempts (ip) VALUES (${ip});`;
    const rows = await sql`
      SELECT COUNT(*)::int AS count FROM admin_login_attempts
      WHERE ip = ${ip} AND created_at > NOW() - INTERVAL '15 minutes';
    `;
    return Number(rows[0].count) <= MAX_LOGIN_ATTEMPTS;
  }

  const now = Date.now();
  const recent = (memoryLoginAttempts.get(ip) || []).filter((t: number) => t > now - 900_000);
  recent.push(now);
  memoryLoginAttempts.set(ip, recent);
  return recent.length <= MAX_LOGIN_ATTEMPTS;
}

export async function clearLoginAttempts(ip: string): Promise<void> {
  const sql = await getAdminSql();
  if (sql) await sql`DELETE FROM admin_login_attempts WHERE ip = ${ip};`;
  else memoryLoginAttempts.delete(ip);
}

/** "Today" follows Bangladesh time. */
export async function getAdminStats(): Promise<AdminStats> {
  const sql = await getAdminSql();
  if (sql) {
    const rows = await sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE is_active)::int AS active,
        COALESCE(SUM(clicks), 0)::bigint AS clicks,
        COUNT(*) FILTER (
          WHERE created_at >= DATE_TRUNC('day', NOW() AT TIME ZONE 'Asia/Dhaka') AT TIME ZONE 'Asia/Dhaka'
        )::int AS today
      FROM links
      WHERE slug != ${PERMANENT_SLUG};
    `;
    const row = rows[0];
    return {
      totalLinks: Number(row.total),
      activeLinks: Number(row.active),
      totalClicks: Number(row.clicks),
      todayLinks: Number(row.today),
    };
  }

  const links = listMemoryLinks();
  const local = Date.now() + DHAKA_OFFSET_MS;
  const dayStart = local - (local % DAY_MS) - DHAKA_OFFSET_MS;
  return {
    totalLinks: links.length,
    activeLinks: links.filter((l) => l.is_active).length,
    totalClicks: links.reduce((sum, l) => sum + l.clicks, 0),
    todayLinks: links.filter((l) => Date.parse(l.created_at) >= dayStart).length,
  };
}

/** Searches by code or destination, newest first. */
export async function searchLinks(
  query: string,
  page: number
): Promise<{ links: LinkRecord[]; total: number }> {
  const needle = query.trim().toLowerCase();
  const offset = (page - 1) * ADMIN_PAGE_SIZE;

  const sql = await getAdminSql();
  if (sql) {
    const [rows, count] = await Promise.all([
      sql`
        SELECT slug, original_url, clicks, is_active, created_at, updated_at
        FROM links
        WHERE slug != ${PERMANENT_SLUG}
          AND (STRPOS(LOWER(slug), ${needle}) > 0 OR STRPOS(LOWER(original_url), ${needle}) > 0)
        ORDER BY created_at DESC, slug
        LIMIT ${ADMIN_PAGE_SIZE} OFFSET ${offset};
      `,
      sql`
        SELECT COUNT(*)::int AS count
        FROM links
        WHERE slug != ${PERMANENT_SLUG}
          AND (STRPOS(LOWER(slug), ${needle}) > 0 OR STRPOS(LOWER(original_url), ${needle}) > 0);
      `,
    ]);
    return { links: rows.map(toLinkRecord), total: Number(count[0].count) };
  }

  const matches = listMemoryLinks().filter(
    (l) => l.slug.toLowerCase().includes(needle) || l.original_url.toLowerCase().includes(needle)
  );
  return { links: matches.slice(offset, offset + ADMIN_PAGE_SIZE), total: matches.length };
}

/** Turns a link on or off. Returns false when the link does not exist. */
export async function setLinkActive(slug: string, isActive: boolean): Promise<boolean> {
  const sql = await getAdminSql();
  if (sql) {
    const rows = await sql`
      UPDATE links SET is_active = ${isActive}, updated_at = NOW()
      WHERE slug = ${slug} AND slug != ${PERMANENT_SLUG}
      RETURNING original_url;
    `;
    if (!rows[0]) return false;
    if (!isActive) await releasePermanentLink(rows[0].original_url);
    return true;
  }

  const link = memoryLinks.get(slug);
  if (!link || slug === PERMANENT_SLUG) return false;
  link.is_active = isActive;
  if (!isActive) await releasePermanentLink(link.original_url);
  return true;
}

export async function deleteLink(slug: string): Promise<boolean> {
  const sql = await getAdminSql();
  if (sql) {
    const rows = await sql`
      DELETE FROM links WHERE slug = ${slug} AND slug != ${PERMANENT_SLUG} RETURNING original_url;
    `;
    if (!rows[0]) return false;
    await releasePermanentLink(rows[0].original_url);
    return true;
  }

  const link = memoryLinks.get(slug);
  if (!link || slug === PERMANENT_SLUG) return false;
  memoryLinks.delete(slug);
  await releasePermanentLink(link.original_url);
  return true;
}

/** Stops /go from still serving the destination of a link that was just turned off. */
async function releasePermanentLink(originalUrl: string): Promise<void> {
  const sql = await getAdminSql();
  if (sql) {
    await sql`
      UPDATE links SET is_active = FALSE
      WHERE slug = ${PERMANENT_SLUG} AND original_url = ${originalUrl};
    `;
    return;
  }
  const link = memoryLinks.get(PERMANENT_SLUG);
  if (link?.original_url === originalUrl) link.is_active = false;
}

export async function listBlockedDomains(): Promise<BlockedDomain[]> {
  const sql = await getAdminSql();
  if (sql) {
    const rows = await sql`SELECT domain, created_at FROM blocked_domains ORDER BY created_at DESC;`;
    return rows.map((r) => ({
      domain: r.domain,
      created_at: new Date(r.created_at).toISOString(),
    }));
  }
  return [...memoryBlockedDomains.values()].reverse();
}

export async function blockDomain(domain: string): Promise<void> {
  const sql = await getAdminSql();
  if (sql) await sql`INSERT INTO blocked_domains (domain) VALUES (${domain}) ON CONFLICT DO NOTHING;`;
  else memoryBlockedDomains.set(domain, { domain, created_at: new Date().toISOString() });
}

export async function unblockDomain(domain: string): Promise<void> {
  const sql = await getAdminSql();
  if (sql) await sql`DELETE FROM blocked_domains WHERE domain = ${domain};`;
  else memoryBlockedDomains.delete(domain);
}

function listMemoryLinks(): LinkRecord[] {
  return [...memoryLinks.values()]
    .filter((l) => l.slug !== PERMANENT_SLUG)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}
