const CACHE='trip-v3',CORE=['/','/index.html','/app.js','/eurotrip-header-banner.jpg','/apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);await c.addAll(CORE);
  const html=await (await c.match('/index.html')).text();
  const photos=[...new Set([...html.matchAll(/image:'(https:[^']+)'/g)].map(m=>m[1]))];
  await Promise.allSettled(photos.map(async u=>c.put(u,await fetch(u,{mode:'no-cors'}))));
  self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const own=new URL(r.url).origin===location.origin;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),hit=await c.match(r,{ignoreSearch:own});
    if(!own&&hit)return hit;
    try{const res=await fetch(r,own?{signal:AbortSignal.timeout(4000)}:{});if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}
    catch(err){if(hit)return hit;if(r.mode==='navigate')return c.match('/index.html');throw err}
  })());
});
