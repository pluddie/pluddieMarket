// 簡單的 Service Worker：讓網站可以「安裝」成 App。
// 頁面採「網路優先」（永遠拿最新版，離線時才用上次的備份）；資料一律直接走網路，不快取，避免看到舊的帳。
const CACHE='pluddie-shell-v4';
const SHELL=['./','./index.html','./manifest-v2.webmanifest','./icon-v2-192.png','./icon-v2-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin) return;     // supabase／CDN 等外部請求不處理
  e.respondWith(fetch(r).then(res=>{
    if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy));}
    return res;
  }).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
});
