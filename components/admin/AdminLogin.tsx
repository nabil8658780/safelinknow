'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import BrandLogo from '@/components/BrandLogo';

const inputClass =
  'mt-1.5 w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-base sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500';

export default function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      setError((await res.json().catch(() => null))?.error || 'লগইন হয়নি।');
    } catch {
      setError('ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।');
    }
    setLoading(false);
  };

  return (
    <main className="min-h-[100dvh] flex items-center justify-center bg-slate-950 p-4 text-slate-100">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"
      >
        <BrandLogo size="sm" />
        <h1 className="text-lg font-bold text-white">অ্যাডমিন লগইন</h1>
        <label className="block text-sm text-slate-300">
          ইউজারনেম
          <input name="username" type="text" autoComplete="username" required className={inputClass} />
        </label>
        <label className="block text-sm text-slate-300">
          পাসওয়ার্ড
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={inputClass}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-rose-400">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? 'লগইন হচ্ছে...' : 'লগইন'}
        </button>
      </form>
    </main>
  );
}
