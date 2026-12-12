const CACHE='free-resources-20261211a4';
const CORE=['/','/en/','/templates/','/search/','/license/','/terms/','/privacy/','/assets/res.css?v=20261211a4','/assets/res.js?v=20261211a4','/shell/netcn-shell.css?v=20261211a4','/shell/netcn-ui.css?v=20261211a4','/shell/shell.js?v=20261211a4','/manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});return res;}).catch(()=>caches.match('/offline.html'))));});
