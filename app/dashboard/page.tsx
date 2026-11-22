'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart2,
  ExternalLink,
  Copy,
  Check,
  ArrowLeft,
  MousePointerClick,
  Layers,
  Clock,
  ListOrdered,
  ShieldCheck,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import BrandLogo from '@/components/BrandLogo';
import AuthControl from '@/components/AuthControl';
import UpcomingToolsMenu from '@/components/UpcomingToolsMenu';
import {
  BrowserSavedLink,
  HistoryLinkItem,
  PERMANENT_SLUG,
  loadPermanentLink,
  loadLinkHistory,
  mergePermanentLinkClicks,
  formatLinkDateTime,
  updateHistoryLinkAntiBypass,
  toggleAllHistoryLinksAntiBypass,
  getLinkFormattedUrl,
} from '@/lib/browserStorage';

export default function DashboardPage() {
  const [link, setLink] = useState<BrowserSavedLink | null>(null);
  const [history, setHistory] = useState<HistoryLinkItem[]>([]);
  const [serverActive, setServerActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchLinkStats = () => {
    const local = loadPermanentLink();
    if (local) setLink(local);

    const hist = loadLinkHistory();
    setHistory(hist);

    fetch(`/api/links/${PERMANENT_SLUG}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.slug === PERMANENT_SLUG) {
          setServerActive(true);
          setLink(mergePermanentLinkClicks(Number(data.clicks) || 0, data.created_at));
        } else {
          setServerActive(false);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLinkStats();
  }, []);

  const totalLinks = history.length > 0 ? history.length : (serverActive || link?.original_url ? 1 : 0);
  const totalClicks = history.length > 0
    ? history.reduce((acc, cur) => acc + (cur.clicks || 0), 0)
    : (link?.clicks ?? 0);

  const copyLink = () => {
    const full = `${window.location.origin}/${PERMANENT_SLUG}`;
    navigator.clipboard.writeText(full);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyHistoryUrl = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/70 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-xs sm:text-sm font-medium flex-shrink-0">
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            <ThemeToggle />
            <div className="hidden sm:block">
              <BrandLogo size="sm" subtitle="Dashboard" />
            </div>
            <AuthControl />
            <UpcomingToolsMenu />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3.5 sm:px-6 py-6 sm:py-10 space-y-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Shortened Links Dashboard</h1>
          <p className="text-xs sm:text-sm text-slate-400">Total shortened links count, live analytics, and complete history with timestamps.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5">
          <div className="p-4 sm:p-6 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Links Shortened</span>
              <Layers className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {loading ? '-' : totalLinks}
            </div>
          </div>

          <div className="p-4 sm:p-6 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Views / Clicks</span>
              <MousePointerClick className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {loading ? '-' : totalClicks.toLocaleString()}
            </div>
          </div>

          <div className="p-4 sm:p-6 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Gateway Status</span>
              <BarChart2 className="w-4 h-4 text-violet-400" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-emerald-400">
              {loading ? '-' : totalLinks > 0 ? 'Active' : 'Not Set'}
            </div>
          </div>
        </div>

        {/* Full History List Table with numbers and timestamps */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl">
          <div className="p-4 sm:p-6 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base sm:text-lg font-bold text-white">
                All Shortened Links ({totalLinks})
              </h2>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const allEnabled = history.every((h) => h.anti_bypass !== false);
                    const next = toggleAllHistoryLinksAntiBypass(!allEnabled);
                    setHistory(next);
                  }}
                  className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium transition-colors"
                  title="Toggle 5-second anti-bypass for all links"
                >
                  {history.every((h) => h.anti_bypass !== false) ? 'সবগুলো 0s অফ করুন' : 'সবগুলো 5s অন করুন'}
                </button>
              )}
              <span className="text-xs text-slate-400 hidden sm:inline">
                Showing all shortened links with number &amp; creation time
              </span>
            </div>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              <div className="h-14 bg-slate-800/40 rounded-xl animate-pulse" />
              <div className="h-14 bg-slate-800/40 rounded-xl animate-pulse" />
            </div>
          ) : history.length === 0 && !link?.original_url ? (
            <div className="text-center py-12 sm:py-16 px-4 text-slate-500">
              <p className="text-sm">No shortened links created yet.</p>
              <Link href="/" className="mt-3 inline-block text-xs font-semibold text-indigo-400 hover:underline">
                Shorten your first link &rarr;
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {history.map((item, idx) => {
                const itemNum = history.length - idx;
                const isCopied = copiedId === item.id;
                const itemAntiBypass = item.anti_bypass !== false;
                const origin = typeof window !== 'undefined' ? window.location.origin : '';
                const { searchAppUrl } = getLinkFormattedUrl(item, origin);

                return (
                  <div key={item.id} className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 font-bold text-xs font-mono">
                          #{itemNum}
                        </span>
                        <span className="font-mono text-sm sm:text-base font-bold text-white">
                          /{item.slug}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-full">
                          <Clock className="w-3 h-3 text-slate-500" />
                          {formatLinkDateTime(item.created_at)}
                        </span>
                      </div>

                      <div className="text-xs text-slate-400 truncate font-mono flex items-center gap-2">
                        <span className="text-slate-500">Target:</span>
                        <span className="truncate text-slate-300">{item.original_url}</span>
                        <a
                          href={item.original_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-500 hover:text-slate-300 flex-shrink-0"
                          title="Open target URL"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      {/* 5-Second Anti-Bypass Switch on Dashboard */}
                      <div className="inline-flex items-center gap-2.5 px-2.5 py-1 rounded-lg bg-slate-950/70 border border-slate-800 text-xs">
                        <ShieldCheck
                          className={`w-3.5 h-3.5 flex-shrink-0 ${
                            itemAntiBypass ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        />
                        <span className="text-[11px] text-slate-300">
                          ৫ সে. অ্যান্টি-বাইপাস:{' '}
                          {itemAntiBypass ? (
                            <span className="text-emerald-400 font-semibold">চালু (5s Gate)</span>
                          ) : (
                            <span className="text-amber-400 font-semibold">বন্ধ (0s Direct)</span>
                          )}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={itemAntiBypass}
                          onClick={() => {
                            const updated = updateHistoryLinkAntiBypass(item.id, !itemAntiBypass);
                            setHistory(updated);
                          }}
                          className={`relative inline-flex h-4 w-7 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            itemAntiBypass ? 'bg-emerald-500' : 'bg-slate-700'
                          }`}
                          title={
                            itemAntiBypass
                              ? 'Click to turn OFF 5s countdown for this link'
                              : 'Click to turn ON 5s countdown for this link'
                          }
                        >
                          <span
                            className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              itemAntiBypass ? 'translate-x-3' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3 flex-shrink-0">
                      <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                        {item.clicks} views
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyHistoryUrl(searchAppUrl, item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
                          title="Copy Google Anti-Ban link"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-300" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy
                            </>
                          )}
                        </button>
                        <a
                          href={searchAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                          title="Visit link"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
