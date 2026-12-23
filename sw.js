// Keeps the app usable offline. The page itself is fetched from the network
// first, so a new version is picked up as soon as the device is online.
const CACHE='mes-cours-v18';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 // Firebase data and sign-in traffic is never cached here
 if(/googleapis\.com$|firebaseapp\.com$|google\.com$/.test(u.hostname))return;
 const own=u.origin===location.origin;
 const lib=u.hostname==='www.gstatic.com'||u.hostname.endsWith('fonts.googleapis.com')||u.hostname==='fonts.gstatic.com';
 if(!own&&!lib)return;
 if(own&&(r.mode==='navigate'||u.pathname.endsWith('/index.html'))){
  // no-store skips the browser's 10-minute HTTP cache, so a new version shows at once
  e.respondWith(fetch(r.url,{cache:'no-store'}).then(res=>{const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));return;
 }
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c))}return res})));
});
