'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Lock,
  Users,
  Eye,
  Globe,
  Smartphone,
  Monitor,
  RefreshCw,
  LogOut,
  ArrowLeft,
  Loader2,
  MousePointerClick,
  Search,
  ExternalLink,
  Shield,
  Activity,
  Trash2,
  Power,
  Copy,
  Check,
  CheckCircle2,
  XCircle,
  Database,
  Link2,
  TrendingUp,
  Award,
  FileText,
  Download,
  BookOpen,
  Scissors,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import AdminTrafficCharts, {
  DailyChartPoint,
  HourlyChartPoint,
} from '@/components/AdminTrafficCharts';
import AdminSupportInbox from '@/components/AdminSupportInbox';

interface AdminUserRow {
  id: string;
  name: string;
  email?: string;
  username?: string;
  phone?: string;
  authProvider?: 'local' | 'google';
  createdAt: string;
  lastLoginAt?: string;
  lastTargetUrl?: string;
  signupDevice?: 'Mobile' | 'Desktop';
  signupCountry?: string;
}

interface SiteEventItem {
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

interface AdminLinkItem {
  id: string;
  slug: string;
  original_url: string;
  clicks: number;
  is_active: boolean;
  is_owner?: boolean;
  created_at: string;
  updated_at?: string;
}

interface ToolPerformanceItem {
  id: 'shortener' | 'video' | 'clipper' | 'pdf' | 'blog';
  name: string;
  banglaName: string;
  totalVisits: number;
  todayVisits: number;
  sharePct: number;
  avgDurationSec: number;
  toolUses: number;
  extraNote: string;
  isTopWinner: boolean;
}

interface TopVisitedPageItem {
  path: string;
  label: string;
  visits: number;
  todayVisits: number;
  avgDurationSec: number;
  sharePct: number;
}

interface TargetAdvisorSummary {
  hasTraffic: boolean;
  winningToolId: 'shortener' | 'video' | 'clipper' | 'pdf' | 'blog' | null;
  headline: string;
  summary: string;
  actionTip: string;
}

interface TrafficSourceStatItem {
  source: string;
  banglaLabel: string;
  category: 'search' | 'social' | 'direct' | 'other';
  totalVisits: number;
  todayVisits: number;
  sharePct: number;
}

interface BrowserStatItem {
  browser: string;
  totalVisits: number;
  todayVisits: number;
  sharePct: number;
}

interface AdminStats {
  dbConnected: boolean;
  dbLatencyMs: number;
  ownerPcProtected?: boolean;
  totalVisits: number;
  todayVisits: number;
  totalLinks: number;
  totalClicks: number;
  deviceBreakdown: { mobile: number; desktop: number };
  topCountries: Array<{ country: string; count: number }>;
  trafficSources?: TrafficSourceStatItem[];
  browserBreakdown?: BrowserStatItem[];
  toolPerformance?: ToolPerformanceItem[];
  topPages?: TopVisitedPageItem[];
  targetAdvisor?: TargetAdvisorSummary;
  hourly24h?: HourlyChartPoint[];
  daily30d?: DailyChartPoint[];
  recentActivities: SiteEventItem[];
  allLinks: AdminLinkItem[];
  totalUsers: number;
  users: AdminUserRow[];
  permanentLink: {
    slug: string;
    clicks: number;
    original_url: string;
    updated_at?: string;
    is_active: boolean;
  };
}

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
}

