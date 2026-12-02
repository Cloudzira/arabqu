/* Service worker ArabQu: aplikasi bisa dibuka offline. Naikkan angka V setiap ada pembaruan agar popup "Pembaruan tersedia" muncul.
   File milik aplikasi (index.html, config.js, dll.) memakai "jaringan dulu": kode akses/hash baru di config.js
   langsung berlaku saat online, dan cache hanya dipakai saat offline. Kunci cache tanpa ?query,
   jadi tautan ?akses=KODE tidak pernah tersimpan di cache. */
const V='arabqu-v10',SHELL=['./','index.html','manifest.json','config.js','icon-180.png','icon-192.png','icon-512.png','favicon-32.png','favicon.ico'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)))});
/* Versi baru menunggu sampai pengguna menekan "Perbarui sekarang" di popup (pesan SKIP_WAITING). */
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.hostname==='api.quran.com')return;
  if(u.origin===location.origin){
    const key=new Request(u.origin+u.pathname);
    e.respondWith(fetch(r).then(res=>{
      if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(key,c))}
      return res;
    }).catch(()=>caches.match(key).then(h=>h||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
    return;
  }
  if(/fonts\.(googleapis|gstatic)\.com|verses\.quran\.(com|foundation)/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{
      if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}
      return res;
    })));
  }
});
