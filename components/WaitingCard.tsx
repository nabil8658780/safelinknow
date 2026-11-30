'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Script from 'next/script';
import { Sparkles, Check, Loader2, ShieldCheck, ArrowRight, ExternalLink } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

interface WaitingCardProps {
  slug: string;
  challengeToken: string;
  destinationHost?: string;
}

const COUNTDOWN_SECONDS = 5;

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: string | HTMLElement,
        params: {
          sitekey: string;
          callback?: (token: string) => void;
          'error-callback'?: () => void;
          size?: 'normal' | 'compact' | 'invisible';
        }
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

export default function WaitingCard({
  slug,
  challengeToken,
  destinationHost,
}: WaitingCardProps) {
  const [timeLeft, setTimeLeft] = useState(COUNTDOWN_SECONDS);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const clickRecordedRef = useRef(false);
  const redirectedRef = useRef(false);
  const turnstileTokenRef = useRef<string | null>(null);
  const turnstileWidgetId = useRef<string | null>(null);

  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  // Continue now is enabled after 1 second
  const canContinueNow = elapsedSeconds >= 1 && !isRedirecting;

  // Single-hop redirect via resolution API
  const resolveAndRedirect = useCallback(
    async (method: 'button' | 'timer' = 'timer'): Promise<void> => {
      if (redirectedRef.current) return;
      redirectedRef.current = true;
      setIsRedirecting(true);
      setResolveError(null);

      try {
        const res = await fetch(`/api/links/${encodeURIComponent(slug)}/resolve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: challengeToken,
            method,
            turnstileToken: turnstileTokenRef.current,
            interacted: true,
          }),
        });

        const data = await res.json().catch(() => null);

        if (res.status === 429 && data?.retryAfterMs) {
          redirectedRef.current = false;
          setTimeout(() => {
            void resolveAndRedirect(method);
          }, Number(data.retryAfterMs) || 300);
          return;
        }

        if (
          res.ok &&
          data?.url &&
          (data.url.startsWith('http://') || data.url.startsWith('https://'))
        ) {
          // Single-hop navigation (NO meta-refresh)
          window.location.replace(data.url);
          return;
        }

        redirectedRef.current = false;
        setIsRedirecting(false);
        setResolveError(data?.error || 'Verification session expired. Please reload the page.');
      } catch {
        redirectedRef.current = false;
        setIsRedirecting(false);
        setResolveError('Network error occurred. Please try again.');
      }
    },
    [slug, challengeToken]
  );

  // Initialize Cloudflare Turnstile in invisible mode if key provided
  const handleTurnstileLoaded = useCallback(() => {
    if (!turnstileSiteKey || typeof window === 'undefined' || !window.turnstile) return;
    try {
      const container = document.getElementById('turnstile-invisible-widget');
      if (container && !turnstileWidgetId.current) {
        turnstileWidgetId.current = window.turnstile.render(container, {
          sitekey: turnstileSiteKey,
          size: 'invisible',
          callback: (token: string) => {
            turnstileTokenRef.current = token;
          },
          'error-callback': () => {
            turnstileTokenRef.current = null;
          },
        });
      }
    } catch (err) {
      console.warn('Turnstile widget init error:', err);
    }
  }, [turnstileSiteKey]);

  useEffect(() => {
    // Record click once per pageview
    if (!clickRecordedRef.current) {
      clickRecordedRef.current = true;
      fetch(`/api/links/${encodeURIComponent(slug)}/click`, {
        method: 'POST',
        keepalive: true,
      }).catch((err) => console.error('Failed to log click', err));
    }

    // 5-second countdown timer, ticking elapsed seconds
    const interval = setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          void resolveAndRedirect('timer');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [slug, resolveAndRedirect]);

  return (
    <>
      {turnstileSiteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={handleTurnstileLoaded}
        />
      )}

      {/* Invisible Turnstile mount point */}
      <div id="turnstile-invisible-widget" style={{ display: 'none' }} />

      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center space-y-6 relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />

        <div className="flex justify-center">
          <BrandLogo size="md" />
        </div>

        {/* Security Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Verified Safe Gateway</span>
        </div>

        {/* Destination Host Indicator */}
        <div className="space-y-1.5">
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            {isRedirecting ? 'Connecting...' : 'Secure Link Verification'}
          </h1>
          {destinationHost && (
            <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
              <span>Redirecting to</span>
              <span className="font-mono font-semibold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                {destinationHost}
              </span>
            </p>
          )}
        </div>

        {/* Countdown Visual or Loading */}
        <div className="py-2">
          {isRedirecting ? (
            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
              <span>Opening destination page...</span>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-center">
                <div className="relative w-20 h-20 rounded-full bg-slate-950 border-2 border-indigo-500/30 flex items-center justify-center shadow-lg shadow-indigo-500/10">
                  <span className="text-3xl font-extrabold text-white font-mono">
                    {timeLeft}s
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400">
                Automatic redirect in <strong className="text-white">{timeLeft} seconds</strong>
              </p>
            </div>
          )}
        </div>

        {/* Continue Now Button (enabled after 1s) */}
        {!isRedirecting && (
          <button
            type="button"
            disabled={!canContinueNow}
            onClick={() => void resolveAndRedirect('button')}
            className={`w-full py-3 px-5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
              canContinueNow
                ? 'bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white shadow-indigo-600/25 cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
            }`}
          >
            {canContinueNow ? (
              <>
                <span>Continue now</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <span>Preparing link (1s)...</span>
            )}
          </button>
        )}

        {/* Error notice */}
        {resolveError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
            {resolveError}
          </div>
        )}

        {/* Footer info */}
        <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-500">
          Protected by SafeLinkNow Anti-Bypass Gateway • SSL Encrypted
        </div>
      </div>
    </>
  );
}
