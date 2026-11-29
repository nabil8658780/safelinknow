'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export const OWNER_PC_STORAGE_KEY = 'safelink_owner_pc';

function isMarkedAsOwnerBrowser(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem(OWNER_PC_STORAGE_KEY) === '1') return true;
    if (document.cookie.includes('safelink_owner_pc=')) {
      window.localStorage.setItem(OWNER_PC_STORAGE_KEY, '1');
      return true;
    }
  } catch {
    // ignore storage restrictions
  }
  return false;
}

/**
 * Lightweight client beacon that records genuine public human page visits and session duration,
 * automatically ignoring /admin routes AND the site owner's recognized PC/browser.
 */
export default function VisitTracker() {
  const pathname = usePathname();
  const startTimeRef = useRef(Date.now());
  const eventIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    if (isMarkedAsOwnerBrowser()) return;

    startTimeRef.current = Date.now();
    eventIdRef.current = null;
    let cancelled = false;

    fetch('/api/analytics/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'start', path: pathname }),
      keepalive: true,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.eventId) {
          eventIdRef.current = Number(data.eventId);
        }
      })
      .catch(() => {});

    const reportDuration = () => {
      const id = eventIdRef.current;
      const elapsed = Math.round((Date.now() - startTimeRef.current) / 1000);
      if (id && elapsed >= 3 && !isMarkedAsOwnerBrowser()) {
        try {
          fetch('/api/analytics/visit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'duration', eventId: id, duration: elapsed }),
            keepalive: true,
          }).catch(() => {});
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('beforeunload', reportDuration);

    return () => {
      cancelled = true;
      window.removeEventListener('beforeunload', reportDuration);
      reportDuration();
    };
  }, [pathname]);

  return null;
}
