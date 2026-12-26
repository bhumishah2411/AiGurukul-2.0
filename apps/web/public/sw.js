const STATIC_CACHE = 'ag-static-v2';
const OFFLINE_URL = '/offline';

const PRECACHE_ASSETS = [
  OFFLINE_URL,
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-512-maskable.png',
  '/apple-touch-icon.png',
];

const STATIC_EXT_RE = /\.(?:css|js|woff2?|ttf|otf|png|jpe?g|webp|svg|ico)$/i;

function shouldBypass(pathname) {
  return (
    pathname.startsWith('/api/') ||
    pathname === '/api' ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/login' ||
    pathname.startsWith('/login/') ||
    pathname === '/register' ||
    pathname.startsWith('/register/') ||
    pathname === '/auth' ||
    pathname.startsWith('/auth/') ||
    pathname === '/sw.js' ||
    pathname === '/manifest.webmanifest'
  );
}

function isStaticAsset(pathname, search) {
  if (
    pathname.includes('hot-update') ||
    pathname.includes('webpack') ||
    (search && search.includes('v='))
  ) {
    return false;
  }
  if (pathname.startsWith('/_next/static/')) {
    if (pathname.endsWith('.js') && !/-[a-zA-Z0-9_-]{6,}\.js$/.test(pathname)) {
      return false;
    }
    return true;
  }
  if (
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/backgrounds/') ||
    pathname.startsWith('/game/')
  ) {
    return true;
  }
  return STATIC_EXT_RE.test(pathname);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== STATIC_CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (shouldBypass(url.pathname)) return;

  const acceptHeader = request.headers.get('accept') || '';
  const isNavigation = request.mode === 'navigate' || acceptHeader.includes('text/html');

  if (isNavigation) {
    event.respondWith(
      fetch(request).catch(async () => {
        const offlinePage = await caches.match(OFFLINE_URL);
        if (offlinePage) return offlinePage;
        return new Response('Offline', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      })
    );
    return;
  }

  if (isStaticAsset(url.pathname, url.search)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
            const copy = networkResponse.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        });
      })
    );
  }
});
