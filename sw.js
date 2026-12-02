// Project OS v206: preserve network-first navigation and the existing offline shell.
const CACHE='project-os-shell-v206';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('project-os-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{const request=event.request;if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
if(request.mode==='navigate'){event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put('./index.html',copy)));}return response;}).catch(()=>caches.match('./index.html')));return;}
if(new URL(request.url).pathname.match(/\.(?:png|webmanifest)$/)){event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));}
});
self.addEventListener('push',event=>{
  event.waitUntil(self.registration.showNotification('Project OS',{body:'You have new updates. Open Project OS to view them.',icon:new URL('icons/icon-192.png',self.registration.scope).href,tag:'pos-updates',renotify:true,data:{url:new URL('?page=notifications',self.registration.scope).href}}));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const target=new URL('?page=notifications',self.registration.scope).href;
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const existing=windows.find(c=>c.url.startsWith(self.registration.scope));
    if(existing){await existing.focus();existing.postMessage({type:'pos206-open-notifications'});return;}
    await self.clients.openWindow(target);
  })());
});