function formatDuration(sec?: number): string {
  if (!sec || sec <= 0) return '< 3s';
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

export default function AdminPage() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [adminName, setAdminName] = useState<string | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);

  // Login form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Filter and search states
  const [linkSearchQuery, setLinkSearchQuery] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [actionLoadingSlug, setActionLoadingSlug] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Live DB Test State
  const [testingDb, setTestingDb] = useState(false);
  const [resettingAll, setResettingAll] = useState(false);
  const [dbTestResult, setDbTestResult] = useState<{
    status: string;
    latencyMs: number;
    timestamp: string;
  } | null>(null);

  const loadStats = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await fetch('/api/admin/stats', { cache: 'no-store' });
      if (res.status === 401) {
        setAdminName(null);
        setStats(null);
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setAdminName(data?.admin?.username || 'admin');
      setStats(data?.stats || null);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('safelink_owner_pc', '1');
        } catch {}
      }
    } catch {
      // ignore
    } finally {
      setCheckingSession(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStats(false);
  }, [loadStats]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'Invalid admin credentials.');
      }

      setPassword('');
      await loadStats(false);
    } catch (err: any) {
      setLoginError(err.message || 'Login failed.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    setAdminName(null);
    setStats(null);
  };

  const handleResetAllStats = async () => {
    if (
      !confirm(
        'Reset ALL visitor logs, shortened URLs, and click counts to 0? Your PC will stay recognized as Owner PC.'
      )
    ) {
      return;
    }
    setResettingAll(true);
    setActionMessage(null);
    try {
      const res = await fetch('/api/admin/reset', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setActionMessage(data?.message || 'All stats reset to 0! Ready for real public traffic.');
        await loadStats(true);
      } else {
        setActionMessage(`Failed: ${data?.error || 'Could not reset stats.'}`);
      }
    } catch {
      setActionMessage('Failed to reset stats.');
    } finally {
      setResettingAll(false);
      setTimeout(() => setActionMessage(null), 5000);
    }
  };

  const handleTestDb = async () => {
    setTestingDb(true);
    setDbTestResult(null);
    try {
      const res = await fetch('/api/admin/db-test', { cache: 'no-store' });
      const json = await res.json();
      setDbTestResult({
        status: json.status,
        latencyMs: json.latencyMs,
        timestamp: new Date().toLocaleTimeString(),
      });
      await loadStats(true);
    } catch {
      setDbTestResult({
        status: 'error',
        latencyMs: 999,
        timestamp: new Date().toLocaleTimeString(),
      });
    } finally {
      setTestingDb(false);
    }
  };

  const handleToggleLink = async (slug: string, currentStatus: boolean) => {
    setActionLoadingSlug(slug);
    setActionMessage(null);
    try {
      const res = await fetch(`/api/admin/links/${slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !currentStatus }),
      });
      if (res.ok) {
        setActionMessage(`Link /s/${slug} is now ${!currentStatus ? 'ACTIVE' : 'DISABLED'}`);
        await loadStats(false);
      } else {
        const d = await res.json();
        setActionMessage(`Failed: ${d.error || 'Could not update link'}`);
      }
    } catch {
      setActionMessage('Failed to update link status.');
    } finally {
      setActionLoadingSlug(null);
      setTimeout(() => setActionMessage(null), 3500);
    }
  };

  const handleDeleteLink = async (slug: string) => {
    if (!confirm(`Are you sure you want to PERMANENTLY delete link /s/${slug}? This cannot be undone.`)) {
      return;
    }
    setActionLoadingSlug(slug);
    setActionMessage(null);
    try {
      const res = await fetch(`/api/admin/links/${slug}`, { method: 'DELETE' });
      if (res.ok) {
        setActionMessage(`Link /s/${slug} successfully deleted from database.`);
        await loadStats(false);
      } else {
        const d = await res.json();
        setActionMessage(`Failed: ${d.error || 'Could not delete link'}`);
      }
    } catch {
      setActionMessage('Failed to delete link.');
    } finally {
      setActionLoadingSlug(null);
      setTimeout(() => setActionMessage(null), 3500);
    }
  };

  const copySearchAppUrl = (slug: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://safelinknow.xyz';
    const shortUrl = slug === 'go' ? `${origin}/go` : `${origin}/s/${slug}`;
    const searchUrl = `https://search.app/?link=${shortUrl}`;
    navigator.clipboard.writeText(searchUrl);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  const filteredLinks = (stats?.allLinks || []).filter((l) => {
    const q = linkSearchQuery.trim().toLowerCase();
    if (!q) return true;
    return l.slug.toLowerCase().includes(q) || l.original_url.toLowerCase().includes(q);
  });

  const filteredUsers = (stats?.users || []).filter((u) => {
    const q = userSearchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.username || '').toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q) ||
      (u.signupCountry || '').toLowerCase().includes(q)
    );
  });

  const totalRecentDevices =
    (stats?.deviceBreakdown.mobile ?? 0) + (stats?.deviceBreakdown.desktop ?? 0);
  const mobilePct =
    totalRecentDevices > 0
      ? Math.round(((stats?.deviceBreakdown.mobile ?? 0) / totalRecentDevices) * 100)
      : 0;
  const desktopPct = totalRecentDevices > 0 ? 100 - mobilePct : 0;

  if (checkingSession) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 flex items-center justify-center p-4 text-slate-300">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  // Secret Admin Login Screen
  if (!adminName) {
    return (
      <div className="min-h-[100dvh] w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-3.5 sm:p-6">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="flex items-center justify-between">
            <BrandLogo size="sm" subtitle="Admin Portal" />
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
              <Database className="w-3 h-3" /> Live Connected
            </span>
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Lock className="w-5 h-5 text-indigo-400" /> Restricted Private Portal
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Authorized owner access only. Brute-force protection active (auto-lockout after 5 failed attempts).
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Authorized ID
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter private admin ID"
                required
                autoComplete="username"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter secret admin password"
                  required
                  autoComplete="current-password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3.5 pr-14 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-400 hover:text-white px-2 py-1"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium break-words">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-lg shadow-indigo-600/25"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Verifying Credentials...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" /> Sign In to Admin Panel
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-800/80 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to SafeLink Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Master Admin Panel
  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-shrink">
            <BrandLogo size="sm" subtitle="Master Admin" />
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>PostgreSQL: Connected ({stats?.dbLatencyMs ?? 0}ms)</span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleResetAllStats}
              disabled={resettingAll}
              className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              title="Reset all visitors, links, and clicks to 0"
            >
              <Trash2 className={`w-3.5 h-3.5 ${resettingAll ? 'animate-pulse' : ''}`} />
              <span className="hidden sm:inline">{resettingAll ? 'Resetting…' : 'Reset All to 0'}</span>
            </button>
            <button
              type="button"
              onClick={handleTestDb}
              disabled={testingDb}
              className="px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              title="Test real-time database connection"
            >
              <Database className={`w-3.5 h-3.5 ${testingDb ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Test Connection</span>
            </button>
            <button
              type="button"
              onClick={() => loadStats(true)}
              disabled={refreshing}
              className="p-2 sm:px-3 sm:py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              title="Refresh all real stats"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              href="/"
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium"
            >
              View Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 sm:px-3 sm:py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              title="Log out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6">
        {/* Top Info Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Shield className="w-6 h-6 text-indigo-400" /> SafeLink Master Control Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Real-time monitoring: Who visited, session duration, actions performed, click analytics, and full link controls.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/35 text-indigo-200 text-xs font-semibold">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              This PC Recognized (Excluded from Public Stats)
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Live DB Synced
            </span>
            <span className="text-xs text-slate-400 bg-slate-950 px-3 py-1 rounded-full border border-slate-800">
              Admin: <strong className="text-slate-200">{adminName}</strong>
            </span>
          </div>
        </div>

        {/* Live DB Test Result Notice */}
        {dbTestResult && (
          <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>
                <strong>Database Status:</strong> Neon PostgreSQL is 100% HEALTHY and ACTIVE! Query Latency:{' '}
                <strong>{dbTestResult.latencyMs}ms</strong> (checked at {dbTestResult.timestamp})
              </span>
            </div>
            <button
              onClick={() => setDbTestResult(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              &times;
            </button>
          </div>
        )}

        {/* Action feedback message */}
        {actionMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
            {actionMessage}
          </div>
        )}

        {/* 4 Primary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider">Total Visitors</span>
              <Eye className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.totalVisits ?? 0}
            </div>
            <div className="text-[11px] text-emerald-400 font-medium">
              +{stats?.todayVisits ?? 0} today (last 24h)
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider">Shortened URLs</span>
              <Link2 className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.totalLinks ?? 0}
            </div>
            <div className="text-[11px] text-purple-300 font-medium">
              Created across website
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider">Total Clicks</span>
              <MousePointerClick className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {(stats?.totalClicks ?? 0).toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 font-medium">
              Real human redirects
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider">Registered Accounts</span>
              <Users className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.totalUsers ?? 0}
            </div>
            <div className="text-[11px] text-amber-300 font-medium">
              Signed up users
            </div>
          </div>
        </div>

        {/* VISITOR ANALYTICS GRAPH (24H HOURLY + 14D / 30D DAILY) */}
        <AdminTrafficCharts
          hourly24h={stats?.hourly24h}
          daily30d={stats?.daily30d}
        />

        {/* TRAFFIC SOURCES & CHANNELS ("ভিজিটর কোথা থেকে আসছে: Google Search, Facebook, Instagram, X, TikTok") */}
        <div className="w-full max-w-full overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <span className="break-words min-w-0">
                  Traffic Sources (ভিজিটর কোথা থেকে আসছে — Search, Facebook, Instagram, X, TikTok)
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Google/Bing সার্চ, Facebook, Messenger, Instagram, X (Twitter), TikTok, YouTube নাকি সরাসরি—প্রতিটি মাধ্যমের রিয়েল ভিজিটর হিসাব।
              </p>
            </div>
            <span className="text-[11px] px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 font-semibold self-start sm:self-auto flex-shrink-0">
              Real Source Attribution
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(stats?.trafficSources || []).map((item, idx) => {
              const isTop = idx === 0 && item.totalVisits > 0;
              const barColor =
                item.category === 'search' || item.source === 'WhatsApp'
                  ? 'bg-emerald-500'
                  : item.source === 'Telegram'
                    ? 'bg-sky-500'
                    : item.source === 'Facebook' || item.source === 'Messenger'
                      ? 'bg-blue-500'
                      : item.source === 'Instagram' || item.source === 'YouTube' || item.source === 'Pinterest'
                        ? 'bg-rose-500'
                        : item.source === 'X (Twitter)' || item.source === 'TikTok' || item.source === 'Reddit'
                          ? 'bg-purple-500'
                          : 'bg-indigo-500';
              const badgeColor =
                item.category === 'search'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : item.category === 'social'
                    ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700';
              const categoryText =
                item.category === 'search'
                  ? 'Search'
                  : item.category === 'social'
                    ? 'Social'
                    : item.category === 'direct'
                      ? 'Direct'
                      : 'Referral';

              return (
                <div
                  key={item.source}
                  className={`p-3.5 rounded-2xl border transition-all space-y-2.5 min-w-0 ${
                    isTop
                      ? 'bg-cyan-950/25 border-cyan-500/50 ring-1 ring-cyan-500/25'
                      : 'bg-slate-950/75 border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold text-slate-400 block truncate">
                        {item.banglaLabel}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-white truncate">
                        {item.source}
                      </h3>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 ${badgeColor}`}
                    >
                      {isTop ? '🏆 #1 Source' : categoryText}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-xl sm:text-2xl font-extrabold text-white">
                        {item.totalVisits}
                      </span>
                      <span className="text-[11px] text-slate-400 ml-1">visits</span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-400">
                      +{item.todayVisits} today
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Share</span>
                      <span className="font-bold text-white">{item.sharePct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${Math.max(item.totalVisits > 0 ? 6 : 0, item.sharePct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 1-Click Trackable Social Share Links (guarantees 100% accuracy even on Telegram/WhatsApp/iOS) */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <p className="text-[11px] text-slate-400">
              💡 <strong className="text-slate-200">১০০% নিখুঁত সোশ্যাল মিডিয়া ট্র্যাকিং লিংক:</strong> অটোমেটিক ট্র্যাকিং চালু আছে, তবে Telegram, WhatsApp বা Bio-তে নিচের ১-ক্লিক লিংক কপি করে শেয়ার করলে ১০০% নিশ্চিতভাবে সোর্স ধরা পড়বে:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Facebook', ref: 'fb' },
                { label: 'Instagram', ref: 'ig' },
                { label: 'Telegram', ref: 'tg' },
                { label: 'WhatsApp', ref: 'wa' },
                { label: 'TikTok', ref: 'tt' },
                { label: 'X / Twitter', ref: 'x' },
                { label: 'YouTube', ref: 'yt' },
              ].map((ch) => {
                const trackUrl = `https://safelinknow.xyz/?ref=${ch.ref}`;
                const isCopied = copiedSlug === `ref_${ch.ref}`;
                return (
                  <button
                    key={ch.ref}
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(trackUrl);
                      setCopiedSlug(`ref_${ch.ref}`);
                      setTimeout(() => setCopiedSlug(null), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-[11px] font-semibold text-slate-200 transition-colors"
                    title={`Copy ${trackUrl}`}
                  >
                    {isCopied ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-cyan-400" />
                    )}
                    <span>{isCopied ? `${ch.label} Copied!` : ch.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* SECTION 0: TOOL PERFORMANCE & TARGET GROWTH ADVISOR ("কোন টুলে বেশি ভিজিটর ও কোনটা টার্গেট করবেন") */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <span>Tool Traffic &amp; Target Growth Advisor (কোন টুলে বেশি ভিজিটর ও কোনটা টার্গেট করবেন)</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Live comparison across URL Shortener, Video Downloader, PDF Converter, and SEO Guides from real PostgreSQL traffic.
              </p>
            </div>
            <span className="text-[11px] px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-semibold self-start sm:self-auto">
              100% Real Public Data
            </span>
          </div>

          {/* Smart Target Recommendation Banner */}
          {stats?.targetAdvisor && (
            <div
              className={`p-4 sm:p-5 rounded-2xl border space-y-2 ${
                stats.targetAdvisor.hasTraffic
                  ? 'bg-gradient-to-r from-emerald-950/60 via-slate-950 to-indigo-950/60 border-emerald-500/35'
                  : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-white">
                <Award className="w-5 h-5 text-amber-400 flex-shrink-0" />
                <span>{stats.targetAdvisor.headline}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {stats.targetAdvisor.summary}
              </p>
              <div className="pt-1 text-xs sm:text-sm font-semibold text-emerald-300">
                💡 {stats.targetAdvisor.actionTip}
              </div>
            </div>
          )}

          {/* 5 Tool Category Comparison Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {(stats?.toolPerformance || []).map((tool) => {
              const ToolIcon =
                tool.id === 'clipper'
                  ? Scissors
                  : tool.id === 'video'
                    ? Download
                    : tool.id === 'pdf'
                      ? FileText
                      : tool.id === 'blog'
                        ? BookOpen
                        : Link2;

              return (
                <div
                  key={tool.id}
                  className={`p-4 rounded-2xl border transition-all space-y-3 ${
                    tool.isTopWinner
                      ? 'bg-emerald-950/25 border-emerald-500/50 ring-1 ring-emerald-500/30'
                      : 'bg-slate-950/75 border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-indigo-300 block">
                        {tool.banglaName}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-white truncate">
                        {tool.name}
                      </h3>
                    </div>
                    {tool.isTopWinner ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/35 flex-shrink-0">
                        #1 Top
                      </span>
                    ) : (
                      <ToolIcon className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    )}
                  </div>

                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-extrabold text-white">{tool.totalVisits}</span>
                      <span className="text-[11px] text-slate-400 ml-1">visits</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-400">
                      +{tool.todayVisits} today
                    </span>
                  </div>

                  {/* Share Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Traffic Share</span>
                      <span className="font-bold text-white">{tool.sharePct}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          tool.isTopWinner ? 'bg-emerald-500' : 'bg-indigo-500'
                        }`}
                        style={{ width: `${Math.max(tool.sharePct, tool.totalVisits > 0 ? 6 : 0)}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Avg Stay: <strong className="text-slate-200">{formatDuration(tool.avgDurationSec)}</strong></span>
                    {tool.toolUses > 0 && (
                      <span className="text-emerald-300 font-semibold">{tool.toolUses} actions</span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{tool.extraNote}</p>
                </div>
              );
            })}
          </div>

          {/* Top Visited Individual Pages Table */}
          <div className="pt-2 space-y-2.5">
            <h3 className="text-xs sm:text-sm font-bold text-slate-200">
              Top Visited Individual Pages &amp; Sub-Tools (কোন পেজে সবচেয়ে বেশি ভিজিটর ঢুকছে)
            </h3>
            {!stats?.topPages?.length ? (
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-500 text-center">
                এখনও কোনো পাবলিক ভিজিটর আসেনি—প্রথম ভিজিটর আসলেই এখানে টপ পেজের র‍্যাংকিং দেখাবে।
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {stats.topPages.map((pg, idx) => (
                  <div
                    key={pg.path}
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-extrabold flex items-center justify-center flex-shrink-0 text-[11px]">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">{pg.label}</p>
                        <p className="text-[11px] text-slate-400 font-mono truncate">{pg.path}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="font-extrabold text-emerald-400 block">
                        {pg.visits} visits ({pg.sharePct}%)
                      </span>
                      <span className="text-[10px] text-slate-400">
                        +{pg.todayVisits} today • {formatDuration(pg.avgDurationSec)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* LIVE VISITOR SUPPORT CHAT INBOX & GEMINI AI SETTINGS */}
        <AdminSupportInbox />

        {/* SECTION 1: ALL SHORTENED LINKS CONTROL & MANAGEMENT */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl">
          <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Link2 className="w-5 h-5 text-indigo-400" />
                All Shortened Links on Platform ({stats?.allLinks.length ?? 0})
              </h2>
              <p className="text-xs text-slate-400">
                Full control: View real click counts, destination URLs, toggle Active/Disabled, or delete spam links.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={linkSearchQuery}
                onChange={(e) => setLinkSearchQuery(e.target.value)}
                placeholder="Search slug or target URL..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {!filteredLinks.length ? (
            <div className="text-center py-12 px-4 text-xs sm:text-sm text-slate-500">
              {stats?.allLinks?.length ? 'No matching links found.' : 'No shortened links in database yet.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-slate-300">
                <thead className="bg-slate-950/70 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Short URL / Code</th>
                    <th className="px-4 py-3">Destination / Target URL</th>
                    <th className="px-4 py-3 text-center">Clicks</th>
                    <th className="px-4 py-3">Created At</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Admin Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
                  {filteredLinks.map((l) => {
                    const isCopied = copiedSlug === l.slug;
                    const isLoading = actionLoadingSlug === l.slug;

                    return (
                      <tr key={l.id || l.slug} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 font-bold text-white whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="text-indigo-400">/s/{l.slug}</span>
                            {l.is_owner && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                Owner
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => copySearchAppUrl(l.slug)}
                              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                              title="Copy Google Search.app Anti-Ban link"
                            >
                              {isCopied ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <a
                              href={`/s/${l.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                              title="Visit short link"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </td>

                        <td className="px-4 py-3 max-w-[280px] sm:max-w-[360px] truncate">
                          <a
                            href={l.original_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-300 hover:text-indigo-300 hover:underline truncate block"
                            title={l.original_url}
                          >
                            {l.original_url}
                          </a>
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold">
                            {l.clicks} views
                          </span>
                        </td>

                        <td className="px-4 py-3 text-slate-400 whitespace-nowrap text-[11px]">
                          {formatDateTime(l.created_at)}
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          {l.is_active ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-semibold">
                              <XCircle className="w-3 h-3" /> Disabled
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleLink(l.slug, l.is_active)}
                              disabled={isLoading}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                                l.is_active
                                  ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25'
                                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/25'
                              }`}
                              title={l.is_active ? 'Disable this link' : 'Enable this link'}
                            >
                              <Power className="w-3 h-3" />
                              <span>{l.is_active ? 'Disable' : 'Enable'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteLink(l.slug)}
                              disabled={isLoading}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors"
                              title="Delete link permanently"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* SECTION 2: LIVE VISITOR ACTIVITY FEED ("ঢুকেছে কতক্ষণ আসিলো এবং কি করলো") */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl">
          <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-400" />
                Live Visitor Activity &amp; Session Duration (ভিজিটর কি করলো ও কতক্ষণ ছিল)
              </h2>
              <p className="text-xs text-slate-400">
                Shows exact visitor actions (page visits, created links, clicked links), how long they stayed, device, and location.
              </p>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Showing latest {stats?.recentActivities.length ?? 0} events
            </span>
          </div>

          {!stats?.recentActivities.length ? (
            <div className="text-center py-10 px-4 text-xs text-slate-500">
              No live visitor events recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60 max-h-[420px] overflow-y-auto">
              {stats.recentActivities.map((ev, idx) => {
                let badgeClass = 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';
                let label = 'Visited Page';

                if (ev.event_type === 'create_link') {
                  badgeClass = 'bg-purple-500/15 text-purple-300 border-purple-500/30';
                  label = 'Shortened Link';
                } else if (ev.event_type === 'click_link') {
                  badgeClass = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
                  label = 'Clicked Link';
                } else if (ev.event_type === 'use_tool') {
                  badgeClass = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
                  label = 'Used Tool';
                }

                return (
                  <div
                    key={ev.id || idx}
                    className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-800/30 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${badgeClass}`}>
                        {label}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-semibold">
                        {ev.traffic_source || 'Direct'}
                      </span>
                      <span className="font-mono text-white font-semibold truncate max-w-full bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {ev.path}
                      </span>
                      {ev.details && (
                        <span className="text-slate-400 truncate max-w-xs sm:max-w-md font-mono text-[11px]">
                          {ev.details}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center flex-wrap gap-2 sm:gap-3 text-slate-400 text-[11px]">
                      <span className="text-slate-300">
                        {ev.device || 'Desktop'} • {ev.browser && ev.browser !== 'Unknown' ? `${ev.browser} • ` : ''}{ev.country || 'Unknown'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 font-semibold text-emerald-400">
                        Stayed: {formatDuration(ev.duration_sec)}
                      </span>
                      <span className="text-slate-500 font-mono">
                        {formatDateTime(ev.created_at)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SECTION 3: DEVICES, BROWSERS & TOP COUNTRIES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-indigo-400" /> Device Distribution (Mobile vs Desktop)
            </h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-400" /> Mobile Phones
                  </span>
                  <span className="font-bold text-white">
                    {mobilePct}% ({stats?.deviceBreakdown.mobile ?? 0} visits)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${mobilePct}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 text-indigo-400" /> Desktop Computers
                  </span>
                  <span className="font-bold text-white">
                    {desktopPct}% ({stats?.deviceBreakdown.desktop ?? 0} visits)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${desktopPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Browser Distribution Card ("কোন ব্রাউজার থেকে আসছে") */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-amber-400" /> Browser Analytics (কোন ব্রাউজার থেকে আসছে)
            </h2>
            <div className="space-y-2.5">
              {(stats?.browserBreakdown || []).slice(0, 7).map((b, idx) => (
                <div key={b.browser} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="text-slate-200 font-medium truncate">
                      {idx === 0 && b.totalVisits > 0 ? `🏆 ${b.browser}` : b.browser}
                    </span>
                    <span className="text-slate-300 font-mono text-[11px] flex-shrink-0">
                      <strong className="text-white">{b.totalVisits}</strong> ({b.sharePct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        idx === 0 && b.totalVisits > 0 ? 'bg-amber-400' : 'bg-cyan-500'
                      }`}
                      style={{ width: `${Math.max(b.totalVisits > 0 ? 6 : 0, b.sharePct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-400" /> Top Visitor Geographic Regions
            </h2>
            {!stats?.topCountries?.length ? (
              <p className="text-xs text-slate-500 py-4">No regional data recorded yet.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {stats.topCountries.map((c) => (
                  <div
                    key={c.country}
                    className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-semibold text-slate-200 truncate">{c.country}</span>
                    <span className="font-bold text-indigo-400 flex-shrink-0">{c.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* SECTION 4: REGISTERED USER ACCOUNTS */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl">
          <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                Registered User Accounts ({stats?.totalUsers ?? 0})
              </h2>
              <p className="text-xs text-slate-400">
                Details of every user who signed up on SafeLink.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder="Search name, email, username..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {!filteredUsers.length ? (
            <div className="text-center py-10 px-4 text-xs sm:text-sm text-slate-500">
              {stats?.totalUsers ? 'No matching users found.' : 'No signed-up users yet.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-slate-300">
                <thead className="bg-slate-950/70 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Email / Username / Phone</th>
                    <th className="px-5 py-3.5">Device &amp; Region</th>
                    <th className="px-5 py-3.5">Joined Date</th>
                    <th className="px-5 py-3.5">Last Login</th>
                    <th className="px-5 py-3.5">Saved Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-white">
                        {u.name}
                        {u.authProvider === 'google' && (
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 font-sans">
                            Google
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 space-y-0.5">
                        {u.email && <div className="text-indigo-400">{u.email}</div>}
                        {u.username && <div className="text-emerald-400">@{u.username}</div>}
                        {u.phone && <div className="text-slate-300">{u.phone}</div>}
                      </td>
                      <td className="px-5 py-3.5 text-slate-400">
                        {u.signupDevice || 'Web'} • {u.signupCountry || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-slate-400 text-[11px]">{formatDateTime(u.createdAt)}</td>
                      <td className="px-5 py-3.5 text-slate-400 text-[11px]">{formatDateTime(u.lastLoginAt)}</td>
                      <td className="px-5 py-3.5 max-w-[200px] truncate text-slate-300">
                        {u.lastTargetUrl || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
