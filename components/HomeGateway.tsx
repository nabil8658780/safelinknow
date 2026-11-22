'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import {
  Link as LinkIcon,
  Copy,
  Check,
  ArrowRight,
  Clock,
  BarChart3,
  ShieldCheck,
  Loader2,
  QrCode,
  RefreshCw,
  Sparkles,
  Eye,
  ExternalLink,
  Hash,
  ListOrdered,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import QrCodeModal from '@/components/QrCodeModal';
import BrandLogo from '@/components/BrandLogo';
import AuthControl, { ClientAuthUser } from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import SocialLinks from '@/components/SocialLinks';
import { SUPPORT_EMAIL } from '@/lib/seo';
import {
  BrowserSavedLink,
  HistoryLinkItem,
  PERMANENT_SLUG,
  loadPermanentLink,
  loadLinkHistory,
  addLinkToHistory,
  mergePermanentLinkClicks,
  savePermanentLink,
  formatLinkDateTime,
} from '@/lib/browserStorage';

interface HomeGatewayProps {
  children?: React.ReactNode;
}

export default function HomeGateway({ children }: HomeGatewayProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedGoogle, setCopiedGoogle] = useState(false);
  const [copiedSearchApp, setCopiedSearchApp] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [permanentLink, setPermanentLink] = useState<BrowserSavedLink | null>(null);
  const [history, setHistory] = useState<HistoryLinkItem[]>([]);
  const [serverActive, setServerActive] = useState(false);
  const [origin, setOrigin] = useState('');
  const [hasHydrated, setHasHydrated] = useState(false);
  const turnstileTokenRef = useRef<string>('');
  const turnstileWidgetIdRef = useRef<string | null>(null);
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const handleTurnstileLoaded = useCallback(() => {
    if (!turnstileSiteKey || typeof window === 'undefined' || !window.turnstile) return;
    try {
      const container = document.getElementById('home-turnstile-widget');
      if (container && !turnstileWidgetIdRef.current) {
        turnstileWidgetIdRef.current = window.turnstile.render(container, {
          sitekey: turnstileSiteKey,
          size: 'invisible',
          callback: (token: string) => {
            turnstileTokenRef.current = token;
          },
          'error-callback': () => {
            turnstileTokenRef.current = '';
          },
        });
      }
    } catch {
      // ignore turnstile init errors
    }
  }, [turnstileSiteKey]);

  // Hydrate latest link and history directly from browser localStorage
  useEffect(() => {
    setOrigin(window.location.origin);
    const saved = loadPermanentLink();
    if (saved) {
      setPermanentLink(saved);
      if (saved.original_url) {
        setUrl(saved.original_url);
      }
    }
    const historyList = loadLinkHistory();
    setHistory(historyList);
    setHasHydrated(true);
  }, []);

  // Poll live view count for the current short link and persist into browser localStorage
  const fetchLiveViews = useCallback(async () => {
    try {
      const activeSlug = loadPermanentLink()?.slug || PERMANENT_SLUG;
      const res = await fetch(`/api/links/${encodeURIComponent(activeSlug)}`, { cache: 'no-store' });
      if (res.status === 404) {
        setServerActive(false);
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setServerActive(true);
      const merged = mergePermanentLinkClicks(
        Number(data.clicks) || 0,
        data.created_at,
        activeSlug
      );
      if (merged) setPermanentLink(merged);
      setHistory(loadLinkHistory());
    } catch {
      // ignore transient poll errors
    }
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;

    fetchLiveViews();
    const timer = setInterval(fetchLiveViews, 3000);

    const onFocus = () => fetchLiveViews();
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'safelink_permanent_link_v1') {
        setPermanentLink(loadPermanentLink());
      }
    };

    window.addEventListener('focus', onFocus);
    window.addEventListener('storage', onStorage);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', onStorage);
    };
  }, [hasHydrated, fetchLiveViews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUpdateSuccess(false);
    setCopied(false);

    if (!url.trim()) {
      setError('Please enter a destination URL first.');
      return;
    }

    let normalizedUrl = url.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: normalizedUrl,
          turnstileToken: turnstileTokenRef.current || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to create short link.');
      }

      if (turnstileWidgetIdRef.current && window.turnstile) {
        turnstileTokenRef.current = '';
        window.turnstile.reset(turnstileWidgetIdRef.current);
      }

      const updatedLink: BrowserSavedLink = {
        id: json.data.slug,
        slug: json.data.slug,
        short_url: json.data.short_url,
        original_url: json.data.original_url,
        clicks: Number(json.data.clicks) || 0,
        created_at: json.data.created_at,
        updated_at: json.data.updated_at || new Date().toISOString(),
      };

      savePermanentLink(updatedLink);
      setPermanentLink(updatedLink);
      const nextHistory = addLinkToHistory(updatedLink);
      setHistory(nextHistory);
      setServerActive(true);
      setUpdateSuccess(true);
      setTimeout(() => setUpdateSuccess(false), 3500);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const activeSlug = permanentLink?.slug || PERMANENT_SLUG;
  const displayShortUrl =
    permanentLink?.short_url ||
    (activeSlug === PERMANENT_SLUG
      ? origin
        ? `${origin}/${PERMANENT_SLUG}`
        : `https://safelinknow.xyz/${PERMANENT_SLUG}`
      : origin
        ? `${origin}/s/${activeSlug}`
        : `https://safelinknow.xyz/s/${activeSlug}`);
  const liveViews = permanentLink?.clicks ?? 0;
  const isConfigured = serverActive || Boolean(permanentLink?.original_url);

  const handleUserChange = useCallback((authUser: ClientAuthUser | null) => {
    if (authUser?.lastTargetUrl) {
      setUrl((prev) => prev || authUser.lastTargetUrl || '');
      const local = loadPermanentLink();
      if (local && !local.original_url) {
        const synced: BrowserSavedLink = { ...local, original_url: authUser.lastTargetUrl };
        savePermanentLink(synced);
        setPermanentLink(synced);
      }
    }
  }, []);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(displayShortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white flex flex-col">
      {turnstileSiteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={handleTurnstileLoaded}
        />
      )}
      <div id="home-turnstile-widget" style={{ display: 'none' }} />
      {/* Compact Header (fits 320px+ screens cleanly) */}
      <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-2">
          <BrandLogo size="sm" />

          <nav aria-label="Primary Navigation" className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
            <ThemeToggle />
            <Link
              href="/dashboard"
              aria-label="Dashboard"
              title="Dashboard"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors p-2 sm:px-2.5 sm:py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 sm:bg-transparent sm:border-0"
            >
              <BarChart3 className="w-4 h-4 sm:hidden" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <AuthControl onUserChange={handleUserChange} />
            <UpcomingToolsMenu />
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 pt-3 sm:pt-6 pb-10 sm:pb-16 text-center">
        {/* Anti-Ban Protection Badge */}
        <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-3.5 sm:mb-5 max-w-full">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
          <span className="truncate">Anti-Bypass Shield • Use Free Without Login</span>
        </div>

        <h1 className="text-xl sm:text-4xl font-extrabold tracking-tight text-white mb-2.5 sm:mb-4 leading-snug sm:leading-tight px-1">
          Facebook-Safe Short Links <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Unique Codes &amp; 5-Second Smart Gate
          </span>
        </h1>

        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto mb-5 sm:mb-7 leading-relaxed px-1">
          Every share gets its own clean <code className="text-indigo-300 font-mono">/s/code</code> URL with branded preview protection against social media bans.
        </p>

        {/* Compact Shortener Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-3.5 sm:p-7 shadow-2xl text-left max-w-xl mx-auto backdrop-blur-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="destination-url-input"
                className="block text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
              >
                Destination URL (Set or update target link)
              </label>
              <div className="relative">
                <LinkIcon className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-slate-500" />
                <input
                  id="destination-url-input"
                  type="text"
                  inputMode="url"
                  placeholder="https://example.com/your-target-link"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl sm:rounded-2xl pl-10 sm:pl-12 pr-3.5 sm:pr-4 py-3 sm:py-3.5 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium break-words">
                {error}
              </div>
            )}

            {updateSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                Your Facebook-safe short link is ready!
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 sm:py-4 px-5 sm:px-6 rounded-xl sm:rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] transition-all font-semibold text-sm sm:text-base text-white flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Creating Protected Link...
                </>
              ) : (
                <>
                  Create Protected Short Link <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Latest Short Link Box + Browser-Saved Live View Count */}
          {hasHydrated && (
            <div className="mt-5 sm:mt-6 p-3.5 sm:p-5 rounded-2xl bg-slate-950 border border-emerald-500/30 space-y-3.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[11px] sm:text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />{' '}
                  {activeSlug === PERMANENT_SLUG ? 'Your Latest Link' : 'Your Protected Share Link'}
                </span>

                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-emerald-300 bg-emerald-500/15 px-2.5 sm:px-3 py-0.5 rounded-full border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <Eye className="w-3 h-3" /> Live Views: {liveViews}
                  </span>
                  <button
                    type="button"
                    onClick={fetchLiveViews}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800"
                    title="Refresh live views"
                  >
                    <RefreshCw className="w-3 h-3" /> Refresh
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-slate-900 p-2.5 sm:p-3 rounded-xl border border-slate-800">
                <span className="min-w-0 flex-1 text-[11px] sm:text-sm font-mono text-white break-all sm:truncate block">
                  {displayShortUrl}
                </span>
                <div className="flex items-center justify-end gap-1.5 sm:gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowQr(true)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                    title="View QR Code"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={copyToClipboard}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Google Social Anti-Ban Wrappers */}
              <div className="bg-slate-950/80 border border-slate-800/90 rounded-xl p-2.5 sm:p-3 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Google Social Anti-Ban Links (সোশ্যাল ব্যান প্রটেকশন)
                  </span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 font-medium">
                    100% Ban-Proof
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                  {/* Google.com Copy Link */}
                  <button
                    type="button"
                    onClick={() => {
                      const gUrl = `https://www.google.com/url?q=${encodeURIComponent(displayShortUrl)}`;
                      navigator.clipboard.writeText(gUrl);
                      setCopiedGoogle(true);
                      setTimeout(() => setCopiedGoogle(false), 2500);
                    }}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
                    title="Copy link starting with google.com/url?q=..."
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 flex-shrink-0" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                        </svg>
                        <span className="text-xs font-semibold text-slate-200 group-hover:text-white">Google Copy Link</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono block truncate">google.com/url?q=...</span>
                    </div>
                    <span className="text-[11px] font-medium text-indigo-400 flex items-center gap-1 flex-shrink-0">
                      {copiedGoogle ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedGoogle ? 'Copied' : 'Copy'}
                    </span>
                  </button>

                  {/* Search.app Copy Link */}
                  <button
                    type="button"
                    onClick={() => {
                      const sUrl = `https://search.app/?link=${encodeURIComponent(displayShortUrl)}`;
                      navigator.clipboard.writeText(sUrl);
                      setCopiedSearchApp(true);
                      setTimeout(() => setCopiedSearchApp(false), 2500);
                    }}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/50 text-left transition-all group"
                    title="Copy link starting with search.app/?link=..."
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[9px]">S</span>
                        <span className="text-xs font-semibold text-slate-200 group-hover:text-white">Copy Search.app</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono block truncate">search.app/?link=...</span>
                    </div>
                    <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-1 flex-shrink-0">
                      {copiedSearchApp ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedSearchApp ? 'Copied' : 'Copy'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-[11px] sm:text-xs">
                <div className="min-w-0 flex-1 text-slate-400 truncate">
                  {permanentLink?.original_url ? (
                    <>
                      Target: <span className="text-slate-200 font-mono">{permanentLink.original_url}</span>
                    </>
                  ) : isConfigured ? (
                    <span className="text-emerald-400">Status: Active on server (enter a URL above to update)</span>
                  ) : (
                    <span className="text-amber-300">Not set yet — paste a URL above and click Save</span>
                  )}
                </div>

                <span className="text-[11px] text-slate-500 flex-shrink-0">
                  Saved in browser (no login required)
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Shortened Links History List with numbers and time */}
        {hasHydrated && history.length > 0 && (
          <div className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl text-left max-w-xl mx-auto backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-indigo-400" />
                <h2 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                  Shortened Links History (মোট লিঙ্ক)
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-extrabold text-xs">
                Total: {history.length} {history.length === 1 ? 'Link' : 'Links'}
              </span>
            </div>

            <div className="space-y-2.5">
              {history.map((item, index) => {
                const itemNum = history.length - index;
                const isItemCopied = copiedId === item.id;
                const itemPath =
                  item.slug === PERMANENT_SLUG ? `/${PERMANENT_SLUG}` : `/s/${item.slug}`;
                const itemFullUrl = item.short_url || `${origin}${itemPath}`;
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-slate-700/80 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 font-bold text-xs font-mono">
                          #{itemNum}
                        </span>
                        <span className="font-mono text-xs sm:text-sm font-semibold text-white">
                          {itemPath}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1 text-slate-400">
                          <Clock className="w-3 h-3 text-slate-500" />
                          {formatLinkDateTime(item.created_at)}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-slate-400 truncate font-mono bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-800/60 flex items-center justify-between gap-2">
                      <span className="truncate flex-1">{item.original_url}</span>
                      <a
                        href={item.original_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-500 hover:text-slate-300 transition-colors flex-shrink-0"
                        title="Open destination URL"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                        <Eye className="w-3 h-3" /> {item.clicks} views
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {/* Direct SafeLink */}
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(itemFullUrl);
                            setCopiedId(`${item.id}-direct`);
                            setTimeout(() => setCopiedId(null), 2500);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-[11px] font-medium transition-all"
                          title="Copy direct SafeLink URL"
                        >
                          {copiedId === `${item.id}-direct` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> SafeLink
                            </>
                          )}
                        </button>

                        {/* Google Copy Link */}
                        <button
                          type="button"
                          onClick={() => {
                            const gUrl = `https://www.google.com/url?q=${encodeURIComponent(itemFullUrl)}`;
                            navigator.clipboard.writeText(gUrl);
                            setCopiedId(`${item.id}-google`);
                            setTimeout(() => setCopiedId(null), 2500);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-[11px] font-medium transition-all hover:text-white"
                          title="Copy Google Anti-Ban link (starts with google.com)"
                        >
                          {copiedId === `${item.id}-google` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" /> Copied
                            </>
                          ) : (
                            <>
                              <span className="text-blue-400 font-bold text-[10px]">G</span> Google
                            </>
                          )}
                        </button>

                        {/* Search.app Link */}
                        <button
                          type="button"
                          onClick={() => {
                            const sUrl = `https://search.app/?link=${encodeURIComponent(itemFullUrl)}`;
                            navigator.clipboard.writeText(sUrl);
                            setCopiedId(`${item.id}-search`);
                            setTimeout(() => setCopiedId(null), 2500);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-[11px] font-medium transition-all hover:text-white"
                          title="Copy Search.app link (Google app direct mobile link)"
                        >
                          {copiedId === `${item.id}-search` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" /> Copied
                            </>
                          ) : (
                            <>
                              <span className="text-emerald-400 font-bold text-[10px]">S</span> Search.app
                            </>
                          )}
                        </button>

                        <a
                          href={itemPath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition-all"
                        >
                          Visit
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Features Row */}
        <section aria-label="Core Features" className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5 max-w-4xl mx-auto mt-8 sm:mt-14 text-left">
          <article className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <ShieldCheck className="w-7 h-7 text-emerald-400 mb-3" />
            <h2 className="text-sm sm:text-base font-bold text-white mb-1">Anti-Bypass Protection</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Destination URLs are hidden from static HTML and public APIs, with server-verified timing before any redirect.
            </p>
          </article>
          <article className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <Clock className="w-7 h-7 text-indigo-400 mb-3" />
            <h2 className="text-sm sm:text-base font-bold text-white mb-1">10-Second Smart Gate</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Visitors complete a quick 2-second human check or 10-second countdown before securely continuing to your link.
            </p>
          </article>
          <article className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <BarChart3 className="w-7 h-7 text-purple-400 mb-3" />
            <h2 className="text-sm sm:text-base font-bold text-white mb-1">One Permanent Link</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Update your target URL anytime on the same fixed link while keeping all live view counts saved in your browser.
            </p>
          </article>
        </section>

        {/* Server-rendered SEO Content (How It Works + FAQs) */}
        {children}
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-8 px-3 sm:px-6 text-xs text-slate-400">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left space-y-2">
            <p className="font-semibold text-slate-300">
              SafeLink &mdash; Ban-Resistant Hardened URL Gateway &amp; Shortener
            </p>
            <p className="text-slate-500">
              Protected by Cloudflare &amp; Google Safe Browsing. Contact:{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-indigo-400 hover:underline">
                {SUPPORT_EMAIL}
              </a>
            </p>
            <div className="flex items-center justify-center md:justify-start gap-2 pt-1">
              <span className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">Follow Us:</span>
              <SocialLinks iconSize="sm" />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/pdf-converter" className="text-rose-300 hover:text-rose-200 font-medium transition-colors">
              PDF Converter
            </Link>
            <Link href="/pdf-converter/compress" className="hover:text-white transition-colors">
              Compress PDF
            </Link>
            <Link href="/pdf-converter/merge" className="hover:text-white transition-colors">
              Merge PDF
            </Link>
            <Link href="/pdf-converter/jpg-to-pdf" className="hover:text-white transition-colors">
              JPG to PDF
            </Link>
            <Link href="/pdf-converter/pdf-to-jpg" className="hover:text-white transition-colors">
              PDF to JPG
            </Link>
            <Link href="/about" className="hover:text-white transition-colors">
              About
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/debug" className="hover:text-white transition-colors">
              Debugger
            </Link>
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>

      {/* QR Code Modal */}
      <QrCodeModal
        url={displayShortUrl}
        slug={activeSlug}
        isOpen={showQr}
        onClose={() => setShowQr(false)}
      />
    </div>
  );
}

