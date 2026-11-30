'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowDown, CheckCircle2, ChevronRight, Share, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

const INSTALLED_STORAGE_KEY = 'safelink_pwa_installed_v1';
const DISMISSED_AT_KEY = 'safelink_pwa_dismissed_at_v1';
const DISMISS_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours if closed

export default function PwaInstallPrompt() {
  const pathname = usePathname();
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [hasNativePrompt, setHasNativePrompt] = useState(false);
  const [visible, setVisible] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [installedJustNow, setInstalledJustNow] = useState(false);
  const [fallbackHint, setFallbackHint] = useState<'ios' | 'webview' | 'manual' | null>(null);

  const isExcludedRoute =
    !pathname ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/s/') ||
    pathname === '/go';

  const isStandaloneApp = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: window-controls-overlay)').matches ||
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone)
    );
  }, []);

  // 1. Register Service Worker + capture `beforeinstallprompt` immediately on load
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // ignore SW registration failure in restricted environments
      });
    }

    if (isStandaloneApp()) {
      try {
        window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
      } catch {}
      return;
    }

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e as BeforeInstallPromptEvent;
      setHasNativePrompt(true);
      try {
        // If browser fires beforeinstallprompt again, the app is currently NOT installed
        window.localStorage.removeItem(INSTALLED_STORAGE_KEY);
      } catch {}
    };

    const onAppInstalled = () => {
      deferredPromptRef.current = null;
      setHasNativePrompt(false);
      setInstalledJustNow(true);
      try {
        window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
      } catch {}
      setTimeout(() => {
        setVisible(false);
      }, 2200);
    };

    const onManualOpenRequest = async () => {
      setFallbackHint(null);
      if (deferredPromptRef.current) {
        // Trigger 1-click native install right away when clicked from Tools menu!
        try {
          await deferredPromptRef.current.prompt();
          const choice = await deferredPromptRef.current.userChoice;
          if (choice.outcome === 'accepted') {
            deferredPromptRef.current = null;
            setHasNativePrompt(false);
            window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
            return;
          }
        } catch {
          // fall through to show sheet
        }
      }
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    window.addEventListener('safelink-open-install', onManualOpenRequest);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
      window.removeEventListener('safelink-open-install', onManualOpenRequest);
    };
  }, [isStandaloneApp]);

  // 2. Show the bottom sheet AFTER the visitor has used the website for a short while (~14–18s)
  useEffect(() => {
    if (typeof window === 'undefined' || isExcludedRoute) return;
    if (isStandaloneApp()) return;

    try {
      if (window.localStorage.getItem(INSTALLED_STORAGE_KEY) === '1') return;
      const dismissedAt = Number(window.localStorage.getItem(DISMISSED_AT_KEY) || '0');
      if (dismissedAt && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS) return;
    } catch {}

    let shown = false;
    let interactionTimer: ReturnType<typeof setTimeout> | null = null;
    const mountTime = Date.now();

    const revealSheet = () => {
      if (shown || isStandaloneApp()) return;
      shown = true;
      setVisible(true);
    };

    // Fallback timer: after 18 seconds of browsing
    const baseTimer = setTimeout(revealSheet, 18000);

    // Interaction accelerator: once visitor scrolls/taps/uses a tool, wait until at least 12s on site
    const onUserEngage = () => {
      if (shown || interactionTimer) return;
      const elapsed = Date.now() - mountTime;
      const remaining = Math.max(4000, 12000 - elapsed);
      interactionTimer = setTimeout(revealSheet, remaining);
    };

    window.addEventListener('scroll', onUserEngage, { passive: true, once: true });
    window.addEventListener('pointerdown', onUserEngage, { passive: true, once: true });

    return () => {
      clearTimeout(baseTimer);
      if (interactionTimer) clearTimeout(interactionTimer);
      window.removeEventListener('scroll', onUserEngage);
      window.removeEventListener('pointerdown', onUserEngage);
    };
  }, [isExcludedRoute, isStandaloneApp]);

  const handleDismiss = () => {
    setVisible(false);
    setFallbackHint(null);
    try {
      window.localStorage.setItem(DISMISSED_AT_KEY, String(Date.now()));
    } catch {}
  };

  const handleOneClickInstall = async () => {
    if (installing) return;

    // Case 1: Native 1-Click Chromium / Android / Desktop PWA Install!
    if (deferredPromptRef.current) {
      setInstalling(true);
      try {
        await deferredPromptRef.current.prompt();
        const choice = await deferredPromptRef.current.userChoice;
        if (choice.outcome === 'accepted') {
          deferredPromptRef.current = null;
          setHasNativePrompt(false);
          setInstalledJustNow(true);
          try {
            window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
          } catch {}
          setTimeout(() => setVisible(false), 2200);
        } else {
          handleDismiss();
        }
      } catch {
        setFallbackHint('manual');
      } finally {
        setInstalling(false);
      }
      return;
    }

    // Case 2: Detect iOS Safari vs In-App WebView (Facebook/Messenger/Instagram/TikTok) vs other browsers
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    const isInAppWebView = /FBAN|FBAV|Messenger|Instagram|BytedanceWebview|TikTok|Line\//i.test(ua);
    const isIos = /iPhone|iPad|iPod/i.test(ua);

    if (isInAppWebView) {
      setFallbackHint('webview');
    } else if (isIos) {
      setFallbackHint('ios');
    } else {
      setFallbackHint('manual');
    }
  };

  if (!visible || isExcludedRoute) return null;

  return (
    <>
      {/* Subtle mobile backdrop */}
      <div
        onClick={handleDismiss}
        aria-hidden="true"
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] z-[58] sm:hidden animate-in fade-in duration-200"
      />

      {/* Bottom Sheet matching native Android "Install and create shortcut" drawer */}
      <div
        role="dialog"
        aria-label="Install SafeLinkNow App"
        className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:left-5 sm:bottom-5 sm:w-[380px] z-[60] bg-[#1c201e] sm:bg-slate-900/98 border-t sm:border border-slate-700/80 rounded-t-[28px] sm:rounded-3xl p-4 pb-6 sm:p-5 shadow-2xl text-white animate-in slide-in-from-bottom-5 duration-200"
      >
        {/* Top drag pill (mobile) + Close button */}
        <div className="relative flex items-center justify-center mb-3.5">
          <div className="w-10 h-1 rounded-full bg-slate-600/70 sm:hidden absolute -top-1.5" />
          <h3 className="text-base sm:text-[17px] font-semibold tracking-tight text-slate-100 text-center pt-1 sm:pt-0">
            Install SafeLinkNow App
          </h3>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close install prompt"
            className="absolute right-0 top-0.5 sm:top-0 p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {installedJustNow ? (
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
            <div className="text-left">
              <p className="text-sm font-bold text-white">SafeLinkNow ইনস্টল হয়েছে!</p>
              <p className="text-xs text-emerald-200/90">
                এখন আপনার ফোনের হোমস্ক্রিন থেকে সরাসরি অ্যাপটি ওপেন করতে পারবেন।
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Primary 1-Click Install Row (matches uploaded screenshot design) */}
            <button
              type="button"
              onClick={handleOneClickInstall}
              disabled={installing}
              className="w-full group flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#272b29] hover:bg-[#303532] sm:bg-slate-800/90 sm:hover:bg-slate-800 border border-white/10 hover:border-indigo-500/50 transition-all text-left active:scale-[0.99]"
            >
              {/* SafeLinkNow App Icon + White Circle Down-Arrow Badge */}
              <div className="relative w-12 h-12 flex-shrink-0">
                <img
                  src="/icon-192x192.png"
                  alt="SafeLinkNow App"
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-xl shadow-md object-cover"
                />
                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white text-slate-900 shadow-md flex items-center justify-center ring-2 ring-[#272b29]">
                  <ArrowDown className="w-3.5 h-3.5 stroke-[2.6]" />
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm sm:text-[15px] font-semibold text-white leading-snug truncate">
                  {installing
                    ? 'Installing SafeLinkNow…'
                    : hasNativePrompt
                      ? 'Install App (1-Click Download)'
                      : 'Download & Add to Home Screen'}
                </p>
                <p className="text-xs text-slate-300/85 leading-snug mt-0.5 truncate">
                  এক ক্লিকে ফোনে অ্যাপ হিসেবে ডাউনলোড করুন
                </p>
              </div>

              <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
            </button>

            {/* Context-Specific Helper ONLY if browser blocks programmatic prompt (iOS / FB WebView) */}
            {fallbackHint === 'webview' && (
              <div className="p-3 rounded-xl bg-indigo-500/15 border border-indigo-500/35 text-xs text-indigo-100 leading-relaxed text-left">
                <strong className="text-white block mb-0.5">
                  <Smartphone className="w-3.5 h-3.5 inline mr-1 text-indigo-300" />
                  Facebook/Messenger ব্রাউজারে আছেন:
                </strong>
                উপরের ডান কোণায় <strong>⋮</strong> মেনুতে ট্যাপ করে <strong>&ldquo;Open in Chrome&rdquo;</strong> দিন—তাহলেই ১ ক্লিকে অ্যাপটি ডাউনলোড হয়ে যাবে!
              </div>
            )}

            {fallbackHint === 'ios' && (
              <div className="p-3 rounded-xl bg-indigo-500/15 border border-indigo-500/35 text-xs text-indigo-100 leading-relaxed text-left">
                <strong className="text-white block mb-0.5">
                  <Share className="w-3.5 h-3.5 inline mr-1 text-indigo-300" />
                  iPhone / Safari-তে ইনস্টল করতে:
                </strong>
                নিচের <strong>Share</strong> বাটনে চাপুন এবং <strong>&ldquo;Add to Home Screen&rdquo;</strong> সিলেক্ট করুন!
              </div>
            )}

            {fallbackHint === 'manual' && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-100 leading-relaxed text-left">
                ব্রাউজারের ডান কোণায় <strong>⋮</strong> মেনুতে ট্যাপ করে <strong>&ldquo;Install app&rdquo;</strong> বা <strong>&ldquo;Add to Home screen&rdquo;</strong> চাপুন (যদি আগে থেকেই ইনস্টল করা থাকে তবে সরাসরি ফোনের হোমস্ক্রিন থেকে ওপেন করুন)।
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
