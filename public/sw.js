const C='elkhat-v4',A='elkhat-audio-3',MAX=4000;   // recordings outlive a version. A clip that is recorded again keeps its name, so raise this number then
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==A).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=async(q,r)=>{if(r.status===200){const c=await caches.open(A);await c.put(q,r.clone());const k=await c.keys();if(k.length>MAX)await Promise.all(k.slice(0,k.length-MAX+100).map(x=>c.delete(x)))}return r};
const put=async(q,r)=>{if(r.status===200)await(await caches.open(C)).put(q,r.clone());return r};
// Safari asks for audio in byte ranges; answer them from the full cached file.
async function audio(q){
  let r=await caches.match(q.url);
  if(!r)r=await keep(q.url,await fetch(q.url));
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
