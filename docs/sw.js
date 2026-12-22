// Always asks the server for the newest version; the saved copy is only used when offline.
const C='st-book-2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('st-book')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{
    if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(async c=>{await c.delete(e.request,{ignoreSearch:true});await c.put(e.request,k)}))}
    return r;
  }).catch(async()=>await caches.match(e.request)||await caches.match(e.request,{ignoreSearch:true})||Response.error()));
});
