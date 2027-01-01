// Uygulamanın kendi dosyaları: önce ağ, internet yoksa saklanan kopya. Hava verisine dokunmaz.
importScripts('bildirim.js');
const C='hava-9',F=['./','bildirim.js','manifest.webmanifest','damla-180.png','damla-512.png','manrope-latin.woff2','manrope-latin-ext.woff2'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hava-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
// Bildirim: uygulamanın son bildiği yerin havası. O an alınamazsa gönderenin İstanbul metni gösterilir.
addEventListener('push',e=>{let m={};try{m=e.data.json()}catch{}
 const goster=async()=>{let y=m;const k=await caches.open('bildirim').catch(()=>null);
  try{const r=await k.match('yer');if(r){const p=await r.json(),a=new AbortController(),t=setTimeout(()=>a.abort(),6000),v=await fetch(havaBildirim.url(p),{signal:a.signal}).then(x=>{if(!x.ok)throw 0;return x.json()}).finally(()=>clearTimeout(t));y=havaBildirim.metin(v,p.name,m.k)}}catch{}
  await registration.showNotification(y.t||'Hava',{body:y.b||'Tahmini görmek için dokun.',tag:m.k||'hava',icon:'damla-180.png',lang:'tr'});
  try{await k.put('geldi',new Response(String(Date.now())))}catch{}};
 e.waitUntil(goster())});
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():clients.openWindow('./')))});
