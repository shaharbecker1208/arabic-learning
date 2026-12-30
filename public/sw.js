const C='elkhat-v3';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const put=async(q,r)=>{if(r.status===200)await(await caches.open(C)).put(q,r.clone());return r};
// Safari asks for audio in byte ranges; answer them from the full cached file.
async function audio(q){
  let r=await caches.match(q.url);
  if(!r)r=await put(q.url,await fetch(q.url));
  const g=/bytes=(\d+)-(\d*)/.exec(q.headers.get('range')||'');if(!g||r.status!==200)return r;
  const b=await r.arrayBuffer(),s=+g[1],e=g[2]?Math.min(+g[2],b.byteLength-1):b.byteLength-1;
  return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${s}-${e}/${b.byteLength}`,'Content-Length':e-s+1,'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.startsWith('/audio/'))return e.respondWith(audio(e.request));
  if(u.pathname.startsWith('/assets/'))return e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(r=>put(e.request,r))));
  e.respondWith(fetch(e.request).then(r=>put(e.request,r)).catch(()=>caches.match(e.request).then(r=>r||caches.match('/'))));
});
