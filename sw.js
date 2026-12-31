// Uygulamanın kendi dosyaları: önce ağ, internet yoksa saklanan kopya. Hava verisine dokunmaz.
const C='hava-3',F=['./','manifest.webmanifest','icon-180.png','icon-512.png','sora-latin.woff2','sora-latin-ext.woff2'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
