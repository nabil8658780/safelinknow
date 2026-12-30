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
  /** Show the 5-second countdown page before redirecting. Off by default. */
  gate?: boolean;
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
  gate?: boolean;
  /** Secret that allows changing the destination. Missing for links made before editing existed. */
  edit_key?: string;
  /** share.google link the owner made for this short link. */
  google_url?: string;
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
      gate: parsed.gate === true,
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
          gate: currentPerm.gate === true,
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
        gate: item.gate === true,
        edit_key: typeof item.edit_key === 'string' ? item.edit_key : undefined,
        google_url: typeof item.google_url === 'string' ? item.google_url : undefined,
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
  gate?: boolean;
  edit_key?: string;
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
    gate: link.gate === true,
    edit_key: link.edit_key,
  };

  // Prepend to show the most recent link at the top
  const updated = [newItem, ...currentHistory];
  saveLinkHistory(updated);
  return updated;
}

/** Records a new destination that the server has already saved. */
export function updateHistoryLinkDestination(
  slug: string,
  originalUrl: string,
  updatedAt?: string
): void {
  saveLinkHistory(
    loadLinkHistory().map((item) =>
      item.slug === slug ? { ...item, original_url: originalUrl, updated_at: updatedAt } : item
    )
  );
  const latest = loadPermanentLink();
  if (latest?.slug === slug) savePermanentLink({ ...latest, original_url: originalUrl });
}

/** Saves or removes the share.google link of a short link. */
export function setHistoryGoogleLink(slug: string, googleUrl?: string): HistoryLinkItem[] {
  const updated = loadLinkHistory().map((item) =>
    item.slug === slug ? { ...item, google_url: googleUrl } : item
  );
  saveLinkHistory(updated);
  return updated;
}

/**
 * Updates 5-second countdown setting for an individual history link item.
 */
export function updateHistoryLinkGate(id: string, gate: boolean): HistoryLinkItem[] {
  const current = loadLinkHistory();
  const updated = current.map((item) => {
    if (item.id === id) {
      return { ...item, gate };
    }
    return item;
  });
  saveLinkHistory(updated);
  return updated;
}

/**
 * Toggles 5-second countdown setting for all shortened history links at once.
 */
export function setAllHistoryLinksGate(gate: boolean): HistoryLinkItem[] {
  const current = loadLinkHistory();
  const updated = current.map((item) => ({ ...item, gate }));
  saveLinkHistory(updated);
  return updated;
}

/**
 * Builds the share URL: the short link, wrapped in Google's search.app link.
 * Uses /fdl, a plain 302, so crawlers can reach the real page. The root path redirects with JavaScript only.
 * With a saved share.google link, search.app wraps that instead. The countdown needs `?gate=1` on the
 * short link itself, so gated links skip it.
 */
export function getShareUrl(
  item: { short_url?: string; slug?: string; gate?: boolean; google_url?: string },
  origin = ''
): string {
  if (item.google_url && !item.gate) return `https://search.app/fdl?link=${item.google_url}`;

  const slug = item.slug || PERMANENT_SLUG;
  const path = slug === PERMANENT_SLUG ? `/${PERMANENT_SLUG}` : `/s/${slug}`;
  const shortUrl = item.short_url || `${origin}${path}`;
  return `https://search.app/fdl?link=${shortUrl}${item.gate ? '?gate=1' : ''}`;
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
