'use client';

import { useState, useEffect, useCallback } from 'react';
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
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import QrCodeModal from '@/components/QrCodeModal';
import BrandLogo from '@/components/BrandLogo';
import SocialLinks from '@/components/SocialLinks';
import GateSwitch from '@/components/GateSwitch';
import LinkHistoryList from '@/components/LinkHistoryList';
import { TURNSTILE_SCRIPT_URL, useTurnstile } from '@/lib/useTurnstile';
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
  getShareUrl,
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
  const [gateEnabled, setGateEnabled] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [permanentLink, setPermanentLink] = useState<BrowserSavedLink | null>(null);
  const [history, setHistory] = useState<HistoryLinkItem[]>([]);
  const [origin, setOrigin] = useState('');
  const [hasHydrated, setHasHydrated] = useState(false);
  const turnstile = useTurnstile('home-turnstile-widget');

  // Hydrate latest link and history directly from browser localStorage
  useEffect(() => {
    setOrigin(window.location.origin);
    const saved = loadPermanentLink();
    if (saved) {
      setPermanentLink(saved);
      if (saved.original_url) {
        setUrl(saved.original_url);
      }
      setGateEnabled(saved.gate === true);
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
      if (!res.ok) return;
      const data = await res.json();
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
          turnstileToken: turnstile.tokenRef.current || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to create short link.');
      }

      turnstile.resetToken();

      const updatedLink: BrowserSavedLink = {
        id: json.data.slug,
        slug: json.data.slug,
        short_url: json.data.short_url,
        original_url: json.data.original_url,
        clicks: Number(json.data.clicks) || 0,
        created_at: json.data.created_at,
        updated_at: json.data.updated_at || new Date().toISOString(),
        gate: gateEnabled,
      };

      // Add to history first: an empty history is seeded from the saved permanent link
      setHistory(addLinkToHistory({ ...updatedLink, edit_key: json.data.edit_key }));
      savePermanentLink(updatedLink);
      setPermanentLink(updatedLink);
      setUpdateSuccess(true);
      setTimeout(() => setUpdateSuccess(false), 3500);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const activeSlug = permanentLink?.slug || PERMANENT_SLUG;
  const displayShortUrl = getShareUrl(
    {
      slug: activeSlug,
      short_url: permanentLink?.short_url,
      gate: gateEnabled,
      google_url: history.find((h) => h.slug === activeSlug)?.google_url,
    },
    origin
  );
  const liveViews = permanentLink?.clicks ?? 0;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(displayShortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white flex flex-col">
      {turnstile.enabled && (
        <Script
          src={TURNSTILE_SCRIPT_URL}
          strategy="afterInteractive"
          onLoad={turnstile.handleScriptLoad}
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
              href="/dashboard"
              className="text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors px-2.5 py-1.5 rounded-lg"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 pt-3 sm:pt-6 pb-10 sm:pb-16 text-center">
        <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-3.5 sm:mb-5 max-w-full">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
          <span className="truncate">Free, no login needed</span>
        </div>

        <h1 className="text-xl sm:text-4xl font-extrabold tracking-tight text-white mb-2.5 sm:mb-4 leading-snug sm:leading-tight px-1">
          SafeLinkNow &mdash; Short Links That Open Instantly <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            QR Codes &amp; Live Click Counts
          </span>
        </h1>

        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto mb-5 sm:mb-7 leading-relaxed px-1">
          <strong className="text-slate-200 font-semibold">SafeLinkNow</strong> gives every share its own clean{' '}
          <code className="text-indigo-300 font-mono">/s/code</code> URL that goes straight to your page.
        </p>

        {/* Compact Shortener Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-3.5 sm:p-7 shadow-2xl text-left max-w-xl mx-auto backdrop-blur-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="destination-url-input"
                className="block text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
              >
                Destination URL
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
                Your short link is ready!
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 sm:py-4 px-5 sm:px-6 rounded-xl sm:rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] transition-all font-semibold text-sm sm:text-base text-white flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Creating Link...
                </>
              ) : (
                <>
                  Create Short Link <ArrowRight className="w-4 h-4" />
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
                  {activeSlug === PERMANENT_SLUG ? 'Your Latest Link' : 'Your Share Link'}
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

              {/* 5-second countdown switch */}
              <div className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-900/90 border border-slate-800 rounded-xl text-xs gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                      gateEnabled
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 text-left">
                    <span className="font-semibold text-slate-200 block text-xs truncate">
                      ৫ সেকেন্ডের অপেক্ষার পেজ
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                      {gateEnabled ? (
                        <span className="text-emerald-400 font-medium">চালু: ৫ সেকেন্ড পর সাইট খুলবে। Facebook-এ শেয়ার করলে বন্ধ রাখুন</span>
                      ) : (
                        <span>বন্ধ: ক্লিক করলেই সরাসরি সাইট খুলবে</span>
                      )}
                    </span>
                  </div>
                </div>

                <GateSwitch
                  enabled={gateEnabled}
                  onToggle={() => {
                    const nextVal = !gateEnabled;
                    setGateEnabled(nextVal);
                    const current = loadPermanentLink();
                    if (current) {
                      const updated = { ...current, gate: nextVal };
                      savePermanentLink(updated);
                      setPermanentLink(updated);
                    }
                  }}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-[11px] sm:text-xs">
                <div className="min-w-0 flex-1 text-slate-400 truncate">
                  Target: <span className="text-slate-200 font-mono">{permanentLink?.original_url}</span>
                </div>

                <span className="text-[11px] text-slate-500 flex-shrink-0">
                  Saved in browser (no login required)
                </span>
              </div>
            </div>
          )}
        </div>

        {hasHydrated && history.length > 0 && (
          <LinkHistoryList history={history} origin={origin} onChange={setHistory} />
        )}

        {/* Features Row */}
        <section aria-label="Core Features" className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5 max-w-4xl mx-auto mt-8 sm:mt-14 text-left">
          <article className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <ShieldCheck className="w-7 h-7 text-emerald-400 mb-3" />
            <h2 className="text-sm sm:text-base font-bold text-white mb-1">Destination Checks</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Unsafe addresses and links to other shorteners are refused, and reported domains can be blocked.
            </p>
          </article>
          <article className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <Clock className="w-7 h-7 text-indigo-400 mb-3" />
            <h2 className="text-sm sm:text-base font-bold text-white mb-1">Direct Redirects</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Links open your page right away. You can add a 5-second countdown page to any link.
            </p>
          </article>
          <article className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <BarChart3 className="w-7 h-7 text-purple-400 mb-3" />
            <h2 className="text-sm sm:text-base font-bold text-white mb-1">Live Click Counts</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every link has its own view count with known bots filtered out. Your link history is saved in your browser.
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
              SafeLinkNow &mdash; Free URL Shortener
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
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Dashboard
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

