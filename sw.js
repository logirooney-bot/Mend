// Mend offline support: keeps the game on the phone so it runs with no signal.
// Bump VERSION whenever you upload a new index.html so phones pick it up.
const VERSION='mend-24';
const FILES=["./", "index.html", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "splash-1170x2532.png", "splash-1179x2556.png", "splash-1290x2796.png", "splash-1284x2778.png", "splash-1125x2436.png", "splash-1242x2688.png", "splash-828x1792.png", "splash-750x1334.png", "splash-1206x2622.png", "splash-1320x2868.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(FILES.map(f=>fetch(new Request(f,{cache:'reload'})).then(r=>{if(r.ok)return c.put(f,r)}).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// The game page itself: always try the network first (fresh copy), fall back to the saved copy offline.
// Everything else (icons, splash screens): saved copy first.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
 const page=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
 if(page){e.respondWith(caches.open(VERSION).then(c=>fetch(e.request,{cache:'no-store'}).then(r=>{if(r&&r.ok)c.put('index.html',r.clone());return r}).catch(async()=>(await c.match('index.html'))||(await c.match('./'))||Response.error())));return}
 e.respondWith(caches.open(VERSION).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
  return hit||net}))});
