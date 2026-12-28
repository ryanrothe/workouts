/* Exercise Library — shared service worker for offline use.
   v22 (2026-09-25): health system shell (Today, Library, Fuel), shared shell/fuel/library modules, self-hosted fonts.
   v36 (2026-10-24): shared iPad cockpit (shared/cockpit.js) on the seven single-lifter SetLog programs.
   v37 (2026-10-24): Dumbbells Only and Full Body (3 Day Split), Chalk session programs on SetLog + cockpit.
   v38 (2026-10-24): POWERJACKED - Chalk, the second Chalk calendar program (groups + sprints) on SetLog + cockpit.
   v39 (2026-10-24): shared/shell.js requests persistent storage so Android cannot evict the offline cache.
   v41 (2026-10-26): KB Circuits, Adam Gooch's one-bell circuits from X (open-ended, circuits.json from gooch_ingest.py).
   v46 (2026-11-09): Women's Program on Ryan's site too, view only (Alicia's plan, never her logs).
   v58 (2026-12-25): Bodyweight, Dumbbells 4 Day and The Engine (Chalk PDFs), reader.html + pdfjs/ for plan PDFs kept on the device.
   Caches the launcher + all three sub-apps + shared styles + program data + icons.
   Network-first for HTML, scripts, styles and program data (so a deploy never pairs a
   new page with an old shared/setlog.js); cache-first for images and the manifest. */

const CACHE = 'exercise-library-v62';
const PRECACHE = [
  './',
  './index.html',
  './library.html',
  './gaps.html',
  './stack.html',
  './progress.html',
  './manifest.webmanifest',
  './shared/styles.css',
  './shared/app.css',
  './shared/setlog.js',
  './shared/cockpit.js',
  './shared/shell.js',
  './shared/foods.js',
  './shared/fuel.js',
  './shared/library.js',
  './shared/programs.js',
  './shared/patterns.js',
  './shared/gaps.js',
  './shared/catalog.json',
  './shared/fonts/archivo-latin.woff2',
  './shared/fonts/figtree-latin.woff2',
  './father-son/',
  './father-son/index.html',
  './tfm-1/',
  './tfm-1/index.html',
  './tfm-2/',
  './tfm-2/index.html',
  './hyrox/',
  './hyrox/index.html',
  './achilles/',
  './achilles/index.html',
  './athletic-af/',
  './athletic-af/index.html',
  './athletic-af/data.json',
  './hotel/',
  './hotel/index.html',
  './full-body-aesthetics/',
  './full-body-aesthetics/index.html',
  './full-body-aesthetics/data.json',
  './kb-shred/',
  './kb-shred/index.html',
  './kb-shred/data.json',
  './kb-circuits/',
  './kb-circuits/index.html',
  './kb-circuits/circuits.json',
  './ppl/',
  './ppl/index.html',
  './dumbbells-only/',
  './dumbbells-only/index.html',
  './dumbbells-only/data.json',
  './full-body-3-day/',
  './full-body-3-day/index.html',
  './full-body-3-day/data.json',
  './bodyweight/',
  './bodyweight/index.html',
  './bodyweight/data.json',
  './dumbbells-4-day/',
  './dumbbells-4-day/index.html',
  './dumbbells-4-day/data.json',
  './chalk-engine/',
  './chalk-engine/index.html',
  './chalk-engine/data.json',
  './reader.html',
  './pdfjs/pdf.min.mjs',
  './pdfjs/pdf.worker.min.mjs',
  './powerjacked/',
  './powerjacked/index.html',
  './powerjacked/data.json',
  './womens-program/',
  './womens-program/index.html',
  './womens-program/data.json',
  './nutrition/',
  './nutrition/index.html',
  './nutrition/usda.json',
  './nutrition/scan/zxing-reader.js',
  './nutrition/scan/zxing_reader.wasm',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './favicon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    // cache: 'reload' skips the browser's HTTP cache, so a deploy never precaches a stale copy.
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only handle same-origin requests
  if (url.origin !== self.location.origin) return;

  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  const isCode = /\.(js|css|json)$/.test(url.pathname);

  if (isHTML || isCode) {
    // Network-first for HTML and code — fall back to cache when offline. 'no-cache'
    // revalidates with the server (a cheap 304) instead of trusting the HTTP cache.
    const fresh = isHTML ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(req, { cache: 'no-cache' });
    event.respondWith(
      fetch(fresh)
        .then((resp) => {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return resp;
        })
        .catch(() => caches.match(req).then((m) => m || (isHTML ? caches.match('./index.html') : undefined)))
    );
    return;
  }

  // Cache-first for images and the manifest.
  event.respondWith(
    caches.match(req).then((m) => {
      if (m) return m;
      return fetch(req)
        .then((resp) => {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return resp;
        })
        .catch(() => m);
    })
  );
});
