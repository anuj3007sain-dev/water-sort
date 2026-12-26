const CACHE="water-sort-v1";
const FILES=["./","index.html","style.css","levels.js","script.js","sfx.js","anim.js","sounds/pour.wav","sounds/win.mp3"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))); self.skipWaiting(); });
// Network first, so updates show up; saved copy when offline
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET" || e.request.headers.has("range")) return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok){ const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); }
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
