'use client';

import { useState } from 'react';
import { Check, Clock, Copy, ExternalLink, Eye, ListOrdered, ShieldCheck } from 'lucide-react';
import EditDestination from '@/components/EditDestination';
import GateSwitch from '@/components/GateSwitch';
import GoogleLink from '@/components/GoogleLink';
import {
  HistoryLinkItem,
  PERMANENT_SLUG,
  formatLinkDateTime,
  getShareUrl,
  setAllHistoryLinksGate,
  updateHistoryLinkGate,
} from '@/lib/browserStorage';

interface LinkHistoryListProps {
  history: HistoryLinkItem[];
  origin: string;
  onChange: (history: HistoryLinkItem[]) => void;
}

export default function LinkHistoryList({ history, origin, onChange }: LinkHistoryListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const allEnabled = history.every((h) => h.gate);

  return (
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
              const next = setAllHistoryLinksGate(!allEnabled);
              onChange(next);
            }}
            className="text-[10px] sm:text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium transition-colors"
            title="সব লিংকের ৫ সেকেন্ডের অপেক্ষা একসাথে চালু বা বন্ধ করুন"
          >
            {allEnabled ? 'সবগুলোর অপেক্ষা বন্ধ করুন' : 'সবগুলোর অপেক্ষা চালু করুন'}
          </button>
          <span className="px-2.5 sm:px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-extrabold text-xs">
            Total: {history.length}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {history.map((item, index) => {
          const itemNum = history.length - index;
          const itemGate = Boolean(item.gate);
          const itemPath =
            item.slug === PERMANENT_SLUG ? `/${PERMANENT_SLUG}` : `/s/${item.slug}`;
          const itemSearchUrl = getShareUrl(item, origin);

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

              <div className="flex flex-wrap items-center gap-2">
                <EditDestination item={item} onChange={onChange} />
                <GoogleLink item={item} onChange={onChange} />
              </div>

              {/* 5-second countdown switch */}
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800/90 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheck
                    className={`w-3.5 h-3.5 flex-shrink-0 ${
                      itemGate ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  />
                  <span className="text-[11px] text-slate-300 truncate">
                    ৫ সেকেন্ডের অপেক্ষা:{' '}
                    {itemGate ? (
                      <span className="text-emerald-400 font-semibold">চালু</span>
                    ) : (
                      <span className="text-slate-300 font-semibold">বন্ধ (সরাসরি খুলবে)</span>
                    )}
                  </span>
                </div>

                <GateSwitch
                  enabled={itemGate}
                  onToggle={() => onChange(updateHistoryLinkGate(item.id, !itemGate))}
                />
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
  );
}
