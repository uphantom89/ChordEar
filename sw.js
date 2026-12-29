importScripts('./instruments.js');
const scope=self.registration.scope, prefix='conservatoire-offline:'+scope+':';
const site=prefix+'shell-v4.6', media=prefix+'audio-v1';
const url=p=>new URL(p,scope).href;
const shell=['index.html','app.js','engine.js','audio.js','repertoire.js','offline.js','manifest.webmanifest','icon.png','locales.js','i18n.js','instruments.js','mode-drill.js','progress.js','statistics.js','learning.js'].map(url);
const required=[CInstrument.tone,...CInstrument.samples], requiredSet=new Set(required), shellSet=new Set(shell);
const toneFallback='https://unpkg.com/tone@14.8.49/build/Tone.js';
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(site);
  await c.addAll(shell.map(u=>new Request(u,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open(media);
  for(const old of [prefix+'v4.3']) {
    if(!await caches.has(old)) continue;
    const previous=await caches.open(old);
    for(const u of required) { const hit=await previous.match(u); if(hit&&hit.ok&&!(await c.match(u))) await c.put(u,hit); }
    await caches.delete(old);
  }
  for(const k of await caches.keys()) if(k.startsWith(prefix+'shell-')&&k!==site) await caches.delete(k);
  await self.clients.claim();
})()));
async function getMedia(u,c){
  const hit=await c.match(u); if(hit)return hit;
  const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),20000);
  try {
    const r=await fetch(u,{mode:'cors',cache:'no-store',signal:ctl.signal});
    const type=r.headers.get('content-type')||'';
    if(!r.ok||r.status===206||(u.endsWith('.mp3')?!/audio\/|application\/octet-stream/i.test(type):!/javascript|ecmascript|octet-stream/i.test(type)))throw Error('bad media');
    await c.put(u,r.clone()); return r;
  } catch{throw Error(new URL(u).pathname.split('/').slice(-2).join('/'));}
  finally {clearTimeout(timer);}
}
self.addEventListener('fetch',e=>{
  const r=e.request, u=r.url;
  if(r.method!=='GET'||r.headers.has('range'))return;
  const path=new URL(u).pathname;
  if(r.mode==='navigate'&&new URL(u).origin===new URL(scope).origin&&[new URL(scope).pathname,new URL(shell[0]).pathname].includes(path)){
    e.respondWith(caches.open(site).then(async c=>(await c.match(shell[0]))||fetch(r))); return;
  }
  if(shellSet.has(u))e.respondWith(caches.open(site).then(async c=>(await c.match(u))||fetch(r)));
  else if(requiredSet.has(u)||u===toneFallback)e.respondWith(caches.open(media).then(c=>getMedia(u,c)).catch(()=>Response.error()));
});
async function counts(){
  const results=await Promise.all([[site,shell],[media,required]].map(async([k,urls])=>{
    const c=await caches.open(k);return (await Promise.all(urls.map(async u=>!!(await c.match(u))))).filter(Boolean).length;
  })); return {done:results[0]+results[1],total:shell.length+required.length};
}
let job; const listeners=new Set();
self.addEventListener('message',e=>{
  const port=e.ports[0], type=e.data?.type;
  if(!port||!['C44_STATUS','C44_DOWNLOAD'].includes(type))return;
  e.waitUntil((async()=>{
    try{
      if(type==='C44_DOWNLOAD'){
        listeners.add(port);
        if(!job)job=(async()=>{
          const c=await caches.open(media), s=await caches.open(site);
          for(const u of shell) if(!(await s.match(u)))await s.add(new Request(u,{cache:'reload'}));
          for(let i=0;i<required.length;i+=4){
            const batch=await Promise.allSettled(required.slice(i,i+4).map(u=>getMedia(u,c)));
            const state=await counts(); for(const p of listeners)p.postMessage({progress:true,...state});
            const failure=batch.find(x=>x.status==='rejected'); if(failure)throw failure.reason;
          }
        })().finally(()=>{job=null;});
        await job;
      }
      port.postMessage(await counts());
    }catch(err){port.postMessage({failed:err.message});}
    finally{listeners.delete(port);}
  })());
});
