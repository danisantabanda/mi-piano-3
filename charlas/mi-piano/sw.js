'use strict';
/* Primero la red, para que siempre salga lo último; si no hay internet, lo guardado. Solo guarda lo que llegó bien. */
const CAJA='mi-piano-nuevo-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* el servidor a veces contesta con la página general en vez del archivo: eso no vale */
const sirve=(r,u)=>r.ok&&(/(\/|\.html)$/.test(u.pathname)||!(r.headers.get('content-type')||'').includes('text/html'));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range'))return;const llave=u.origin+u.pathname;
  e.respondWith((async()=>{const c=await caches.open(CAJA);for(let i=0;i<2;i++){try{const r=await fetch(e.request.mode==='navigate'?e.request:new Request(e.request,{cache:'no-cache'}));if(sirve(r,u)){const k=r.clone();e.waitUntil(c.put(llave,k).catch(()=>{}));return r}}catch(x){}const g=await c.match(llave);if(g)return g}return fetch(e.request)})())});
