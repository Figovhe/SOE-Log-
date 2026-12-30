/* Keeps the app page on the phone. The saved copy always opens first; a newer one, when online, is used from the next opening. */
const BOX='soe-app-v1';
async function refresh(){
  const r=await fetch('./',{cache:'no-store',credentials:'same-origin'});
  /* a sign-in page or an error must never replace the app */
  if(!r.ok||r.redirected&&new URL(r.url).origin!==location.origin)throw Error('not the app');
  const t=await r.text();
  if(!t.includes('<title>SOE logger</title>')||!t.includes('const XL='))throw Error('not the app');
  const c=await caches.open(BOX);
  await c.put('./',new Response(t,{headers:{'content-type':'text/html; charset=utf-8'}}));
}
self.addEventListener('install',e=>e.waitUntil(refresh().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate')return;
  e.respondWith(caches.match('./').then(hit=>{
    if(!hit)return fetch(e.request);
    e.waitUntil(refresh().catch(()=>{}));
    return hit;
  }));
});
