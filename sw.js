const root=self.registration.scope
const prefix='tavern:'+root+':'
const cacheName=prefix+'4ea1ebe1a59faa8f'
const assets=new Set(["assets/index-BDOD3vgw.js","assets/index-C_SutKJS.css","assets/tumble-oPPHdT5V.js","icon-180.png","icon-192.png","icon-512.png","icon.svg","index.html","mage.webp","manifest.webmanifest","rogue.webp","srd-5.2.1.json"].map(name=>new URL(name,root).href))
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

