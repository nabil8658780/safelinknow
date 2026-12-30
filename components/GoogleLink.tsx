'use client';

import { useState } from 'react';
import { Check, Copy, Link2 } from 'lucide-react';
import {
  type HistoryLinkItem,
  PERMANENT_SLUG,
  setHistoryGoogleLink,
} from '@/lib/browserStorage';

interface GoogleLinkProps {
  item: HistoryLinkItem;
  onChange: (history: HistoryLinkItem[]) => void;
}

const buttonClass =
  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition-colors';

/** Stores a share.google link for a short link; the search.app share link then wraps it. */
export default function GoogleLink({ item, onChange }: GoogleLinkProps) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (item.slug === PERMANENT_SLUG) return null;

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/links/${encodeURIComponent(item.slug)}/google-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'সেভ হয়নি। আবার চেষ্টা করুন।');
      onChange(setHistoryGoogleLink(item.slug, json.google_url));
      setOpen(false);
      setUrl('');
      if (!json.verified) {
        setMessage('সেভ হয়েছে, কিন্তু লিংকটা যাচাই করা যায়নি। শেয়ার করার আগে একবার খুলে দেখুন।');
      }
    } catch (err: any) {
      setMessage(err.message || 'সেভ হয়নি। আবার চেষ্টা করুন।');
    } finally {
      setSaving(false);
    }
  };

  const note = message && (
    <p role="alert" className="w-full text-xs text-amber-400">
      {message}
    </p>
  );

  if (item.google_url) {
    const googleUrl = item.google_url;
    return (
      <>
        <button type="button" onClick={() => copy(googleUrl)} className={buttonClass}>
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          {copied ? 'কপি হয়েছে' : 'Google লিংক কপি'}
        </button>
        <button
          type="button"
          onClick={() => {
            setMessage(null);
            onChange(setHistoryGoogleLink(item.slug, undefined));
          }}
          className={buttonClass}
        >
          Google লিংক সরান
        </button>
        {note}
      </>
    );
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={buttonClass}>
        <Link2 className="w-3 h-3" /> Google লিংক যোগ করুন
      </button>
    );
  }

  const shareUrl = `${window.location.origin}/share/${item.slug}`;
  return (
    <form
      onSubmit={save}
      className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 space-y-2.5"
    >
      <p className="text-xs text-slate-300 leading-relaxed">
        ১. নিচের ঠিকানা কপি করে ফোনের Google অ্যাপে খুলুন।
      </p>
      <button type="button" onClick={() => copy(shareUrl)} className={`${buttonClass} max-w-full`}>
        {copied ? (
          <Check className="w-3 h-3 flex-shrink-0 text-emerald-400" />
        ) : (
          <Copy className="w-3 h-3 flex-shrink-0" />
        )}
        <span className="font-mono truncate">{shareUrl}</span>
      </button>
      <p className="text-xs text-slate-300 leading-relaxed">
        ২. অ্যাপের Share থেকে পাওয়া লিংক এখানে বসান।
      </p>
      <input
        type="text"
        inputMode="url"
        aria-label="Google লিংক"
        placeholder="https://share.google/..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        required
        className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-base sm:text-sm font-mono focus:outline-none focus:border-indigo-500"
      />
      {note}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-medium transition-colors"
        >
          {saving ? 'যাচাই হচ্ছে...' : 'Google লিংক সেভ করুন'}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setMessage(null);
          }}
          className={buttonClass}
        >
          বাতিল
        </button>
      </div>
    </form>
  );
}
