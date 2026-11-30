'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Loader2, MessageSquare, Send, ShieldCheck, Sparkles, X } from 'lucide-react';

interface ChatMsg {
  id: number | string;
  sender: 'user' | 'ai' | 'admin';
  message: string;
  created_at: string;
}

const SESSION_STORAGE_KEY = 'safelink_support_session_id';

function getOrCreateSupportSessionId(): string {
  if (typeof window === 'undefined') return '';
  try {
    let existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!existing || existing.length < 10) {
      existing = `sl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(SESSION_STORAGE_KEY, existing);
    }
    return existing;
  } catch {
    return `sl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

const QUICK_CHIPS = [
  'লিংক শর্ট ও 5s গেট কীভাবে কাজ করে?',
  'PDF সাইজ কমাবো কীভাবে?',
  'TikTok ভিডিও ডাউনলোড করব কীভাবে?',
];

export default function SupportChatWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [hasUnreadAdmin, setHasUnreadAdmin] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isHiddenRoute =
    !pathname ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/s/') ||
    pathname === '/go';

  useEffect(() => {
    if (isHiddenRoute) return;
    const sid = getOrCreateSupportSessionId();
    setSessionId(sid);
  }, [isHiddenRoute]);

  // Load existing thread when opened + poll gently for live human Admin replies
  useEffect(() => {
    if (!isOpen || !sessionId || isHiddenRoute) return;
    setHasUnreadAdmin(false);

    let active = true;
    const fetchThread = async () => {
      try {
        const res = await fetch(
          `/api/support/chat?sessionId=${encodeURIComponent(sessionId)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data?.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // ignore network hiccups
      }
    };

    fetchThread();
    const timer = setInterval(fetchThread, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isOpen, sessionId, isHiddenRoute]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, sending]);

  if (isHiddenRoute) return null;

  const sendMessage = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || sending) return;

    const sid = sessionId || getOrCreateSupportSessionId();
    if (!sessionId) setSessionId(sid);

    if (!rawText) setInput('');
    setSending(true);

    // Optimistically show visitor message
    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: tempId,
        sender: 'user',
        message: text,
        created_at: new Date().toISOString(),
      },
    ]);

    try {
      const res = await fetch('/api/support/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sid,
          message: text,
          pagePath: pathname || '/',
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && Array.isArray(data?.messages)) {
        setMessages(data.messages);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'ai',
            message:
              data?.error ||
              'দুঃখিত, এই মুহূর্তে সংযোগে একটু সমস্যা হচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
            created_at: new Date().toISOString(),
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          message: 'নেটওয়ার্ক ত্রুটি হয়েছে, দয়া করে আবার মেসেজ দিন।',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-3.5 right-3.5 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end pointer-events-none">
      {/* Compact Mobile-Safe Chat Window (never covers full mobile screen: max 56dvh & 336px width) */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="SafeLinkNow Live Support"
          className="pointer-events-auto mb-2.5 w-[min(336px,calc(100vw-24px))] h-[min(410px,56dvh)] bg-slate-900/95 backdrop-blur-xl border border-slate-700/90 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          {/* Compact Header */}
          <div className="px-3.5 py-2.5 bg-gradient-to-r from-indigo-600 via-indigo-600 to-rose-600 text-white flex items-center justify-between gap-2 flex-shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative w-7 h-7 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-indigo-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold leading-tight truncate">
                  SafeLinkNow Support
                </p>
                <p className="text-[10px] text-indigo-100 leading-tight truncate">
                  AI + Human Team • বাংলা / English
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close support chat"
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Body */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5 text-xs bg-slate-950/85"
          >
            {/* Static UI Greeting (not stored in DB until user actually messages!) */}
            <div className="flex items-start gap-2">
              <div className="max-w-[86%] rounded-2xl rounded-tl-sm px-3 py-2 bg-slate-800/90 border border-slate-700/80 text-slate-100 leading-relaxed">
                হ্যালো! 👋 SafeLinkNow-এ কোনো কিছু বুঝতে সমস্যা হলে বাংলা বা ইংরেজিতে মেসেজ দিন—সাথে সাথে সমাধান পাবেন।
              </div>
            </div>

            {messages.length === 0 && !sending && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMessage(chip)}
                    className="text-left text-[11px] px-2.5 py-1 rounded-full bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/35 text-indigo-200 transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m) => {
              const isUser = m.sender === 'user';
              const isAdmin = m.sender === 'admin';
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  {isAdmin && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 mb-0.5 px-1">
                      <ShieldCheck className="w-3 h-3" /> Support Team (Admin)
                    </span>
                  )}
                  <div
                    className={`max-w-[86%] rounded-2xl px-3 py-2 whitespace-pre-line break-words leading-relaxed ${
                      isUser
                        ? 'rounded-tr-sm bg-indigo-600 text-white'
                        : isAdmin
                          ? 'rounded-tl-sm bg-emerald-950/90 border border-emerald-500/40 text-emerald-100'
                          : 'rounded-tl-sm bg-slate-800/95 border border-slate-700/80 text-slate-100'
                    }`}
                  >
                    {m.message}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 px-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                <span>লিখছে...</span>
              </div>
            )}
          </div>

          {/* Input Bar (16px font size on mobile prevents iOS auto-zoom) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2 bg-slate-900 border-t border-slate-800 flex items-center gap-1.5 flex-shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="আপনার প্রশ্ন লিখুন..."
              maxLength={1000}
              style={{ fontSize: '16px' }}
              className="flex-1 min-w-0 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-1.5 text-white placeholder-slate-500 outline-none sm:text-xs"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 text-white flex items-center justify-center flex-shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Corner Floating Launcher Button (matches screenshot: small round icon in corner with live badge dot) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close Live Support' : 'Open Live Support Chat'}
        title="Live Support Chat"
        className="pointer-events-auto relative w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-rose-600 via-orange-600 to-indigo-600 hover:scale-105 active:scale-95 text-white shadow-xl shadow-rose-600/30 border border-white/20 flex items-center justify-center transition-transform"
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <MessageSquare className="w-5 h-5 fill-white/90" />
        )}
        {!isOpen && (
          <span
            className={`absolute top-0.5 right-0.5 w-3 h-3 rounded-full ring-2 ring-slate-950 ${
              hasUnreadAdmin ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'
            }`}
          />
        )}
      </button>
    </div>
  );
}
