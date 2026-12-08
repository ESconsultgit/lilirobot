/* Lili City : fonctionne même sans connexion. Change VERSION à chaque mise à jour du jeu. */
const VERSION='city-v6';
const SHELL=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "img/b/C1-1.webp", "img/b/C1-2.webp", "img/b/C1-3.webp", "img/b/C2-1.webp", "img/b/C2-2.webp", "img/b/C2-3.webp", "img/b/C3-1.webp", "img/b/C3-2.webp", "img/b/C3-3.webp", "img/b/I1-1.webp", "img/b/I1-2.webp", "img/b/I1-3.webp", "img/b/I2-1.webp", "img/b/I2-2.webp", "img/b/I2-3.webp", "img/b/I3-1.webp", "img/b/I3-2.webp", "img/b/I3-3.webp", "img/b/R1-1.webp", "img/b/R1-2.webp", "img/b/R1-3.webp", "img/b/R2-1.webp", "img/b/R2-2.webp", "img/b/R2-3.webp", "img/b/R3-1.webp", "img/b/R3-2.webp", "img/b/R3-3.webp", "img/b/castle.webp", "img/b/clinic.webp", "img/b/coal.webp", "img/b/college.webp", "img/b/dump.webp", "img/b/fire.webp", "img/b/foot.webp", "img/b/hall.webp", "img/b/hospital.webp", "img/b/incin.webp", "img/b/lycee.webp", "img/b/park.webp", "img/b/pines.webp", "img/b/play.webp", "img/b/police.webp", "img/b/policehq.webp", "img/b/pool.webp", "img/b/pump.webp", "img/b/recycle.webp", "img/b/school.webp", "img/b/sewage.webp", "img/b/solar.webp", "img/b/tower.webp", "img/b/trees.webp", "img/b/wind.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('city-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url);
  // Page du jeu : le réseau d'abord (dernière version), sinon le cache
  if(req.mode==='navigate'){ e.respondWith(fetch(req.url,{cache:'no-store'}).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put('index.html',cp));return r;}).catch(()=>caches.match('index.html'))); return; }
  if(url.origin===location.origin||url.host.endsWith('gstatic.com')||url.host.endsWith('googleapis.com')){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{ if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));} return r; })));
  }
});
