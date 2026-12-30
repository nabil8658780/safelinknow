'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import {
  type HistoryLinkItem,
  loadLinkHistory,
  updateHistoryLinkDestination,
} from '@/lib/browserStorage';

interface EditDestinationProps {
  item: HistoryLinkItem;
  onChange: (history: HistoryLinkItem[]) => void;
}

/** Lets the browser that created a link change where it leads. Hidden without an edit key. */
export default function EditDestination({ item, onChange }: EditDestinationProps) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!item.edit_key) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/links/${encodeURIComponent(item.slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), edit_key: item.edit_key }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'গন্তব্য বদলানো যায়নি।');
      updateHistoryLinkDestination(item.slug, json.original_url, json.updated_at);
      onChange(loadLinkHistory());
      setOpen(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message || 'গন্তব্য বদলানো যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setUrl(item.original_url);
          setError(null);
          setOpen(true);
        }}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition-colors"
      >
        <Pencil className="w-3 h-3" />
        <span aria-live="polite">{saved ? 'গন্তব্য বদলানো হয়েছে' : 'গন্তব্য বদলান'}</span>
      </button>
    );
  }

  return (
    <form onSubmit={save} className="w-full space-y-2">
      <input
        type="text"
        inputMode="url"
        aria-label="নতুন গন্তব্য URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        required
        autoFocus
        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-base sm:text-sm font-mono focus:outline-none focus:border-indigo-500"
      />
      {error && (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-medium transition-colors"
        >
          {saving ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
        >
          বাতিল
        </button>
      </div>
    </form>
  );
}
