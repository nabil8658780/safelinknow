'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export const OWNER_PC_STORAGE_KEY = 'safelink_owner_pc';
const SESSION_REF_KEY = 'safelink_entry_ref_v1';
const SESSION_QUERY_KEY = 'safelink_entry_query_v1';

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

function getOrSaveSessionEntryAttribution(): { referrer: string; queryString: string } {
  if (typeof window === 'undefined') return { referrer: '', queryString: '' };
  const docRef = document.referrer || '';
  const currentSearch = window.location.search || '';

  try {
    let savedRef = window.sessionStorage.getItem(SESSION_REF_KEY) || '';
    let savedQuery = window.sessionStorage.getItem(SESSION_QUERY_KEY) || '';

    // Check if document.referrer is an external domain (not safelinknow.xyz itself)
    let isExternalRef = false;
    if (docRef) {
      try {
        const host = new URL(docRef).hostname.toLowerCase();
        isExternalRef =
          !host.includes('safelinknow.xyz') &&
          !host.endsWith('.vercel.app') &&
          host !== 'localhost';
      } catch {
        isExternalRef = true;
      }
    }

    if (isExternalRef && !savedRef) {
      savedRef = docRef;
      window.sessionStorage.setItem(SESSION_REF_KEY, savedRef);
    }
    if (currentSearch && !savedQuery) {
      savedQuery = currentSearch;
      window.sessionStorage.setItem(SESSION_QUERY_KEY, savedQuery);
    }

    return {
      referrer: isExternalRef ? docRef : savedRef,
      queryString: currentSearch || savedQuery,
    };
  } catch {
    return { referrer: docRef, queryString: currentSearch };
  }
}

/**
 * Lightweight client beacon that records genuine public human page visits, traffic source,
 * and session duration—automatically ignoring /admin routes AND the site owner's PC/browser.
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

    const { referrer, queryString } = getOrSaveSessionEntryAttribution();

    fetch('/api/analytics/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'start',
        path: pathname,
        referrer,
        queryString,
      }),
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
