/* Keeps the book on the device: it opens at once and without internet.
   Files with a version number (?v=...) never change, so the saved copy is used. Texts and pictures come from the saved
   copy too and are renewed for the next visit. Only index.html is asked for first; it knows the newest version numbers. */
const C = 'st-book-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('st-book') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const hex = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-1', await r.arrayBuffer()))].slice(0, 4).map(x => x.toString(16).padStart(2, '0')).join('');
async function load(req, e) {   // from the server, and into the store
  const r = await fetch(req.url, { cache: 'no-cache' }); if (!r.ok) return r;
  const k = r.clone(), v = new URL(req.url).searchParams.get('v'), code = /\.(js|css)$/.test(new URL(req.url).pathname);
  e.waitUntil((async () => { if (v && code && await hex(k.clone()) !== v) return; const c = await caches.open(C); await c.delete(req, { ignoreSearch: true }); await c.put(req, k); })().catch(() => {}));
  return r;
}
const old = async req => await caches.match(req) || await caches.match(req, { ignoreSearch: true });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), p = u.pathname; if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.searchParams.has('v') && /\.(js|css)$/.test(p) || /\/(fonts|diagrams)\/.*\.(woff2|svg)$/.test(p)) return e.respondWith(caches.match(e.request).then(x => x || load(e.request, e)).catch(async () => await old(e.request) || Response.error()));
  if (u.searchParams.has('v') || /\.(svg|png|webmanifest)$/.test(p)) return e.respondWith((async () => {
    const x = await caches.match(e.request); if (x) { e.waitUntil(new Promise(r => setTimeout(r, 4000)).then(() => load(e.request, e)).catch(() => {})); return x; }
    try { return await load(e.request, e); } catch { return await old(e.request) || Response.error(); }
  })());
  e.respondWith((async () => {   // index.html and the rest: the server first, but a slow net does not hold up the book
    const net = load(e.request, e), x = await old(e.request); if (!x) return net.catch(() => Response.error());
    return Promise.race([net.catch(() => x), new Promise(r => setTimeout(() => r(x), 2500))]);
  })());
});
