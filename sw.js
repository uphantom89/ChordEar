/* Conservatoire v4.3 offline upgrade for v4.2; project-page subpaths supported. */
const scope = self.registration.scope;
const prefix = 'conservatoire-offline:' + scope + ':';
const cacheName = prefix + 'v4.3';
const tone = 'https://cdnjs.cloudflare.com/ajax/libs/tone/14.8.49/Tone.js';
const base = 'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/';
const shell = ['./','index.html','app.js','engine.js','audio.js','repertoire.js','offline.js','manifest.webmanifest','icon.png'].map(x => new URL(x,scope).href);
const samples = ['acoustic_guitar_nylon-mp3','acoustic_grand_piano-mp3'].flatMap(dir => [2,3,4,5,6].flatMap(o => ['C','Eb','Gb','A'].map(n => `${base}${dir}/${n}${o}.mp3`)));
const required = [...shell,tone,...samples], known = new Set(required);
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll(shell.map(url => new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const k of await caches.keys()) if(k.startsWith(prefix) && k!==cacheName) await caches.delete(k);
  await self.clients.claim();
})()));
async function get(url, cache, request) {
  const hit = await cache.match(url);
  if (hit) return hit;
  const response = await fetch(request || new Request(url,{mode:'cors',cache:'no-store',signal:AbortSignal.timeout(25000)}));
  if (response.ok && response.status!==206 && response.type!=='opaque') {
    const type = response.headers.get('content-type') || '';
    // Fail closed if a CDN or the host returns an HTML error page with status 200.
    if ((url.endsWith('.mp3') && !/audio\/|application\/octet-stream/i.test(type)) || (url.endsWith('.js') && /text\/html/i.test(type))) throw Error('Unexpected file type: '+new URL(url).pathname.split('/').pop());
    await cache.put(url,response.clone());
  }
  return response;
}
self.addEventListener('fetch', event => {
  const request=event.request, url=new URL(request.url);
  if(request.method!=='GET') return;
  if(request.mode==='navigate' && url.href.startsWith(scope) && [new URL(scope).pathname,new URL('index.html',scope).pathname].includes(url.pathname)) {
    event.respondWith(caches.open(cacheName).then(async c => (await c.match(shell[1])) || fetch(request))); return;
  }
  if(!known.has(url.href) || request.headers.has('range')) return;
  event.respondWith(caches.open(cacheName).then(c => get(url.href,c,request)));
});
let download;
async function count(cache) {
  return (await Promise.all(required.map(async url => Boolean(await cache.match(url))))).filter(Boolean).length;
}
self.addEventListener('message', event => {
  const port=event.ports[0], type=event.data?.type;
  if(!port || !['C-OFFLINE-STATUS','C-OFFLINE-DOWNLOAD'].includes(type)) return;
  event.waitUntil((async () => {
    try {
      const c=await caches.open(cacheName);
      if(type==='C-OFFLINE-DOWNLOAD' && !download) {
        download=(async () => {
          for (let i=0;i<required.length;i+=4) {
            const batch=required.slice(i,i+4);
            const results=await Promise.allSettled(batch.map(async url => {
              const r=await get(url,c);
              if(!r.ok || r.status===206 || r.type==='opaque') throw Error('Download failed: '+new URL(url).pathname.split('/').pop());
            }));
            port.postMessage({progress:true,done:await count(c),total:required.length});
            const fail=results.find(r=>r.status==='rejected'); if(fail) throw fail.reason;
          }
        })().finally(()=>{download=null;});
      }
      if(type==='C-OFFLINE-DOWNLOAD') await download;
      port.postMessage({done:await count(c),total:required.length});
    } catch(e){port.postMessage({error:e.message || 'Download failed'});}
  })());
});
