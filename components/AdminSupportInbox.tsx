'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';

interface SupportMessageItem {
  id: number;
  session_id: string;
  sender: 'user' | 'ai' | 'admin';
  message: string;
  page_path: string;
  device: string;
  country: string;
  created_at: string;
}

interface SupportThreadItem {
  session_id: string;
  device: string;
  country: string;
  last_page: string;
  message_count: number;
  user_message_count: number;
  last_user_message: string;
  updated_at: string;
  messages: SupportMessageItem[];
}

function formatShortTime(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
}

export default function AdminSupportInbox() {
  const [threads, setThreads] = useState<SupportThreadItem[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [geminiKeyMasked, setGeminiKeyMasked] = useState<string | null>(null);
  const [showKeySetup, setShowKeySetup] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadInbox = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/support', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const list: SupportThreadItem[] = Array.isArray(data?.threads) ? data.threads : [];
      setThreads(list);
      setGeminiConfigured(Boolean(data?.geminiConfigured));
      setGeminiKeyMasked(data?.geminiKeyMasked || null);
      if (list.length > 0 && !selectedSessionId) {
        setSelectedSessionId(list[0].session_id);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [selectedSessionId]);

  useEffect(() => {
    loadInbox();
    const timer = setInterval(loadInbox, 15000);
    return () => clearInterval(timer);
  }, [loadInbox]);

  const handleSaveGeminiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKeyInput.trim()) return;
    setSavingKey(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save_gemini_key', apiKey: apiKeyInput.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setGeminiConfigured(true);
        setGeminiKeyMasked(data.geminiKeyMasked || 'Saved');
        setApiKeyInput('');
        setShowKeySetup(false);
        setFeedback('Gemini API Key সফলভাবে সেভ ও চালু হয়েছে!');
      } else {
        setFeedback(data.error || 'API Key সেভ করা যায়নি।');
      }
    } catch {
      setFeedback('নেটওয়ার্ক ত্রুটি হয়েছে।');
    } finally {
      setSavingKey(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSessionId || !replyText.trim() || sendingReply) return;
    setSendingReply(true);
    try {
      const res = await fetch('/api/admin/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reply',
          sessionId: selectedSessionId,
          message: replyText.trim(),
        }),
      });
      if (res.ok) {
        setReplyText('');
        await loadInbox();
      }
    } catch {
      // ignore
    } finally {
      setSendingReply(false);
    }
  };

  const handleDeleteThread = async (sid: string) => {
    if (!confirm('এই সাপোর্ট কনভার্সেশনটি ডিলিট করতে চান?')) return;
    try {
      const res = await fetch(`/api/admin/support?sessionId=${encodeURIComponent(sid)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        if (selectedSessionId === sid) setSelectedSessionId(null);
        await loadInbox();
      }
    } catch {
      // ignore
    }
  };

  const activeThread = threads.find((t) => t.session_id === selectedSessionId) || threads[0] || null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4 shadow-xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-rose-400" />
            <span>Live Visitor Support Chat Inbox ({threads.length})</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            ভিজিটররা সাপোর্ট বক্সে যা মেসেজ করবে তা সরাসরি এখানে দেখাবে এবং চাইলে আপনি নিজেও লাইভ রিপ্লাই দিতে পারবেন।
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowKeySetup((p) => !p)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
              geminiConfigured
                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25'
                : 'bg-indigo-500/15 border-indigo-500/35 text-indigo-300 hover:bg-indigo-500/25'
            }`}
          >
            {geminiConfigured ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Gemini API Active ({geminiKeyMasked})</span>
              </>
            ) : (
              <>
                <KeyRound className="w-3.5 h-3.5" />
                <span>Connect Gemini API Key</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={loadInbox}
            className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300"
            title="Refresh Support Messages"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Optional 1-Click Gemini API Key Setup Drawer */}
      {showKeySetup && (
        <form
          onSubmit={handleSaveGeminiKey}
          className="p-4 rounded-2xl bg-slate-950 border border-indigo-500/35 space-y-2.5"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
            <Sparkles className="w-4 h-4" />
            <span>Google AI Studio (Gemini API Key) সেটআপ</span>
          </div>
          <p className="text-[11px] text-slate-400">
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 underline"
            >
              aistudio.google.com/apikey
            </a>{' '}
            থেকে ফ্রি Gemini API Key নিয়ে এখানে বসালে ফুল Gemini 4 AI সরাসরি সব প্রশ্নের উত্তর দেবে (কী না দিলেও আমাদের বিল্ট-ইন বাংলা/ইংরেজি স্মার্ট অ্যাসিস্ট্যান্ট চালু আছে)।
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="Paste AQ... or AIzaSy... Custom AI Key"
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={savingKey || !apiKeyInput.trim()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold"
            >
              {savingKey ? 'Saving…' : 'Save Gemini Key'}
            </button>
          </div>
        </form>
      )}

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
          {feedback}
        </div>
      )}

      {/* Real User Conversations View */}
      {threads.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800 text-center space-y-1.5">
          <p className="text-xs sm:text-sm font-semibold text-slate-300">
            এখনও কোনো ভিজিটর সাপোর্ট বক্সে মেসেজ দেয়নি (0 Real Chats)
          </p>
          <p className="text-xs text-slate-500">
            কোনো ফেক বা ডেমো মেসেজ রাখা হয়নি—ভিজিটর মেসেজ দেওয়া মাত্রই এখানে রিয়েল-টাইমে চলে আসবে।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left: Thread List */}
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {threads.map((t) => {
              const isSelected = activeThread?.session_id === t.session_id;
              return (
                <div
                  key={t.session_id}
                  onClick={() => setSelectedSessionId(t.session_id)}
                  className={`cursor-pointer p-3 rounded-xl border transition-all space-y-1 ${
                    isSelected
                      ? 'bg-indigo-950/50 border-indigo-500/50'
                      : 'bg-slate-950/75 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-white truncate">
                      {t.device} • {t.country}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteThread(t.session_id);
                      }}
                      className="text-slate-500 hover:text-rose-400 p-0.5"
                      title="Delete conversation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-2">{t.last_user_message}</p>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
                    <span className="font-mono truncate">{t.last_page}</span>
                    <span>{formatShortTime(t.updated_at)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Selected Conversation Transcript + Admin Live Reply */}
          {activeThread && (
            <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col h-[380px] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs bg-slate-900/60">
                <div>
                  <span className="font-bold text-white">
                    Visitor ({activeThread.device} • {activeThread.country})
                  </span>
                  <span className="text-slate-400 ml-2 font-mono text-[11px]">
                    Page: {activeThread.last_page}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {activeThread.user_message_count} user msg(s)
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-xs">
                {activeThread.messages.map((m) => {
                  const isVisitor = m.sender === 'user';
                  const isAdmin = m.sender === 'admin';
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isVisitor ? 'items-start' : 'items-end'}`}
                    >
                      <span className="text-[10px] text-slate-500 mb-0.5 px-1">
                        {isVisitor
                          ? `👤 Visitor • ${formatShortTime(m.created_at)}`
                          : isAdmin
                            ? `🛡️ You (Admin) • ${formatShortTime(m.created_at)}`
                            : `✨ Gemini AI Support • ${formatShortTime(m.created_at)}`}
                      </span>
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2 whitespace-pre-line leading-relaxed ${
                          isVisitor
                            ? 'bg-slate-800 text-white border border-slate-700'
                            : isAdmin
                              ? 'bg-emerald-600/25 border border-emerald-500/40 text-emerald-100'
                              : 'bg-indigo-600/20 border border-indigo-500/35 text-indigo-100'
                        }`}
                      >
                        {m.message}
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSendAdminReply}
                className="p-2.5 border-t border-slate-800 bg-slate-900/60 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="অ্যাডমিন হিসেবে সরাসরি এই ভিজিটরকে রিপ্লাই দিন..."
                  className="flex-1 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={sendingReply || !replyText.trim()}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  {sendingReply ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>Reply</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
