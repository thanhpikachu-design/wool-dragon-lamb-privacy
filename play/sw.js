// Works without a network after the first visit. A new build throws the old copy away.
const N='wdl-1.0.10-my2w2b3a',S=["./","icon-192.png","index.html","manifest.webmanifest","them-man-hinh.js","assets/index-cynbUOKZ.js","assets/index-Dt_dy0YC.css","font/nunito-700.woff2","font/nunito-800.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(S.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('wdl-')&&x!==N).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* Bản mới đã xóa kho này thì thôi, đừng mở lại: mở là tạo lại kho cũ. */
const box=()=>caches.has(N).then(y=>y?caches.open(N):null);
const part=async(r,h)=>{const m=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range')||'');if(!m)return h;const b=await h.blob(),a=+m[1],z=m[2]?Math.min(+m[2],b.size-1):b.size-1;return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':h.headers.get('Content-Type')||'video/mp4','Content-Range':'bytes '+a+'-'+z+'/'+b.size,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}});};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||/quang-cao-thu\/.*mp4/.test(u.pathname))return;
if(r.mode==='navigate'){e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(x=>{if(x.ok){const y=x.clone();box().then(c=>c&&c.put('./',y));}return x;}).catch(()=>caches.match('./',{ignoreSearch:true,ignoreVary:true})));return;}
e.respondWith(box().then(async c=>{const h=c&&await c.match(r.url,{ignoreSearch:true,ignoreVary:true});if(h)return part(r,h);const x=await fetch(r);if(c&&x.status===200&&!r.headers.has('range'))c.put(r.url,x.clone());return x;}));});
