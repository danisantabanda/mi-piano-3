'use strict';
/* Más componentes de ejercicio, sobre los de ejercicios.js: las cinco velas (calentamiento), zonas del teclado, la estatua y Sansón.
   Sirven a cualquier clase: no dicen nada, la voz la pone la clase. */
(()=>{
const {$,S,now,hasta,dorm,cuando,programa,anim,ve,brilla,cual,turno,toca,abreFila,cierraFila,suelto,dedo,solo,son}=M;
/* dónde queda una tecla en la pantalla de 1600×900 */
const sitio=n=>{const e=$('#esc').getBoundingClientRect(),r=$('#kb').getBoundingClientRect(),z=e.width/1600,t=M.tec[n];return t?(r.left-e.left)/z+(parseFloat(t.style.left)+parseFloat(t.style.width)/2)/100*r.width/z:null};
/* ---------- las cinco velas: cada dedo enciende la suya. dedos={nota:dedo} ---------- */
const VELA='<svg viewBox="0 0 54 150"><ellipse cx="27" cy="142" rx="25" ry="7" fill="#c9971a" stroke="#6d4a10" stroke-width="2"/><path d="M13 72Q27 66 41 72V140H13Z" fill="#fbf1d6" stroke="#a98a55" stroke-width="2"/><path d="M13 74q5 16 6 4t7-2" fill="none" stroke="#e2cd9c" stroke-width="3" stroke-linecap="round"/><path d="M27 70V60" stroke="#3b2412" stroke-width="3"/><g class="fu"><circle cx="27" cy="38" r="38" fill="#ffce5a" opacity=".32"/><path d="M27 8C38 26 41 36 38 47C36 57 18 57 16 47C13 36 21 28 27 8Z" fill="#ffab2e"/><path d="M27 27C32 37 34 42 32 48C30 54 24 54 22 48C20 42 24 37 27 27Z" fill="#fff2b0"/></g><path class="hu" d="M27 54q-9-14 0-25t0-25" fill="none" stroke="#d9d3e6" stroke-width="5" stroke-linecap="round"/></svg>';
E.velas=(dedos,{y=498}={})=>{const V=Object.keys(dedos).map(Number).sort((a,b)=>a-b).map(()=>M.el($('#esc'),'suelto vela',VELA));let mapa=[];$('#esc').classList.add('velas');
  const pon=(d,salto)=>{mapa=Object.keys(d).map(Number).sort((a,b)=>a-b);V.forEach((v,i)=>{if(salto)v.style.transition='none';v.style.left=sitio(mapa[i])+'px';v.style.top=y-150+'px';if(salto){void v.offsetWidth;v.style.transition=''}});M.numeros(d)};pon(dedos,true);
  V.forEach((v,i)=>anim(v,[{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{d:.5,delay:i*90,fill:'both'}));
  S.alTocar=n=>{const i=mapa.indexOf(n);if(i<0)return;const v=V[i];if(!v.classList.contains('arde')){v.classList.add('arde');M.chispas(sitio(n),y-110,8,.4)}else anim(v.querySelector('.fu'),[{transform:'scale(1)'},{transform:'scale(1.28)'},{transform:'scale(1)'}],{d:.35,fill:'none'})};
  return{mueve:d=>pon(d),apaga:()=>V.forEach(v=>v.classList.remove('arde')),
    /* al final se soplan, una por una */
    async sopla(){S.alTocar=null;await dorm(.25);V.forEach((v,i)=>programa(now()+i*.13,()=>{v.classList.remove('arde');anim(v.querySelector('.hu'),[{opacity:0},{opacity:.8},{opacity:0,transform:'translateY(-22px)'}],{d:.9})}));await dorm(1.3);V.forEach(v=>ve(v,0,.4));await dorm(.4);V.forEach(v=>v.remove());$('#esc').classList.remove('velas');M.numeros()}}};
/* ---------- zonas: abajo ('b') o arriba ('a'). Vale cualquier tecla de la zona ---------- */
const ZONA={a:n=>n>=67,b:n=>n<62},blancas=n=>![1,3,6,8,10].includes(n%12);
const teclasZona=(z,d,h)=>Object.keys(M.tec).map(Number).filter(n=>blancas(n)&&n>=d&&n<=h);
E.zona=async(z,n,{ej,hab='arriba-abajo',luz=true,de,cada}={})=>{const D=de||(z==='a'?[72,84]:[48,59]),L=teclasZona(z,...D),f=abreFila({ej,tipo:'busca',hab,guia:luz?'tecla':'oido'}),pide=E.invita();let c=0,ult=now(),t0=now(),pista=luz,mal=0;const pon=()=>brilla(pista?L:-1);turno('nino');pon();if(!luz)cual(true);
  M.oir((k,t,v,fz)=>{if(c>=n)return;const ok=ZONA[z](k);f.nota('zona:'+z,k,{ok,luz:pista?1:0,fuerza:fz});ult=t;if(!ok){mal++;if(!pista){pista=true;cual(false);pon()}return}c++;cada&&cada(c,k,t);if(c>=n){brilla(-1);cual(false)}});
  solo(async()=>{for(let i=0;i<n;i++)await dedo(L[(i*2+1)%L.length],now()+.45,.35)});
  while(c<n){await cuando(()=>c>=n,.2);if(c>=n)break;const q=now()-ult;if(q>4.5&&!pista){pista=true;f.ayuda(1);cual(false);pon()}if(!c)await pide(now()-t0);else if(q>9){ult=now();await E.abreYa()}}
  M.oir(null);brilla(-1);cual(false);await suelto(1.2);turno(null);cierraFila();return{mal}};
/* ---------- la estatua: toca libre y, cuando sale el puño, se queda quieto. luz: lo que brilla en el silencio ---------- */
E.estatua=async(rondas,{ej,quieto=3,alCallar,alVolver}={})=>{let k=0;for(const n of rondas){const f=abreFila({ej:`${ej}-${++k}`,tipo:'libre',hab:'estatua',guia:'voz'}),pide=E.invita();let c=0,ult=now(),t0=now(),fase=0,mueve=0;turno('nino');cual(true);
  M.oir((x,t,v,fz)=>{ult=t;f.nota(null,x,{fuerza:fz});if(fase)mueve++;else c++});
  solo(async()=>{const q=[60,64,67,72,71,67,64,62];for(let i=0;i<n;i++)await dedo(q[(i+k)%8],now()+.16,.24)});
  while(c<n){await cuando(()=>c>=n,.2);if(!c)await pide(now()-t0);else if(now()-ult>7)break}
  /* sale el puño. Si algo suena, el silencio empieza otra vez, sin regaño y hasta dos veces */
  fase=1;cual(false);turno(null);await dorm(.12);let fin=now()+quieto;E.puno(quieto*3);alCallar&&alCallar();let v=mueve,rep=0;const base=now()+.8;while(now()<fin){await cuando(()=>mueve>v,Math.max(.05,fin-now()));if(mueve>v){v=mueve;if(ult>base&&rep<2){rep++;fin=ult+quieto}}}
  if(!rep)f.silencio();E.puno(0);alVolver&&alVolver();M.oir(null);await suelto(1);cierraFila();await dorm(.35)}};
/* ---------- Sansón: anda, se sienta, ladra, duerme y celebra. Mira a la derecha; con x menor, se voltea ---------- */
const SAN={sienta:[612,723],ladra:[602,714],anda1:[879,661],anda2:[823,665],duerme:[785,449],celebra:[592,830]};
E.sanson=({x=-300,y=860,s=.5,pose='sienta'}={})=>{const e=M.el($('#esc'),'suelto san','<div class="som"></div>'+Object.keys(SAN).map(k=>`<img src="${ruta(`a/san-${k}.webp`)}" alt="" data-k="${k}">`).join(''));$('#esc').insertBefore(e,$('#motas'));let X=x,E0=s,Y=y,flip=false,paso=0,n=0;
  const I={};e.querySelectorAll('img').forEach(i=>{const [w,h]=SAN[i.dataset.k];i.style.cssText=`width:${w}px;left:${-w/2}px;top:${-h}px`;I[i.dataset.k]=i});
  const pinta=k=>{for(const q in I)I[q].classList.toggle('on',q===k)},lugar=()=>`translate(${X}px,${Y}px) scale(${flip?-E0:E0},${E0})`;e.style.transform=lugar();pinta(pose);
  const api={e,get x(){return X},pose:k=>{n++;pinta(k)},mira:izq=>{flip=izq;e.style.transform=lugar()},
    /* un paso: cambia de pata y avanza dx */paso(dx,d=.3){n++;paso++;pinta(paso%2?'anda1':'anda2');if(dx)flip=dx<0;const a=lugar();X+=dx;const m=lugar();anim(e,[{transform:a},{transform:m}],{d,easing:'linear'})},
    async anda(x2,{d=1.6,cada=.24}={}){const v=++n,dx=x2-X,t0=now();flip=dx<0;const a=lugar();X=x2;anim(e,[{transform:a},{transform:lugar()}],{d,easing:'linear'});for(let t=0;t<d;t+=cada)programa(t0+t,()=>{if(n===v){paso++;pinta(paso%2?'anda1':'anda2')}});await dorm(d);if(n===v)pinta('sienta')},
    salta(){anim(e,[{translate:'0 0'},{translate:'0 -46px'},{translate:'0 0'}],{d:.42,fill:'none',easing:'ease-out'})},ve:(o,d=.5)=>ve(e,o,d)};return api};
/* sus sonidos: voces/pisada.mp3 y voces/guau.mp3 */
E.pisada=(t,v=.8)=>son('pisada','fx',t,v);
E.ladra=t=>son('guau','fx',t,.9);
/* ---------- el final de cada Preludio: la hoja suelta de David, con su dibujo, y la cinta que la guarda ---------- */
const hoja=(dibujo,tit)=>`<svg viewBox="0 0 560 720" width="560" height="720"><defs><linearGradient id="pg" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf4d8"/><stop offset="1" stop-color="#ecd9a6"/></linearGradient></defs><path d="M14 22L120 12L260 20L420 10L546 20L552 180L544 380L552 560L542 706L380 700L220 710L90 702L16 708L22 540L10 340L20 160Z" fill="url(#pg)" stroke="#8a5a1c" stroke-width="7" stroke-linejoin="round"/><rect x="48" y="50" width="464" height="620" rx="12" fill="none" stroke="#c9971a" stroke-width="4"/><g stroke="#c9971a" stroke-width="3" fill="none"><path d="M48 96Q94 96 94 50M466 50Q466 96 512 96M48 624Q94 624 94 670M466 670Q466 624 512 624"/></g><text x="280" y="140" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="62" fill="#3b2412">David</text><g transform="translate(280 168)" stroke="#a3283c" stroke-width="3" fill="none"><path d="M-120 0C-80 -14 -50 14 -16 0M120 0C80 -14 50 14 16 0"/></g>${dibujo}<text x="280" y="646" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#6b4a22">${tit}</text></svg>`;
const CINTA='<svg viewBox="0 0 560 720" width="560" height="720" style="position:absolute;left:0;top:0;overflow:visible"><g stroke="#5c1218" stroke-width="5" stroke-linejoin="round" transform="translate(0 118)"><path d="M4 338H556V382H4Z" fill="#c8323a"/><path d="M4 350H556" stroke="#e8707a" stroke-width="3"/><path d="M280 360C212 286 138 312 164 354C178 384 236 380 280 360ZM280 360C348 286 422 312 396 354C382 384 324 380 280 360Z" fill="#d9434a"/><path d="M272 366L196 424L228 424L238 446L292 372ZM288 366L364 424L332 424L322 446L268 372Z" fill="#b3262e"/><circle cx="280" cy="360" r="22" fill="#e2555b"/></g></svg>';
E.hojaSuelta=async(dibujo,tit,voz)=>{M.teclas(false);M.rango(60,72);const h=M.el($('#esc'),'suelto',hoja(dibujo,tit)),T=(y,r,s)=>`translateY(${y}px) rotate(${r}deg) scale(${s})`;h.style.cssText='left:520px;top:24px;width:560px;height:720px;transform-origin:50% 50%;filter:drop-shadow(0 18px 22px rgba(50,20,0,.45));opacity:0';anim(h,[{opacity:0,transform:T(120,-7,.86)},{opacity:1,transform:T(-14,-1.5,.86)}],{d:1.1});await dorm(1);anim(h,[{transform:T(-14,-1.5,.86)},{transform:T(-92,-1.5,.7)}],{d:.8});M.teclas(true,'medio');await M.dice(voz,0);await E.libres(1,{ej:'guarda',hab:null});M.teclas(false);
  const c=M.el(h,'',CINTA);c.style.cssText='position:absolute;inset:0';anim(c,[{opacity:0,transform:'scale(1.5)'},{opacity:1,transform:'scale(1)'}],{d:.6,easing:'cubic-bezier(.3,1.3,.5,1)'});son('pagina','fx',0,.5);M.campanitas(now()+.45);anim(h,[{transform:T(-92,-1.5,.7)},{transform:T(40,0,.92)}],{d:.9});await dorm(.9);M.chispas(800,440,50);await dorm(.7)};
/* ---------- una pieza a turnos: el maestro la toca con su acompañamiento y espera las notas del niño. mias=[[i0,i1],…] ---------- */
E.turnos=async(mias,{ej,b=.6,min=.45,max=.8,luz='todas',hoja=false,alCompas}={})=>{let i=0,ult=0;const antes=S.alTocar,L=E.mel,cuenta=(a,z,at)=>{if(alCompas)for(let q=Math.ceil(L[a][1]);q<(z<L.length?L[z][1]:L[a][1]);q++)programa(at+(q-L[a][1])*b,t=>alCompas(q,t))};let k=0;
  for(const [a,z] of mias){if(a>i){turno('maestro');const at=Math.max(now()+.1,ult?ult+b:0);cuenta(i,a,at);await hasta(E.trozo(i,a,b,{at,hoja})-.1)}S.alTocar=()=>{ult=now()};const r=await E.cancion(a,z,{ej:`${ej}-${++k}`,tipo:'duo',b0:b,luz,hoja,cierra:false});if(z-a>1)b=Math.max(min,Math.min(max,r));i=z}
  if(i<L.length){turno('maestro');const at=Math.max(now()+.1,ult+b);cuenta(i,L.length,at);await hasta(E.trozo(i,L.length,b,{at,hoja}))}S.alTocar=antes;turno(null);return b};
E.sitio=sitio;
})();
