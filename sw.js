/* Offline support for the self-hosted toy phone.
   Network first, so an updated index.html shows up on the next launch (voice clips, which never change, cache first);
   the cached copy is used when the server can't be reached (car, park, Wi-Fi down) or is slow to answer (one bar of
   signal): after WAIT the saved copy answers and the network's answer, when it comes, only updates the cache. */
const CACHE = 'toy-phone-v3';   // a new name clears the old cache (and with it the voices a family saved for offline: rename only when they must go)
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-180.png'];
const WAIT = 3000;

self.addEventListener('install', e => {
  // (if the toy's own files can't be saved, this worker isn't installed and the next visit tries again)
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    // copies from other sites (the web font the toy used to fetch) are no use any more
    .then(() => caches.open(CACHE)).then(c => c.keys().then(reqs => Promise.all(reqs.filter(r => new URL(r.url).origin !== self.location.origin).map(r => c.delete(r)))))
    .catch(() => {})
    .then(() => self.clients.claim()));
});

/* keep a good answer for next time (only complete answers from the toy's own site; never a partial or an error) */
const keep = (e, req, res) => {
  if (!res.ok || res.status !== 200 || res.type !== 'basic') return;
  const copy = res.clone(), saving = caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
  try{ e.waitUntil(saving); }catch(err){}   // (the save carries on either way)
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // recorded voice clips are named by their content and never change: from the cache first, the network only once
  if (/\/assets\/voice\/[0-9a-f]+\.mp3$/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { keep(e, req, res); return res; })));
    return;
  }
  const saved = () => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === 'navigate' ? caches.match('index.html') : null)).catch(() => null);
  const net = fetch(req);
  e.waitUntil(net.then(res => keep(e, req, res), () => {}));
  e.respondWith(new Promise(resolve => {
    let answered = false;
    const answer = res => { if (res && !answered){ answered = true; resolve(res); } };
    const slow = setTimeout(() => saved().then(answer), WAIT);   // nothing saved yet: keep waiting for the network
    net.then(res => { clearTimeout(slow); answer(res); },
      () => { clearTimeout(slow); saved().then(hit => answer(hit || Response.error())); });
  }));
});
