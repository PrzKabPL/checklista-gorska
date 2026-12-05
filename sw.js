const C="checklista-gorska-v28";
const FILES=["./","index.html","manifest.webmanifest","icon.svg","icon-180.png","icon-192.png","icon-512.png","regions.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=="mapy-static").map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Pliki aplikacji: najpierw sieć, bez zasięgu kopia z telefonu. Dane z zewnętrznych serwisów aplikacja zapisuje sama.
// Mapki tras z Mapy.com: raz pobrane zostają w telefonie, żeby były widoczne bez zasięgu.
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!=="https://api.mapy.com"||!/^\/(v1\/static\/|img\/api\/)/.test(u.pathname))return;
 e.respondWith(caches.open("mapy-static").then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok||r.type==="opaque")c.put(e.request,r.clone());return r}))))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
 .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))))});
