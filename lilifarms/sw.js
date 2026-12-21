/* Lilifarms : fonctionne même sans connexion. Change VERSION à chaque mise à jour du jeu. */
const VERSION='farms-v51';
const SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","img/logo.webp","img/a/vache.webp","img/a/veau.webp","img/a/bbb.webp","img/a/veauB.webp","img/a/brebis.webp","img/a/agneau.webp","img/a/poule.webp","img/a/coq.webp","img/a/porc.webp","img/a/porcelet.webp","img/papy-content.webp","img/papy-explique.webp","img/papy-inquiet.webp","apple-touch-icon.png","../city/img/ui/supprimer.webp","../city/img/av/princesse.webp","../city/img/av/chevalier.webp","../city/img/av/fee.webp","../city/img/av/sorcier.webp","../city/img/av/astronaute.webp","../city/img/av/pirate.webp","../city/img/av/heros.webp","../city/img/av/ninja.webp","../city/img/av/licorne.webp","../city/img/av/chaton.webp","../city/img/av/chiot.webp","../city/img/av/renard.webp","../city/img/av/panda.webp","../city/img/av/lapin.webp","../city/img/av/grenouille.webp","../city/img/av/dragon.webp","../city/img/ui/argent.webp","../city/img/ui/joueurs.webp","../city/img/ui/libre.webp","../city/img/ui/menu.webp","../city/img/ui/objectif.webp","../city/img/ui/pause.webp","../city/img/ui/play.webp","../city/img/ui/plein-ecran.webp","../city/img/ui/recommencer.webp","../city/img/ui/trophee.webp","../city/img/ui/vitesse.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('farms-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(req.mode==='navigate'){ e.respondWith(fetch(req.url,{cache:'no-store'}).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put('index.html',cp));return r;}).catch(()=>caches.match('index.html'))); return; }
  if(url.origin===location.origin||url.host.endsWith('gstatic.com')||url.host.endsWith('googleapis.com')){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{ if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));} return r; })));
  }
});
