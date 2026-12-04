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
  updateHistoryLinkAntiBypass,
  toggleAllHistoryLinksAntiBypass,
  getLinkFormattedUrl,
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
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [antiBypassEnabled, setAntiBypassEnabled] = useState(true);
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
      if (typeof saved.anti_bypass === 'boolean') {
        setAntiBypassEnabled(saved.anti_bypass);
      }
    }
    const historyList = loadLinkHistory();
    setHistory(historyList);
    setHasHydrated(true);
  }, []);

  // Poll live view count only after the visitor has actually shortened a link
  const fetchLiveViews = useCallback(async () => {
    try {
      const saved = loadPermanentLink();
      if (!saved?.original_url) return;
      const activeSlug = saved.slug || PERMANENT_SLUG;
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
        anti_bypass: antiBypassEnabled,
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
  const rawBaseUrl =
    permanentLink?.short_url ||
    (activeSlug === PERMANENT_SLUG
      ? origin
        ? `${origin}/${PERMANENT_SLUG}`
        : `https://safelinknow.xyz/${PERMANENT_SLUG}`
      : origin
        ? `${origin}/s/${activeSlug}`
        : `https://safelinknow.xyz/s/${activeSlug}`);

  // When antiBypassEnabled is false, append ?direct=1 to skip 5s gateway and redirect instantly
  const rawShortUrl = antiBypassEnabled
    ? rawBaseUrl
    : rawBaseUrl.includes('?')
      ? `${rawBaseUrl}&direct=1`
      : `${rawBaseUrl}?direct=1`;

  // Official Google Search.app Anti-Ban link (No redirect notice, direct instant routing)
  const displayShortUrl = `https://search.app/?link=${rawShortUrl}`;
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
          <div className="flex-shrink-0 min-w-0">
            <BrandLogo size="sm" />
          </div>

          <nav aria-label="Primary Navigation" className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
            <ThemeToggle />
            <Link
              href="/video-downloader"
              aria-label="Video Downloader"
              title="Social Video Downloader"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-blue-300 hover:text-white transition-colors sm:px-2.5 sm:py-1.5 rounded-lg sm:bg-transparent sm:border-0"
            >
              <span>Video Downloader</span>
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
          SafeLinkNow &mdash; Facebook-Safe Short Links <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Unique Codes &amp; 5-Second Smart Gate
          </span>
        </h1>

        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto mb-5 sm:mb-7 leading-relaxed px-1">
          <strong className="text-slate-200 font-semibold">SafeLinkNow</strong> gives every share its own clean{' '}
          <code className="text-indigo-300 font-mono">/s/code</code> URL with branded preview protection against social media bans, plus free PDF &amp; video tools.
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

          {/* Latest Short Link Box — ONLY shown after the user actually shortens a link */}
          {hasHydrated && Boolean(permanentLink?.original_url) && (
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
                <div className="min-w-0 flex-1 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-xs flex-shrink-0" title="Google Search.app">
                    S
                  </span>
                  <span className="min-w-0 flex-1 text-[11px] sm:text-sm font-mono text-white break-all sm:truncate block">
                    {displayShortUrl}
                  </span>
                </div>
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

              {/* 5-Second Anti-Bypass Switch */}
              <div className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-900/90 border border-slate-800 rounded-xl text-xs gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                      antiBypassEnabled
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 text-left">
                    <span className="font-semibold text-slate-200 block text-xs truncate">
                      5-Second Anti-Bypass Gateway (৫ সেকেন্ডের গেটওয়ে)
                    </span>
                    <span className="text-[11px] text-slate-400 block truncate">
                      {antiBypassEnabled ? (
                        <span className="text-emerald-400 font-medium">চালু আছে — ৫ সেকেন্ড কাউন্টডাউন ও অ্যান্টি-বট প্রটেকশন</span>
                      ) : (
                        <span className="text-amber-400 font-medium">বন্ধ করা হয়েছে — ক্লিক করলেই ০ সেকেন্ডে সরাসরি রিডাইরেক্ট</span>
                      )}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={antiBypassEnabled}
                  onClick={() => {
                    const nextVal = !antiBypassEnabled;
                    setAntiBypassEnabled(nextVal);
                    const current = loadPermanentLink();
                    if (current) {
                      const updated = { ...current, anti_bypass: nextVal };
                      savePermanentLink(updated);
                      setPermanentLink(updated);
                    }
                  }}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    antiBypassEnabled ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                  title={antiBypassEnabled ? 'Click to turn OFF 5-second gateway' : 'Click to turn ON 5-second gateway'}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      antiBypassEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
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

        {/* Shortened Links History List with individual and bulk 5-Second Anti-Bypass toggles */}
        {hasHydrated && history.length > 0 && (
          <div className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl text-left max-w-xl mx-auto backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-indigo-400" />
                <h2 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                  Shortened Links History (মোট লিঙ্ক)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const allEnabled = history.every((h) => h.anti_bypass !== false);
                    const next = toggleAllHistoryLinksAntiBypass(!allEnabled);
                    setHistory(next);
                  }}
                  className="text-[10px] sm:text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium transition-colors"
                  title="সবগুলো লিঙ্কের ৫ সেকেন্ড গেট একসাথে অন বা অফ করুন"
                >
                  {history.every((h) => h.anti_bypass !== false) ? 'সবগুলো 0s অফ' : 'সবগুলো 5s অন'}
                </button>
                <span className="px-2.5 sm:px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-extrabold text-xs">
                  Total: {history.length}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {history.map((item, index) => {
                const itemNum = history.length - index;
                const isItemCopied = copiedId === item.id;
                const itemAntiBypass = item.anti_bypass !== false;
                const itemPath =
                  item.slug === PERMANENT_SLUG ? `/${PERMANENT_SLUG}` : `/s/${item.slug}`;
                const { searchAppUrl: itemSearchUrl } = getLinkFormattedUrl(item, origin);

                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-slate-700/80 transition-all space-y-2.5"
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

                    {/* Individual 5-Second Anti-Bypass Switch */}
                    <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800/90 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <ShieldCheck
                          className={`w-3.5 h-3.5 flex-shrink-0 ${
                            itemAntiBypass ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        />
                        <span className="text-[11px] text-slate-300 truncate">
                          ৫ সে. অ্যান্টি-বাইপাস:{' '}
                          {itemAntiBypass ? (
                            <span className="text-emerald-400 font-semibold">চালু (5s Gate)</span>
                          ) : (
                            <span className="text-amber-400 font-semibold">বন্ধ (0s Direct)</span>
                          )}
                        </span>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={itemAntiBypass}
                        onClick={() => {
                          const updated = updateHistoryLinkAntiBypass(item.id, !itemAntiBypass);
                          setHistory(updated);
                        }}
                        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          itemAntiBypass ? 'bg-emerald-500' : 'bg-slate-700'
                        }`}
                        title={
                          itemAntiBypass
                            ? 'Click to turn OFF 5s gateway for this link'
                            : 'Click to turn ON 5s gateway for this link'
                        }
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                            itemAntiBypass ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-0.5 text-xs">
                      <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                        <Eye className="w-3 h-3" /> {item.clicks} views
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(itemSearchUrl);
                            setCopiedId(item.id);
                            setTimeout(() => setCopiedId(null), 2500);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-medium transition-all"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> Copy Link
                            </>
                          )}
                        </button>
                        <a
                          href={itemSearchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-all"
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
              SafeLinkNow &mdash; Ban-Resistant Hardened URL Gateway &amp; Free Web Tools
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
            <Link href="/video-clipper" className="text-amber-300 hover:text-amber-200 font-medium transition-colors">
              AI Video Clipper
            </Link>
            <Link href="/video-downloader" className="text-blue-300 hover:text-blue-200 font-medium transition-colors">
              Video Downloader
            </Link>
            <Link href="/pdf-converter" className="text-rose-300 hover:text-rose-200 font-medium transition-colors">
              PDF Converter
            </Link>
            <Link href="/blog" className="text-indigo-300 hover:text-indigo-200 font-medium transition-colors">
              Guides &amp; Blog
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
            <a href="/nabil-rahman" className="text-violet-300 hover:text-violet-200 font-medium transition-colors">
              Nabil Portfolio
            </a>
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

