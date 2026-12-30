'use client';

import { useEffect, useState } from 'react';
import type { AdminRequest } from '@/components/admin/AdminPanel';
import type { BlockedDomain } from '@/lib/db';

const URL_PATH = '/api/admin/domains';
type DomainsResponse = { domains: BlockedDomain[] };

export default function BlockedDomains({ request }: { request: AdminRequest }) {
  const [domains, setDomains] = useState<BlockedDomain[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    request<DomainsResponse>(URL_PATH)
      .then((res) => setDomains(res.domains))
      .catch((err: Error) => setError(err.message));
  }, [request]);

  const change = async (method: 'POST' | 'DELETE', domain: string) => {
    setBusy(true);
    setError('');
    try {
      setDomains((await request<DomainsResponse>(URL_PATH, method, { domain })).domains);
      if (method === 'POST') setInput('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div>
        <h2 className="font-semibold text-white">ব্লক করা ডোমেইন</h2>
        <p className="mt-1 text-sm text-slate-400">
          ব্লক করলে ওই ডোমেইন ও তার সাবডোমেইনের নতুন লিংক তৈরি হবে না, পুরোনো লিংকও খুলবে না।
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void change('POST', input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          required
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="যে ডোমেইন ব্লক করবেন"
          placeholder="example.com"
          className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-base text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:max-w-xs sm:text-sm"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-40"
        >
          ব্লক করুন
        </button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-rose-400">
          {error}
        </p>
      )}

      <ul className="divide-y divide-slate-800">
        {domains.map(({ domain }) => (
          <li key={domain} className="flex items-center justify-between gap-3 py-2.5">
            <span className="truncate font-mono text-sm text-slate-200">{domain}</span>
            <button
              type="button"
              disabled={busy}
              onClick={() => change('DELETE', domain)}
              className="flex-shrink-0 text-xs font-medium text-indigo-400 hover:underline disabled:opacity-40"
            >
              আনব্লক
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
