'use strict';
/* Que se sienta una app y no una página: sin zoom, sin textos marcados, sin menús del navegador, a pantalla completa y con la pantalla encendida.
   Lo que una página no puede impedir (salir con el gesto de inicio) lo cierra «Fijar app» de Android. */
const Casa=(()=>{
const no=e=>e.preventDefault(),L='mi-piano-barra',mq=matchMedia('(display-mode: fullscreen),(display-mode: standalone)'),instalada=()=>mq.matches&&!document.fullscreenElement||navigator.standalone===true,tactil=matchMedia('(pointer: coarse)').matches;
const conf={capture:true,passive:false},escribe=t=>t&&t.closest&&t.closest('input');
/* menú de apretar largo, marcar, copiar, arrastrar */
for(const x of ['contextmenu','selectstart','dragstart','copy','cut'])addEventListener(x,no,conf);
/* zoom: pellizco, dos toques, rueda con Ctrl */
for(const x of ['gesturestart','gesturechange','dblclick'])addEventListener(x,no,conf);
addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},conf);
addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},conf);
/* atajos del navegador: zoom, buscar, imprimir, guardar, historial, marcadores. Volver a cargar sí se puede */
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&['+','-','=','0','f','g','p','s','u','h','j','o','d','a'].includes(k)||['f1','f3','f7'].includes(k)||e.altKey&&['arrowleft','arrowright'].includes(k)||!escribe(e.target)&&['/',"'"].includes(k))e.preventDefault()},conf);
/* pantalla completa: en la tableta, con el primer toque; en el PC, solo si papá la pide */
let papa=false;const completa=()=>{const d=document.documentElement;if(document.fullscreenElement||instalada()||!d.requestFullscreen)return;d.requestFullscreen({navigationUI:'hide'}).then(()=>{if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock().catch(()=>{});if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{})}).catch(()=>{})};
/* el botón Atrás no cierra ni cambia de página */
let trampa=false;const pon=()=>{if(trampa||window!==top)return;trampa=true;history.pushState({casa:1},'')};addEventListener('popstate',()=>{trampa=false;pon()});
/* que la pantalla no se apague mientras tocan el piano */
let luz=null;const despierta=async()=>{if(luz||document.visibilityState!=='visible'||!navigator.wakeLock)return;try{luz=await navigator.wakeLock.request('screen');luz.addEventListener('release',()=>luz=null)}catch(e){}};
document.addEventListener('visibilitychange',despierta);
addEventListener('pointerup',()=>{pon();despierta();if(tactil&&!papa)completa()},true);
/* la barra negra es para revisar: en la app instalada no sale, salvo que papá la pida */
const barra=()=>{let v=null;try{v=localStorage.getItem(L)}catch(e){}return v===null?!instalada():v==='1'};
const pinta=()=>{document.body.classList.toggle('sinbarra',!barra());dispatchEvent(new Event('resize'))};
const ponBarra=v=>{try{localStorage.setItem(L,v?'1':'0')}catch(e){}pinta()};
/* instalar */
let pide=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();pide=e});addEventListener('appinstalled',()=>{pide=null});
const instala=async()=>{if(!pide)return false;const p=pide;pide=null;await p.prompt();return(await p.userChoice).outcome==='accepted'};
if(location.protocol==='https:'&&location.pathname.startsWith('/pruebas/')&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{});
pinta();
/* si la ventana cambia de tamaño sin avisar (barra lateral, zoom), el dibujo se vuelve a centrar */
if(window.ResizeObserver)new ResizeObserver(()=>dispatchEvent(new Event('resize'))).observe(document.documentElement);
return{completa,instala,get puedeInstalar(){return!!pide},get instalada(){return instalada()},get barra(){return barra()},set barra(v){ponBarra(v)},set papa(v){papa=v}}})();

/* La carita del letrero. Se pinta en un lienzo con dibujos ya listos: cambiar el fondo por CSS dejaba el círculo vacío un instante y parpadeaba.
   Si el dibujo todavía no está, se queda el anterior; nunca queda vacío. */
const CARA=(()=>{const F=Math.max(1,Math.min(2,Math.min(innerWidth/1600,innerHeight/900)*devicePixelRatio)),L=Math.round(136*F),caras={};
function lista(f){if(caras[f])return caras[f];const c=caras[f]={ya:false,l:document.createElement('canvas'),al:null},i=new Image;c.l.width=c.l.height=L;i.onload=()=>{const t=f.startsWith('t-'),w=(t?182:452)*F,h=w*i.naturalHeight/i.naturalWidth,x=c.l.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,(L-w)/2,(L-h)*(t?.3:.05),w,h);c.ya=true;if(c.al)c.al()};i.src=ruta(`a/${f}.webp`);return c}
return(e,url)=>{const f=(url.match(/a\/([\w-]+)\.webp/)||[])[1];if(!f)return;
  const q=f.split('-')[0];for(const b of['cerrada','media','abierta'])for(const o of['','-ojos-cerrados'])lista(`${q}-${b}${o}`);
  let l=e.querySelector('canvas');if(!l){l=document.createElement('canvas');l.width=l.height=L;l.style.cssText='position:absolute;inset:0;width:100%;height:100%;border-radius:50%';e.appendChild(l)}
  const c=lista(f),pinta=()=>{if(e.cara!==f)return;e.style.backgroundImage='none';const x=l.getContext('2d');x.clearRect(0,0,L,L);x.drawImage(c.l,0,0)};e.cara=f;if(c.ya)pinta();else c.al=pinta}})();
