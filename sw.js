/* Offline support for the self-hosted toy phone.
   Network first, so an updated index.html shows up on the next launch (voice clips, which never change, cache first);
   the cached copy is used when the server can't be reached (car, park, Wi-Fi down), or when it hasn't answered within
   a few seconds (one bar of signal): the network answer still updates the cache for next time. */
const CACHE = 'toy-phone-v3';   // a new name clears the old cache (the voice was re-recorded: its old clips would sit there unused)
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-180.png'];
const NET_WAIT = 3000;          // how long a slow network gets before the saved copy answers

self.addEventListener('install', e => {
  // (a failed download fails the install, so the browser tries again on the next launch instead of keeping a worker with no saved toy)
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const save = (req, res) => { const copy = res.clone(); return caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // recorded voice clips are named by their content and never change: from the cache first, the network only once
  if (/\/assets\/voice\/[0-9a-f]+\.mp3$/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) e.waitUntil(save(req, res));
      return res;
    })));
    return;
  }
  const saved = () => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined));
  const net = fetch(req);
  e.waitUntil(net.then(res => { if (res.ok) return save(req, res); }, () => {}));   // (only good answers are saved: no errors, no opaque ones)
  e.respondWith(new Promise(resolve => {
    let done = false;
    const answer = res => { if (!done){ done = true; resolve(res); } };
    const timer = setTimeout(() => saved().then(hit => { if (hit) answer(hit); }, () => {}), NET_WAIT);
    net.then(res => { clearTimeout(timer); answer(res); },
      () => { clearTimeout(timer); saved().then(hit => answer(hit || Response.error()), () => answer(Response.error())); });
  }));
});
