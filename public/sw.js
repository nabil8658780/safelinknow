// SafeLinkNow PWA Service Worker (enables native 1-click Chrome/Edge app installation)
const SW_VERSION = 'safelinknow-pwa-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Lightweight network pass-through fetch handler required by Chromium installability criteria.
// Never caches API routes, admin endpoints, or dynamic short-link redirects (/s/*, /go).
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/admin') ||
    url.pathname.startsWith('/s/') ||
    url.pathname === '/go'
  ) {
    return;
  }
  event.respondWith(fetch(event.request));
});
