const root=self.registration.scope;
async function download(cache,paths){
  for(let i=0;i<paths.length;i+=12)
    await cache.addAll(paths.slice(i,i+12).map(f=>new Request(new URL(f,root),{cache:'reload'})));
}
async function prepare(cache,id){
  const marker=root+'_install/'+id;
  if(await cache.match(marker))return;
  await download(cache,optional[id]);
  await cache.put(marker,new Response('ready'));
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheId);
  await download(cache,files);
  for(const id of Object.keys(optional)){
    if(await caches.match(root+'_install/'+id))await prepare(cache,id);
  }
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
  const id=url.href.slice(root.length).match(/^_install\/([a-z0-9-]+)$/)?.[1];
  if(id&&Object.hasOwn(optional,id)){
    e.respondWith(caches.open(cacheId).then(c=>prepare(c,id)).then(()=>new Response('ready')).catch(()=>new Response(null,{status:503})));
    return;
  }
  if(url.href===root||url.href===root+'desktop/')url.pathname+='index.html';
  e.respondWith(caches.open(cacheId).then(async c=>await c.match(url)||fetch(e.request)));
});
