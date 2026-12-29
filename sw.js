const CACHE='mc-finance-v56-dawn';
const FILES=['./','./index.html','./horizon.css?v=56','./welcome.js?v=56','./studio.js?v=56','./accounting.js?v=56','./reconciliation.js?v=56','./deposit-register.js?v=56','./wallet-ledger.js?v=56','./monthly.js?v=56','./excel.js?v=56','./workspace.js?v=56','./app.js?v=56','./assets/dawn.webp','./manifest.webmanifest','./assets/mc-inventory-192.png','./assets/mc-inventory-512.png'];
const assets=new Set(FILES.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(name=>name!==CACHE&&/^mc-finance-v\d+-mint$/.test(name)).map(name=>caches.delete(name)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const r=event.request;
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 const page=r.mode==='navigate';
 if(!page&&!assets.has(r.url))return;
 event.respondWith((async()=>{
  const c=await caches.open(CACHE);
  if(!page){
   const asset=await c.match(r);
   if(asset)return asset;
   return fetch(r);
  }
  try{
   const live=await fetch(r,{cache:'no-store'});
   if(live.ok||live.status<500)return live;
  }catch{}
  return await c.match('./index.html')||Response.error();
 })());
});
