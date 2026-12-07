const CACHE='printable-document-templates-20261207t5';
const CORE=['/','/en/','/templates/','/search/','/license/','/terms/','/privacy/','/assets/template.css?v=20261207t5','/assets/template.js?v=20261207t5','/shell/netcn-shell.css?v=20261207t5','/shell/netcn-ui.css?v=20261207t5','/shell/shell.js?v=20261207t5','/manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});return res;}).catch(()=>caches.match('/offline.html'))));});
