'use client';

import { useCallback, useRef } from 'react';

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

export const TURNSTILE_SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/** Invisible Cloudflare Turnstile widget. Inactive when no site key is configured. */
export function useTurnstile(containerId: string) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const tokenRef = useRef<string | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  const handleScriptLoad = useCallback(() => {
    const container = document.getElementById(containerId);
    if (!siteKey || !window.turnstile || !container || widgetIdRef.current) return;
    try {
      widgetIdRef.current = window.turnstile.render(container, {
        sitekey: siteKey,
        size: 'invisible',
        callback: (token) => {
          tokenRef.current = token;
        },
        'error-callback': () => {
          tokenRef.current = null;
        },
      });
    } catch (err) {
      console.warn('Turnstile widget init error:', err);
    }
  }, [containerId, siteKey]);

  /** Turnstile tokens are single use, so request a new one after each submission. */
  const resetToken = useCallback(() => {
    if (!widgetIdRef.current || !window.turnstile) return;
    tokenRef.current = null;
    window.turnstile.reset(widgetIdRef.current);
  }, []);

  return { enabled: Boolean(siteKey), tokenRef, handleScriptLoad, resetToken };
}
