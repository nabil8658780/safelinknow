/**
 * Accountless browser persistence (localStorage) for the permanent short link
 * and full shortened links history list with numbers (#1, #2, #3...) and exact timestamps.
 */

export const PERMANENT_SLUG = 'go';

export interface BrowserSavedLink {
  id: string;
  slug: string;
  short_url: string;
  original_url: string;
  clicks: number;
  created_at: string;
  updated_at?: string;
  anti_bypass?: boolean;
}

export interface HistoryLinkItem {
  id: string;
  serial: number;
  slug: string;
  short_url: string;
  original_url: string;
  clicks: number;
  created_at: string;
  updated_at?: string;
  anti_bypass?: boolean;
}

const PERMANENT_LINK_KEY = 'safelink_permanent_link_v1';
const HISTORY_LINKS_KEY = 'safelink_history_links_v2';

/**
 * Formats date and time nicely (e.g. "17 Nov 2026, 03:02:15 AM")
 */
export function formatLinkDateTime(isoString?: string): string {
  if (!isoString) return 'Just now';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return 'Just now';
    return d.toLocaleString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  } catch {
    return 'Just now';
  }
}

/**
 * Reads the single permanent link saved in the current browser's localStorage.
 */
export function loadPermanentLink(): BrowserSavedLink | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(PERMANENT_LINK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.slug !== 'string' || !parsed.slug) return null;

    const slug = parsed.slug;
    const defaultShortUrl =
      slug === PERMANENT_SLUG
        ? `${window.location.origin}/${PERMANENT_SLUG}`
        : `${window.location.origin}/s/${slug}`;

    return {
      id: parsed.id || slug,
      slug,
      short_url: parsed.short_url || defaultShortUrl,
      original_url: typeof parsed.original_url === 'string' ? parsed.original_url : '',
      clicks: Number(parsed.clicks) || 0,
      created_at: parsed.created_at || new Date().toISOString(),
      updated_at: parsed.updated_at,
      anti_bypass: parsed.anti_bypass !== false,
    };
  } catch {
    return null;
  }
}

/**
 * Saves or updates the single permanent link in browser localStorage.
 */
export function savePermanentLink(link: BrowserSavedLink): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PERMANENT_LINK_KEY, JSON.stringify(link));
  } catch {
    // Ignore quota / private mode errors
  }
}

/**
 * Loads the full history list of all shortened links from localStorage.
 */
export function loadLinkHistory(): HistoryLinkItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(HISTORY_LINKS_KEY);
    if (!raw) {
      // If history is empty but a permanent link exists, initialize history with it
      const currentPerm = loadPermanentLink();
      if (currentPerm && currentPerm.original_url) {
        const initial: HistoryLinkItem = {
          id: `link-1`,
          serial: 1,
          slug: currentPerm.slug,
          short_url: currentPerm.short_url,
          original_url: currentPerm.original_url,
          clicks: currentPerm.clicks,
          created_at: currentPerm.created_at,
          anti_bypass: currentPerm.anti_bypass !== false,
        };
        saveLinkHistory([initial]);
        return [initial];
      }
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.map((item, index) => {
      const slug = item.slug || PERMANENT_SLUG;
      const defaultShortUrl =
        slug === PERMANENT_SLUG
          ? `${window.location.origin}/${PERMANENT_SLUG}`
          : `${window.location.origin}/s/${slug}`;
      return {
        id: item.id || `link-${index + 1}`,
        serial: typeof item.serial === 'number' ? item.serial : index + 1,
        slug,
        short_url: item.short_url || defaultShortUrl,
        original_url: typeof item.original_url === 'string' ? item.original_url : '',
        clicks: Number(item.clicks) || 0,
        created_at: item.created_at || new Date().toISOString(),
        updated_at: item.updated_at,
        anti_bypass: item.anti_bypass !== false,
      };
    });
  } catch {
    return [];
  }
}

/**
 * Saves the entire history array to localStorage.
 */
