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
  Calendar,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';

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

interface SiteVisitRow {
  id: string;
  path: string;
  device: 'Mobile' | 'Desktop';
  country: string;
  timestamp: string;
}

interface AdminStats {
  totalVisits: number;
  todayVisits: number;
  deviceBreakdown: { mobile: number; desktop: number };
  topCountries: Array<{ country: string; count: number }>;
  recentVisits: SiteVisitRow[];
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
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function AdminPage() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [adminName, setAdminName] = useState<string | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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
    } catch {
      // ignore transient error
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
        throw new Error(data?.error || 'Invalid credentials.');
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

  const filteredUsers = (stats?.users || []).filter((u) => {
    const q = searchQuery.trim().toLowerCase();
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
        <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
      </div>
    );
  }

  // Secret Admin Login Screen
  if (!adminName) {
    return (
      <div className="min-h-[100dvh] w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-3.5 sm:p-6">
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5">
          <div className="flex items-center justify-between">
            <BrandLogo size="sm" subtitle="Admin Portal" />
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300">
              <Lock className="w-3 h-3" /> Restricted
            </span>
          </div>

          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white">Secret Admin Login</h1>
            <p className="text-xs text-slate-400 mt-1">
              Sign in with your secret admin username and password to view live visitors and registered user details.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Admin Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter secret username"
                required
                autoComplete="username"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                  placeholder="Enter secret password"
                  required
                  autoComplete="current-password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3.5 pr-14 py-2.5 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium break-words">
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
                  <Loader2 className="w-4 h-4 animate-spin" /> Verifying...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" /> Access Admin Panel
                </>
              )}
            </button>
          </form>

          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors pt-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to SafeLink
          </Link>
        </div>
      </div>
    );
  }

  // Authenticated Admin Panel
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo size="sm" subtitle="Admin" />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => loadStats(true)}
              disabled={refreshing}
              className="p-2 sm:px-3 sm:py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              title="Refresh analytics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              href="/"
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-[11px] sm:text-xs font-medium"
            >
              Site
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

      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6">
        {/* Top Greeting */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              Admin Insights &amp; User Control
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Monitor website visitors, registered accounts, and permanent link traffic to guide your next decisions.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-medium">
            <Shield className="w-3.5 h-3.5" /> Signed in as {adminName}
          </span>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-3.5 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-1.5">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider">Site Visits</span>
              <Eye className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.totalVisits ?? 0}
            </div>
            <div className="text-[11px] text-emerald-400 mt-1">
              +{stats?.todayVisits ?? 0} in last 24h
            </div>
          </div>

          <div className="p-3.5 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-1.5">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider">Sign Ups</span>
              <Users className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.totalUsers ?? 0}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Registered users
            </div>
          </div>

          <div className="p-3.5 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-1.5">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider">Link Clicks</span>
              <MousePointerClick className="w-4 h-4 text-purple-400 flex-shrink-0" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.permanentLink.clicks ?? 0}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono truncate">
              /{stats?.permanentLink.slug ?? 'go'}
            </div>
          </div>

          <div className="p-3.5 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-1.5">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider">Active Target</span>
              <ExternalLink className="w-4 h-4 text-amber-400 flex-shrink-0" />
            </div>
            <div className="text-xs sm:text-sm font-mono font-semibold text-white truncate">
              {stats?.permanentLink.original_url || 'Not configured'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1.5 truncate">
              Updated {formatDateTime(stats?.permanentLink.updated_at)}
            </div>
          </div>
        </div>

        {/* Decision Insights Row: Devices + Countries */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-indigo-400" /> Device Breakdown (Recent Visits)
            </h2>
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-400" /> Mobile
                  </span>
                  <span className="font-bold text-white">
                    {mobilePct}% ({stats?.deviceBreakdown.mobile ?? 0})
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${mobilePct}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 text-indigo-400" /> Desktop
                  </span>
                  <span className="font-bold text-white">
                    {desktopPct}% ({stats?.deviceBreakdown.desktop ?? 0})
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${desktopPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-400" /> Top Visitor Regions
            </h2>
            {!stats?.topCountries?.length ? (
              <p className="text-xs text-slate-500 py-4">No region data recorded yet.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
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

        {/* Registered Users Details */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl">
          <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                Registered Users ({stats?.totalUsers ?? 0})
              </h2>
              <p className="text-xs text-slate-400">Details of every user who signed up on SafeLink.</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email, username, phone..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-base sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="text-center py-10 px-4 text-xs sm:text-sm text-slate-500">
              {stats?.totalUsers ? 'No matching users found.' : 'No signed-up users yet.'}
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="sm:hidden divide-y divide-slate-800/70">
                {filteredUsers.map((u) => (
                  <div key={u.id} className="p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white truncate">{u.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-[10px] text-indigo-300 flex-shrink-0">
                        {u.signupDevice || 'Web'} • {u.signupCountry || '—'}
                      </span>
                    </div>
                    {u.email && <div className="font-mono text-indigo-400 truncate">{u.email}</div>}
                    {(u.username || u.phone) && (
                      <div className="text-[11px] text-slate-300 flex flex-wrap gap-2">
                        {u.username && <span className="font-mono text-emerald-400">@{u.username}</span>}
                        {u.phone && <span className="font-mono text-slate-300">{u.phone}</span>}
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>Joined: {formatDateTime(u.createdAt)}</span>
                      <span>Last: {formatDateTime(u.lastLoginAt)}</span>
                    </div>
                    {u.lastTargetUrl && (
                      <div className="text-[11px] text-slate-400 truncate">
                        Saved link: <span className="text-slate-200 font-mono">{u.lastTargetUrl}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm text-slate-300">
                  <thead className="bg-slate-950/60 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-800">
                    <tr>
                      <th className="px-5 py-3.5">User</th>
                      <th className="px-5 py-3.5">Email / Username / Phone</th>
                      <th className="px-5 py-3.5">Device / Region</th>
                      <th className="px-5 py-3.5">Joined</th>
                      <th className="px-5 py-3.5">Last Login</th>
                      <th className="px-5 py-3.5">Saved Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-white">
                          {u.name}
                          {u.authProvider === 'google' && (
                            <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                              Google
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs space-y-0.5">
                          {u.email && <div className="text-indigo-400">{u.email}</div>}
                          {u.username && <div className="text-emerald-400">@{u.username}</div>}
                          {u.phone && <div className="text-slate-300">{u.phone}</div>}
                        </td>
                        <td className="px-5 py-3.5 text-slate-400">
                          {u.signupDevice || '—'} / {u.signupCountry || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-slate-400">{formatDateTime(u.createdAt)}</td>
                        <td className="px-5 py-3.5 text-slate-400">{formatDateTime(u.lastLoginAt)}</td>
                        <td className="px-5 py-3.5 max-w-[200px] truncate font-mono text-xs text-slate-400">
                          {u.lastTargetUrl || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Recent Website Visitors */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl">
          <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" /> Recent Website Visits
            </h2>
            <span className="text-xs text-slate-400">Latest {stats?.recentVisits.length ?? 0} human sessions</span>
          </div>

          {!stats?.recentVisits.length ? (
            <div className="text-center py-8 px-4 text-xs text-slate-500">
              No visits recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {stats.recentVisits.map((v) => (
                <div
                  key={v.id}
                  className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 font-mono text-indigo-400 truncate">
                      {v.path}
                    </span>
                    <span className="text-slate-400 truncate">
                      {v.device} • {v.country}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 flex-shrink-0">
                    {formatDateTime(v.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

