'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Lightweight client beacon that records human page visits and session duration,
 * excluding /admin routes so admin activity does not inflate visitor analytics.
 */
export default function VisitTracker() {
  const pathname = usePathname();
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;

    startTimeRef.current = Date.now();

    try {
      fetch('/api/analytics/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pathname, duration: 0 }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // ignore storage/network errors
    }

    const reportDuration = () => {
      const elapsed = Math.round((Date.now() - startTimeRef.current) / 1000);
      if (elapsed >= 3) {
        try {
          fetch('/api/analytics/visit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: pathname, duration: elapsed }),
            keepalive: true,
          }).catch(() => {});
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('beforeunload', reportDuration);

    return () => {
      window.removeEventListener('beforeunload', reportDuration);
      reportDuration();
    };
  }, [pathname]);

  return null;
}

