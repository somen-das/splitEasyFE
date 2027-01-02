const CACHE_VERSION = 'v6';
const SHELL_CACHE = `spliteasy-shell-${CACHE_VERSION}`;
const PAGES_CACHE = `spliteasy-pages-${CACHE_VERSION}`;
const STATIC_CACHE = `spliteasy-static-${CACHE_VERSION}`;
const VALID_CACHES = [SHELL_CACHE, PAGES_CACHE, STATIC_CACHE];

const IS_DEV = new URL(self.location.href).searchParams.get('mode') === 'dev';
const OFFLINE_URL = '/offline.html';

const SHELL_ASSETS = [
  OFFLINE_URL,
  '/manifest.json',
  '/icons/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-maskable-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
];

const PRECACHE_PAGES = [
  '/',
  '/dashboard',
  '/daily',
  '/calculators',
  '/calculators/trip-budget-splitter',
  '/calculators/roommate-rent-splitter',
  '/calculators/restaurant-bill-splitter',
  '/calculators/salary-budget-planner',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const shell = await caches.open(SHELL_CACHE);
      await Promise.allSettled(SHELL_ASSETS.map((url) => shell.add(url)));

      if (!IS_DEV) {
        const pages = await caches.open(PAGES_CACHE);
        await Promise.allSettled(PRECACHE_PAGES.map((url) => pages.add(url)));
      }
    })()
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => !VALID_CACHES.includes(key)).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') return;

  const url = new URL(request.url);
  // Never intercept cross-origin, API, or Socket.io requests.
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/socket.io')
  ) {
    return;
  }

  // HTML navigations: network-first, cache every visited page, fall back cleanly offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(PAGES_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        } catch {
          const exact = await caches.match(request, { ignoreSearch: true });
          if (exact) return exact;
          const home = await caches.match('/');
          if (home) return home;
          const offline = await caches.match(OFFLINE_URL);
          return offline || Response.error();
        }
      })()
    );
    return;
  }

  // Next.js JS/CSS chunks: always return a valid Response (never undefined in Chrome).
  if (url.pathname.startsWith('/_next/static/')) {
    if (IS_DEV) {
      event.respondWith(
        fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(async () => (await caches.match(request)) || Response.error())
      );
      return;
    }

    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        } catch {
          return Response.error();
        }
      })()
    );
    return;
  }

  // Next.js RSC payload requests (client-side App Router navigation)
  if (request.headers.get('RSC') === '1') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(PAGES_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || Response.error())
    );
    return;
  }

  // Static public assets: stale-while-revalidate.
  if (
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/screenshots/') ||
    url.pathname === '/manifest.json' ||
    url.pathname === OFFLINE_URL
  ) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached || Response.error());
        return cached || networkPromise;
      })()
    );
  }
});

// Web Push notification handler (for closed/backgrounded devices)
self.addEventListener('push', (event) => {
  let payload = {
    title: 'SplitEasy Update',
    body: 'There is a new update in one of your groups.',
    url: '/dashboard',
    tag: 'spliteasy-update',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: payload.tag || 'spliteasy-update',
      renotify: true,
      data: { url: payload.url || '/dashboard' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/dashboard';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client) {
            return client.navigate(targetUrl).catch(() => client);
          }
          return client;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
