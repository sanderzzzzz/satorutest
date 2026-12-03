const PREFIX="satoru-", SCOPE=self.registration.scope, CACHE=PREFIX+"v16.3.9:"+SCOPE;
const SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
const index=new URL("./index.html",SCOPE).href;
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key===CACHE||!key.startsWith(PREFIX))continue;
      const previous=await caches.open(key);
      if(!await previous.match(index))continue;
      const others=(await previous.keys()).some(request=>!request.url.startsWith(SCOPE));
      if(!others)await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET"||!request.url.startsWith(SCOPE))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const fallback=async()=>await cache.match(request)||
      (request.mode==="navigate"?await cache.match(index):null);
    try{
      const response=await fetch(request);
      if(response.ok){
        try{await cache.put(request,response.clone())}catch(e){}
      }else if(response.status>=500||response.status===404&&request.mode==="navigate"){
        return await fallback()||response;
      }
      return response;
    }catch(error){return await fallback()||Response.error()}
  })());
});




