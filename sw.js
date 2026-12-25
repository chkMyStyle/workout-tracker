const version='1.4.0'
const prefix='podhod-static-'
const cacheName=prefix+version
const assets=['./','./icon.png','./site.webmanifest','./test-workout.json']
const scope=self.registration.scope
const offlinePage=new URL('./',scope).href
const cachedAssets=new Set(assets.map(file=>new URL(file,scope).href))
const pages=new Set([offlinePage,new URL('./index.html',scope).href])

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll(assets.map(file=>new Request(new URL(file,scope),{cache:'reload'})))
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys()){
   if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
  }
  await self.clients.claim()
 })())
})
self.addEventListener('message',event=>{
 if(event.data==='get-version')event.source?.postMessage({type:'podhod-version',version})
})
self.addEventListener('fetch',event=>{
 const {request}=event
 if(request.method!=='GET')return
 const url=new URL(request.url)
 if(request.mode==='navigate'&&pages.has(url.origin+url.pathname)){
  event.respondWith(fetch(request,{cache:'no-store'}).catch(async()=>(
   await (await caches.open(cacheName)).match(offlinePage)||Response.error()
  )))
 }else if(cachedAssets.has(url.href)){
  event.respondWith(caches.open(cacheName).then(async cache=>await cache.match(request)||fetch(request)))
 }
})
