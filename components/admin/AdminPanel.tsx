'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, LogOut, Search } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import BlockedDomains from '@/components/admin/BlockedDomains';
import { formatLinkDateTime } from '@/lib/browserStorage';
import type { AdminStats } from '@/lib/adminDb';
import type { LinkRecord } from '@/lib/db';

interface LinksResponse {
  stats: AdminStats;
  links: LinkRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export type AdminRequest = <T>(url: string, method?: string, body?: unknown) => Promise<T>;

const smallButton =
  'rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 disabled:opacity-40';

export default function AdminPanel() {
  const router = useRouter();
  const [data, setData] = useState<LinksResponse | null>(null);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [confirmSlug, setConfirmSlug] = useState<string | null>(null);

  const request: AdminRequest = useCallback(
    async (url, method = 'GET', body) => {
      const res = await fetch(url, {
        method,
        cache: 'no-store',
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json().catch(() => null);
      if (res.status === 401) router.refresh();
      if (!res.ok) throw new Error(json?.error || 'কাজটি হয়নি। আবার চেষ্টা করুন।');
      return json;
    },
    [router]
  );

  const fetchLinks = useCallback(
    () =>
      request<LinksResponse>(`/api/admin/links?q=${encodeURIComponent(query)}&page=${page}`),
    [request, query, page]
  );

  useEffect(() => {
    let stale = false;
    fetchLinks()
      .then((next) => {
        if (stale) return;
        setData(next);
        setError('');
      })
      .catch((err: Error) => !stale && setError(err.message));
    return () => {
      stale = true;
    };
  }, [fetchLinks]);

  const changeLink = async (slug: string, method: 'PATCH' | 'DELETE', body?: unknown) => {
    setBusySlug(slug);
    setError('');
    try {
      await request(`/api/admin/links/${encodeURIComponent(slug)}`, method, body);
      setConfirmSlug(null);
      const next = await fetchLinks();
      if (next.links.length === 0 && page > 1) setPage(page - 1);
      else setData(next);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusySlug(null);
    }
  };

  const logout = async () => {
    await fetch('/api/admin/session', { method: 'DELETE' }).catch(() => {});
    router.refresh();
  };

  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const stats: [string, number | undefined][] = [
    ['মোট লিংক', data?.stats.totalLinks],
    ['চালু লিংক', data?.stats.activeLinks],
    ['মোট ক্লিক', data?.stats.totalClicks],
    ['আজকের নতুন লিংক', data?.stats.todayLinks],
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <BrandLogo size="sm" subtitle="Admin" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button type="button" onClick={logout} className={`${smallButton} flex items-center gap-1.5`}>
              <LogOut className="h-3.5 w-3.5" /> লগআউট
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <h1 className="text-xl font-bold text-white">অ্যাডমিন প্যানেল</h1>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400">
            {error}
          </p>
        )}

        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <dt className="text-xs text-slate-400">{label}</dt>
              <dd className="mt-1 text-2xl font-bold text-white">
                {value === undefined ? '-' : value.toLocaleString('en-US')}
              </dd>
            </div>
          ))}
        </dl>

        <section className="rounded-xl border border-slate-800 bg-slate-900">
          <div className="flex flex-col gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-semibold text-white">
              {query ? 'খোঁজার ফল' : 'সব লিংক'} {data && `(${data.total.toLocaleString('en-US')})`}
            </h2>
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                setPage(1);
                setQuery(search.trim());
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="কোড বা URL দিয়ে খুঁজুন"
                placeholder="কোড বা URL"
                className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-base text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:w-60 sm:text-sm"
              />
              <button type="submit" aria-label="খুঁজুন" className={smallButton}>
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>

          {!data && !error && <p className="p-6 text-sm text-slate-400">লোড হচ্ছে...</p>}
          {data?.links.length === 0 && (
            <p className="p-6 text-sm text-slate-400">
              {query ? 'এই নামে কোনো লিংক নেই।' : 'এখনো কোনো লিংক তৈরি হয়নি।'}
            </p>
          )}

          <ul className="divide-y divide-slate-800">
            {data?.links.map((link) => {
              const busy = busySlug === link.slug;
              return (
                <li key={link.slug} className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-white">/s/{link.slug}</span>
                      <span className={`text-xs font-medium ${link.is_active ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {link.is_active ? 'চালু' : 'বন্ধ'}
                      </span>
                    </div>
                    <a
                      href={link.original_url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="flex items-center gap-1.5 text-xs text-slate-300 hover:underline"
                    >
                      <span className="truncate">{link.original_url}</span>
                      <ExternalLink className="h-3 w-3 flex-shrink-0" />
                    </a>
                    <p className="text-xs text-slate-400">
                      {link.clicks.toLocaleString('en-US')} ক্লিক, {formatLinkDateTime(link.created_at)}
                    </p>
                  </div>

                  <div className="flex flex-shrink-0 gap-2">
                    {confirmSlug === link.slug ? (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => changeLink(link.slug, 'DELETE')}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500 disabled:opacity-40"
                        >
                          স্থায়ীভাবে মুছুন
                        </button>
                        <button type="button" onClick={() => setConfirmSlug(null)} className={smallButton}>
                          বাতিল
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => changeLink(link.slug, 'PATCH', { is_active: !link.is_active })}
                          className={smallButton}
                        >
                          {link.is_active ? 'বন্ধ করুন' : 'চালু করুন'}
                        </button>
                        <button type="button" onClick={() => setConfirmSlug(link.slug)} className={smallButton}>
                          মুছুন
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {pageCount > 1 && (
            <div className="flex items-center justify-between border-t border-slate-800 p-4 text-xs text-slate-400">
              <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className={smallButton}>
                আগের পাতা
              </button>
              <span>
                {page} / {pageCount}
              </span>
              <button type="button" disabled={page >= pageCount} onClick={() => setPage(page + 1)} className={smallButton}>
                পরের পাতা
              </button>
            </div>
          )}
        </section>

        <BlockedDomains request={request} />
      </main>
    </div>
  );
}