export function saveLinkHistory(items: HistoryLinkItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HISTORY_LINKS_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

/**
 * Adds a newly shortened link to history with a new serial number and exact timestamp.
 */
export function addLinkToHistory(link: {
  slug: string;
  short_url: string;
  original_url: string;
  clicks?: number;
  created_at?: string;
  anti_bypass?: boolean;
}): HistoryLinkItem[] {
  const currentHistory = loadLinkHistory();
  const nextSerial = currentHistory.length + 1;
  const now = new Date().toISOString();

  const newItem: HistoryLinkItem = {
    id: `link-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    serial: nextSerial,
    slug: link.slug || PERMANENT_SLUG,
    short_url: link.short_url,
    original_url: link.original_url,
    clicks: Number(link.clicks) || 0,
    created_at: link.created_at || now,
    updated_at: now,
    anti_bypass: link.anti_bypass !== false,
  };

  // Prepend to show the most recent link at the top
  const updated = [newItem, ...currentHistory];
  saveLinkHistory(updated);
  return updated;
}

/**
 * Updates 5-second anti-bypass setting for an individual history link item.
 */
export function updateHistoryLinkAntiBypass(id: string, antiBypass: boolean): HistoryLinkItem[] {
  const current = loadLinkHistory();
  const updated = current.map((item) => {
    if (item.id === id) {
      return { ...item, anti_bypass: antiBypass };
    }
    return item;
  });
  saveLinkHistory(updated);
  return updated;
}

/**
 * Toggles 5-second anti-bypass setting for all shortened history links at once.
 */
export function toggleAllHistoryLinksAntiBypass(antiBypass: boolean): HistoryLinkItem[] {
  const current = loadLinkHistory();
  const updated = current.map((item) => ({ ...item, anti_bypass: antiBypass }));
  saveLinkHistory(updated);
  return updated;
}

/**
 * Helper to build both direct/gated raw URL and Google search.app anti-ban URL.
 */
export function getLinkFormattedUrl(
  item: { short_url?: string; slug?: string; anti_bypass?: boolean },
  origin = ''
): { rawUrl: string; searchAppUrl: string } {
  const isAntiBypass = item.anti_bypass !== false;
  const baseShort =
    item.short_url ||
    (item.slug === PERMANENT_SLUG ? `${origin}/${PERMANENT_SLUG}` : `${origin}/s/${item.slug || PERMANENT_SLUG}`);
  const rawUrl = isAntiBypass
    ? baseShort
    : baseShort.includes('?')
      ? `${baseShort}&direct=1`
      : `${baseShort}?direct=1`;
  const searchAppUrl = `https://search.app/?link=${rawUrl}`;
  return { rawUrl, searchAppUrl };
}

/**
 * Updates live click counts for links in history.
 */
export function mergePermanentLinkClicks(
  serverClicks: number,
  createdAt?: string,
  targetSlug?: string
): BrowserSavedLink | null {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const current = loadPermanentLink();
  const slug = targetSlug || current?.slug || PERMANENT_SLUG;
  const defaultShortUrl =
    slug === PERMANENT_SLUG ? `${origin}/${PERMANENT_SLUG}` : `${origin}/s/${slug}`;

  if (!current) {
    const synced: BrowserSavedLink = {
      id: slug,
      slug,
      short_url: defaultShortUrl,
      original_url: '',
      clicks: Number(serverClicks) || 0,
      created_at: createdAt || new Date().toISOString(),
    };
    savePermanentLink(synced);
    return synced;
  }

  const next: BrowserSavedLink = {
    ...current,
    clicks:
      current.slug === slug
        ? Math.max(Number(current.clicks) || 0, Number(serverClicks) || 0)
        : current.clicks,
    created_at: createdAt || current.created_at,
  };
  savePermanentLink(next);

  // Also update history list clicks
  const history = loadLinkHistory();
  if (history.length > 0) {
    let changed = false;
    const nextHistory = history.map((item) => {
      if (item.slug === slug) {
        const updatedClicks = Math.max(item.clicks, Number(serverClicks) || 0);
        if (updatedClicks !== item.clicks) {
          changed = true;
          return { ...item, clicks: updatedClicks };
        }
      }
      return item;
    });
    if (changed) saveLinkHistory(nextHistory);
  }

  return next;
}

/**
 * Clears the history list from browser localStorage.
 */
export function clearLinkHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(HISTORY_LINKS_KEY);
  } catch {
    // ignore
  }
}

/**
 * Clears the permanent link from browser localStorage.
 */
export function clearPermanentLink(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PERMANENT_LINK_KEY);
  } catch {
    // ignore
  }
}
