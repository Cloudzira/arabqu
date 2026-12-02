/* Service worker ArabQu: aplikasi bisa dibuka offline. Naikkan angka V saat ada pembaruan besar. */
const V='arabqu-v4',SHELL=['./','index.html','manifest.json','config.js','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.hostname==='api.quran.com')return;
  e.respondWith(caches.match(r).then(hit=>{
    const net=fetch(r).then(res=>{
      if(res.ok&&(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com|verses\.quran\.(com|foundation)/.test(u.hostname)))caches.open(V).then(c=>c.put(r,res.clone()));
      return res;
    }).catch(()=>hit);
    return hit||net;
  }));
});
