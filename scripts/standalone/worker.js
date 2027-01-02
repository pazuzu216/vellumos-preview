const root=self.registration.scope;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheId);
  for(let i=0;i<files.length;i+=16) await cache.addAll(files.slice(i,i+16).map(f=>new Request(new URL(f,root),{cache:'reload'})));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('vellum-pages-')&&k!==cacheId)await caches.delete(k);
  await clients.claim();
})()));
self.addEventListener('message',event=>{
  if(event.data?.type!=='vellum-pages-claim'||!event.source?.url?.startsWith(root))return;
  event.waitUntil(clients.claim());
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(!url.href.startsWith(root)||e.request.method!=='GET')return;
  url.search='';
  if(url.href===root||url.href===root+'desktop/')url.pathname+='index.html';
  e.respondWith(caches.open(cacheId).then(async c=>await c.match(url)||fetch(e.request)));
});
