const root=self.registration.scope
const prefix='tavern:'+root+':'
const cacheName=prefix+'782ffbf49cbf1302'
const assets=new Set(["assets/index-Chg996vD.css","assets/index-D8oUCnUa.js","assets/tumble-BEljSmpQ.js","icon-180.png","icon-192.png","icon-512.png","icon.svg","index.html","mage.webp","manifest.webmanifest","rogue.webp"].map(name=>new URL(name,root).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll([...assets].map(url=>new Request(url,{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()) if(name.startsWith(prefix)&&name!==cacheName) await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const url=new URL(event.request.url)
  url.search=''
  if(url.href===root)url.pathname+='index.html'
  if(!assets.has(url.href))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    return await cache.match(url.href)||fetch(event.request)
  })())
})

