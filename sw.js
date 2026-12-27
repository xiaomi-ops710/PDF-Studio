const V='pdfstudio-v22',C='https://cdnjs.cloudflare.com/ajax/libs/',J='https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/';
const SH=['./','index.html','style.css','app.js','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
const LIB=[J+'build/pdf.min.mjs',J+'build/pdf.worker.min.mjs',C+'pdf-lib/1.17.1/pdf-lib.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all([c.addAll(SH),...LIB.map(u=>c.add(u).catch(()=>{}))])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||r.headers.has('range'))return;
  const same=u.origin===location.origin;
  if(!(same||u.hostname==='cdn.jsdelivr.net'||u.hostname==='cdnjs.cloudflare.com'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'))return;
  /* app shell: network first (so updates arrive on the next launch), cache fallback when offline */
  if(same){
    e.respondWith(caches.open(V).then(async c=>{
      try{const res=await fetch(r);if(res.ok)c.put(r,res.clone());return res}
      catch(_){return (await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?c.match('index.html'):Response.error())}
    }));
    return;
  }
  /* versioned CDN libraries, CMaps/WASM & fonts: cache first */
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(r);if(hit)return hit;
    try{const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}catch(_){return Response.error()}
  }));
});
