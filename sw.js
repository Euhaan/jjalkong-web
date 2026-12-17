const name='jjalkong-preview-v1';
const files=['./','./index.html','./bean.svg','./icon-192.png','./icon-512.png','./app.webmanifest','./app.bin','./unlock.js'];
const allowed=new Set(files.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!allowed.has(e.request.url))return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok){const copy=r.clone();caches.open(name).then(c=>c.put(e.request,copy))}
    return r;
  }).catch(()=>caches.match(e.request)));
});
