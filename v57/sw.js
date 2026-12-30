const current='mc-finance-v57-mist4'
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(current)
 await c.addAll(['./','index.html','mist.css','ledger.js','panel.js','assets/dawn-4k.webp','manifest.webmanifest','assets/mc-inventory-192.png','assets/mc-inventory-512.png'].map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 for(let k of await caches.keys())if(k!==current&&k.startsWith('mc-finance-v57-'))await caches.delete(k)
 await self.clients.claim()
})())
self.onfetch=e=>{
 const r=e.request
 if(r.method==='GET'&&r.url.startsWith(self.registration.scope))e.respondWith(fetch(r).catch(async()=> (await caches.open(current)).match(r.mode==='navigate'?'index.html':r)))
}
