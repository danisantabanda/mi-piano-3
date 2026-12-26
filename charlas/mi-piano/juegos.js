'use strict';
/* Más componentes de ejercicio, sobre los de ejercicios.js: las cinco velas (calentamiento), zonas del teclado, la estatua y Sansón.
   Sirven a cualquier clase: no dicen nada, la voz la pone la clase. */
(()=>{
const {$,S,now,hasta,dorm,cuando,programa,anim,ve,brilla,cual,turno,toca,abreFila,cierraFila,suelto,dedo,solo,son,dice}=M;
/* dónde queda una tecla en la pantalla de 1600×900 */
const sitio=n=>{const e=$('#esc').getBoundingClientRect(),r=$('#kb').getBoundingClientRect(),z=e.width/1600,t=M.tec[n];return t?(r.left-e.left)/z+(parseFloat(t.style.left)+parseFloat(t.style.width)/2)/100*r.width/z:null};
/* ---------- las cinco velas: cada dedo enciende la suya. dedos={nota:dedo} ---------- */
const VELA='<svg viewBox="0 0 54 150"><ellipse cx="27" cy="142" rx="25" ry="7" fill="#c9971a" stroke="#6d4a10" stroke-width="2"/><path d="M13 72Q27 66 41 72V140H13Z" fill="#fbf1d6" stroke="#a98a55" stroke-width="2"/><path d="M13 74q5 16 6 4t7-2" fill="none" stroke="#e2cd9c" stroke-width="3" stroke-linecap="round"/><path d="M27 70V60" stroke="#3b2412" stroke-width="3"/><g class="fu"><circle cx="27" cy="38" r="38" fill="#ffce5a" opacity=".32"/><path d="M27 8C38 26 41 36 38 47C36 57 18 57 16 47C13 36 21 28 27 8Z" fill="#ffab2e"/><path d="M27 27C32 37 34 42 32 48C30 54 24 54 22 48C20 42 24 37 27 27Z" fill="#fff2b0"/></g><path class="hu" d="M27 54q-9-14 0-25t0-25" fill="none" stroke="#d9d3e6" stroke-width="5" stroke-linecap="round"/></svg>';
/* numeros=false: en los Preludios los dedos todavía no tienen número */
E.velas=(dedos,{y=498,numeros=true}={})=>{const V=Object.keys(dedos).map(()=>M.el($('#esc'),'suelto vela',VELA));let mapa=[];$('#esc').classList.add('velas');
  const pon=(d,salto)=>{mapa=Object.keys(d).map(Number).sort((a,b)=>a-b);while(V.length<mapa.length){const v=M.el($('#esc'),'suelto vela',VELA);v.style.opacity=0;V.push(v);ve(v,1,.5)}V.forEach((v,i)=>{if(i>=mapa.length){ve(v,0,.3);return}if(salto)v.style.transition='none';v.style.left=sitio(mapa[i])+'px';v.style.top=y-150+'px';if(salto){void v.offsetWidth;v.style.transition=''}});if(numeros)M.numeros(d)};pon(dedos,true);
  V.forEach((v,i)=>anim(v,[{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{d:.5,delay:i*90,fill:'both'}));
  S.alTocar=n=>{const i=mapa.indexOf(n);if(i<0)return;const v=V[i];if(!v.classList.contains('arde')){v.classList.add('arde');M.chispas(sitio(n),y-110,8,.4)}else anim(v.querySelector('.fu'),[{transform:'scale(1)'},{transform:'scale(1.28)'},{transform:'scale(1)'}],{d:.35,fill:'none'})};
  const apaga=()=>V.forEach(v=>v.classList.remove('arde'));
  /* al cambiar de octava o de mano se apagan, para volver a encenderlas tocando */
  return{mueve:d=>{apaga();pon(d)},apaga,
    /* al final se soplan, una por una */
    async sopla(){S.alTocar=null;await dorm(.25);V.forEach((v,i)=>programa(now()+i*.13,()=>{v.classList.remove('arde');anim(v.querySelector('.hu'),[{opacity:0},{opacity:.8},{opacity:0,transform:'translateY(-22px)'}],{d:.9})}));await dorm(1.3);V.forEach(v=>ve(v,0,.4));await dorm(.4);V.forEach(v=>v.remove());$('#esc').classList.remove('velas');M.numeros()}}};
/* ---------- zonas: abajo ('b') o arriba ('a'). Vale cualquier tecla de la zona ---------- */
const ZONA={a:n=>n>=67,b:n=>n<62},blancas=n=>![1,3,6,8,10].includes(n%12);
const teclasZona=(z,d,h)=>Object.keys(M.tec).map(Number).filter(n=>blancas(n)&&n>=d&&n<=h);
E.zona=async(z,n,{ej,hab='arriba-abajo',luz=true,guia,de,cada}={})=>{const D=de||(z==='a'?[72,84]:[48,59]),L=teclasZona(z,...D),f=abreFila({ej,tipo:'busca',hab,guia:guia||(luz?'tecla':'oido')}),pide=E.invita();let c=0,ult=now(),t0=now(),pista=luz,mal=0;const pon=()=>brilla(pista?L:-1);turno('nino');pon();if(!luz)cual(true);
  M.oirYa((k,t,v,fz)=>{if(c>=n)return;const ok=ZONA[z](k);f.nota('zona:'+z,k,{ok,luz:pista?1:0,fuerza:fz});ult=t;if(!ok){mal++;if(!pista){pista=true;cual(false);pon()}return}c++;cada&&cada(c,k,t);if(c>=n){brilla(-1);cual(false)}});
  solo(async()=>{for(let i=0;i<n;i++)await dedo(L[(i*2+1)%L.length],now()+.45,.35)});
  while(c<n){await cuando(()=>c>=n,.2);if(c>=n)break;const q=now()-ult;if(q>4.5&&!pista){pista=true;f.ayuda(1);cual(false);pon()}if(!c)await pide(now()-t0);else if(q>9){ult=now();await E.abreYa()}}
  M.oir(null);brilla(-1);cual(false);turno(null);await suelto(1.2);cierraFila();return{mal}};
/* ---------- la estatua: toca libre y, cuando sale el puño, se queda quieto. luz: lo que brilla en el silencio ---------- */
E.estatua=async(rondas,{ej,quieto=3,alCallar,alVolver,puno=true}={})=>{let k=0;for(const n of rondas){const f=abreFila({ej:`${ej}-${++k}`,tipo:'libre',hab:'estatua',guia:'voz'}),pide=E.invita();let c=0,ult=now(),t0=now(),fase=0,mueve=0;turno('nino');cual(true);
  M.oirYa((x,t,v,fz)=>{ult=t;f.nota(null,x,{fuerza:fz});if(fase)mueve++;else c++});
  solo(async()=>{const q=[60,64,67,72,71,67,64,62];for(let i=0;i<n;i++)await dedo(q[(i+k)%8],now()+.16,.24)});
  while(c<n){await cuando(()=>c>=n,.2);if(!c)await pide(now()-t0);else if(now()-ult>7)break}
  /* sale el puño. Si algo suena, el silencio empieza otra vez, sin regaño y hasta dos veces */
  fase=1;cual(false);turno(null);await dorm(.12);let fin=now()+quieto;puno&&E.puno(quieto*3);alCallar&&alCallar();let v=mueve,rep=0;const base=now()+.8;while(now()<fin){await cuando(()=>mueve>v,Math.max(.05,fin-now()));if(mueve>v){v=mueve;if(ult>base&&rep<2){rep++;fin=ult+quieto}}}
  if(!rep)f.silencio();puno&&E.puno(0);alVolver&&alVolver();M.oir(null);await suelto(1);cierraFila();await dorm(.35)}};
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
const hoja=(dibujo,tit)=>`<svg viewBox="0 0 560 720" width="560" height="720"><defs><linearGradient id="pg" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf4d8"/><stop offset="1" stop-color="#ecd9a6"/></linearGradient></defs><path d="M14 22L120 12L260 20L420 10L546 20L552 180L544 380L552 560L542 706L380 700L220 710L90 702L16 708L22 540L10 340L20 160Z" fill="url(#pg)" stroke="#8a5a1c" stroke-width="7" stroke-linejoin="round"/><rect x="48" y="50" width="464" height="620" rx="12" fill="none" stroke="#c9971a" stroke-width="4"/><g stroke="#c9971a" stroke-width="3" fill="none"><path d="M48 96Q94 96 94 50M466 50Q466 96 512 96M48 624Q94 624 94 670M466 670Q466 624 512 624"/></g><text x="280" y="140" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="62" fill="#3b2412">${E.nombre()}</text><g transform="translate(280 168)" stroke="#a3283c" stroke-width="3" fill="none"><path d="M-120 0C-80 -14 -50 14 -16 0M120 0C80 -14 50 14 16 0"/></g>${dibujo}<text x="280" y="646" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#6b4a22">${tit}</text></svg>`;
const CINTA='<svg viewBox="0 0 560 720" width="560" height="720" style="position:absolute;left:0;top:0;overflow:visible"><g stroke="#5c1218" stroke-width="5" stroke-linejoin="round" transform="translate(0 118)"><path d="M4 338H556V382H4Z" fill="#c8323a"/><path d="M4 350H556" stroke="#e8707a" stroke-width="3"/><path d="M280 360C212 286 138 312 164 354C178 384 236 380 280 360ZM280 360C348 286 422 312 396 354C382 384 324 380 280 360Z" fill="#d9434a"/><path d="M272 366L196 424L228 424L238 446L292 372ZM288 366L364 424L332 424L322 446L268 372Z" fill="#b3262e"/><circle cx="280" cy="360" r="22" fill="#e2555b"/></g></svg>';
E.hojaSuelta=async(dibujo,tit,voz)=>{M.teclas(false);M.rango(60,72);const h=M.el($('#esc'),'suelto',hoja(dibujo,tit)),T=(y,r,s)=>`translateY(${y}px) rotate(${r}deg) scale(${s})`;h.style.cssText='left:520px;top:24px;width:560px;height:720px;transform-origin:50% 50%;filter:drop-shadow(0 18px 22px rgba(50,20,0,.45));opacity:0';anim(h,[{opacity:0,transform:T(120,-7,.86)},{opacity:1,transform:T(-14,-1.5,.86)}],{d:1.1});await dorm(1);anim(h,[{transform:T(-14,-1.5,.86)},{transform:T(-92,-1.5,.7)}],{d:.8});M.teclas(true,'medio');await M.dice(voz,0);await E.libres(1,{ej:'guarda',hab:null});M.teclas(false);
  const c=M.el(h,'',CINTA);c.style.cssText='position:absolute;inset:0';anim(c,[{opacity:0,transform:'scale(1.5)'},{opacity:1,transform:'scale(1)'}],{d:.6,easing:'cubic-bezier(.3,1.3,.5,1)'});son('pagina','fx',0,.5);M.campanitas(now()+.45);anim(h,[{transform:T(-92,-1.5,.7)},{transform:T(40,0,.92)}],{d:.9});await dorm(.9);M.chispas(800,440,50);await dorm(.7)};
/* ---------- una pieza a turnos: el maestro la toca con su acompañamiento y espera las notas del niño. mias=[[i0,i1],…] ---------- */
E.turnos=async(mias,{ej,b=.6,min=.45,max=.8,luz='todas',hoja=false,alCompas}={})=>{let i=0,ult=0;const antes=S.alTocar,L=E.mel,cuenta=(a,z,at)=>{if(alCompas)for(let q=Math.ceil(L[a][1]);q<(z<L.length?L[z][1]:L[a][1]);q++)programa(at+(q-L[a][1])*b,t=>alCompas(q,t))};let k=0;
  for(const [a,z] of mias){if(a>i){turno('maestro');const at=Math.max(now()+.1,ult?ult+b:0);cuenta(i,a,at);await hasta(E.trozo(i,a,b,{at,hoja})-.1)}S.alTocar=()=>{ult=now()};const r=await E.cancion(a,z,{ej:`${ej}-${++k}`,tipo:'duo',b0:b,luz,hoja,cierra:false});if(z-a>1)b=Math.max(min,Math.min(max,r));i=z}
  if(i<L.length){turno('maestro');const at=Math.max(now()+.1,ult+b);cuenta(i,L.length,at);await hasta(E.trozo(i,L.length,b,{at,hoja}))}S.alTocar=antes;turno(null);return b};
E.sitio=sitio;
/* la salida del niño lento: si ya va por este minuto, la clase se salta las vueltas de refuerzo. Nunca lo que toca solo, la canción ni el cierre */
/* ---------- piezas que se repiten en las clases (desde la 1.6) ---------- */
/* lo que toda clase usa: posiciones, dedos y cuentas */
E.comun=(()=>{const CERCA={s:1.24,y:1180},MZ={s:1.06,y:1090};return{CERCA,MZ,DOS:{b:{x:440,...CERCA},m:{x:1190,...MZ}},n2:k=>S.quien==='david'?k+'-d':k+'-s',L1:s=>s.map(n=>Array.isArray(n)?n:[n,1]),D:[60,62,64,65,67,65,64,62,60],SAL:[60,64,67,64,60],DER:{60:1,62:2,64:3,65:4,67:5},IZQ:{48:5,50:4,52:3,53:2,55:1},mas:(o,k)=>Object.fromEntries(Object.entries(o).map(([n,d])=>[+n+k,d])),sube:(s,k)=>s.map(n=>n+k),F:(o,a,z)=>o.mel.slice(a,z).map(([n,,d])=>[n,d]),papelDe(o){E.obra(o);E.partitura();E.limpiaPartitura();E.pagina(0)},
  /* un escenario con Bach detrás del teclado (o del papel, con x:170) */lugar:n=>(o={},d=.9)=>{M.fondo(n,d);M.gente({b:{x:470,s:.74,y:800,...o}},d)},solos:(n,d=.9)=>{M.fondo(n,d);M.gente({},d)},FOTOS:['sarah-puno','david-puno','banco',...['sarah','david'].flatMap(q=>[...[0,1,2,3,4].map(i=>`${q}-e${i}`),q+'-mano'])]}})();
/* leer: primero la muestra y luego solo. L=lista de compases; numeros mientras se aprende */
E.leer=async(L,{ej,hab='lectura',numeros=E.comun.DER,salta=()=>false}={})=>{M.numeros(numeros);for(let i=0;i<L.length;i++){if(salta(i))continue;E.frase(L[i],{k:ej+i});await dorm(.45);if(!i)await dice('H-leer',0);await E.eco(L[i],{ej:`${ej}-${i+1}a`,hab,T:.7,luz:true,largo:true,marca:E.marca});L[i].forEach((_,k)=>E.marca(k,''));await dorm(.2);await dice(i?'H-otravez':'D-lee',0);await E.sigue(L[i],{ej:`${ej}-${i+1}b`,hab,luz:'no',guia:'partitura',marca:E.marca,ayuda:[3,5.5]});await dorm(.3)}M.numeros()};
/* a primera vista, sin haberlas oído */
E.vista=async(L,{ej,hab='lectura',voz='S-lee'}={})=>{M.numeros();for(const [k,q] of L.entries()){E.frase(q,{k:ej+k});await dorm(.45);if(!k&&voz)await dice(voz,0);await E.comprueba(q,{ej:`${ej}-${k+1}`,hab,marca:E.marca});await dorm(.3)}};
/* las mismas, con Tic y con luz */
E.leerTic=async(L,{ej,per=.86}={})=>{M.volar(1500,120,.62,1.1);for(const [k,q] of L.entries()){E.frase(q,{k:ej+k});await dorm(.3);if(!k)await dice('H-azul',0);await E.fraseTic(q,per,{ej:`${ej}-${k+1}`,luz:'todas',marca:E.marca})}M.volar(1750,60,.6,1)};
/* pregunta y respuesta, y al revés. P y R: listas de compases */
E.pregunta=async(P,R,{ej='',T=.64,quien=['S-pregunta','S-alreves']}={})=>{const di=async s=>{turno('maestro');let t=now()+.15;for(const [n,d] of s){toca(n,t,d*T*.95,.82);t+=d*T}await hasta(t);turno(null)};await dice(quien[0],.1);for(let k=0;k<P.length;k++){await di(P[k]);await E.sigue(R[k],{ej:`${ej}respuesta-${k+1}`,hab:'pregunta-respuesta'});await dorm(.3)}await dice(quien[1],.05);for(let k=0;k<P.length;k++){await E.sigue(P[k],{ej:`${ej}pregunta-${k+1}`,hab:'pregunta-respuesta'});await dorm(.1);await di(R[k]);await dorm(.3)}};
/* de oído: las teclas del maestro no se encienden */
E.deOido=async(s,{ej,hab='oido',T=.6}={})=>{turno('maestro');let t=now()+.2;for(const [n,d] of s){toca(n,t,d*T*.95,.85,false);t+=d*T}await hasta(t+.1);return E.eco(s,{ej,hab,T,muestra:false})};
/* el aplauso del final de una canción */
E.aplauso=async(gestos,antes)=>{M.gente(gestos,.7);if(S.tocadas>antes||S.mirar){M.K.pose='celebra';const ap=son('aplauso','voz',0,3);son('yuju','voz',now()+.25,.7);await dorm(1.6);await dice(E.comun.n2('bravo'),.2);await dorm(.6);ap.g.gain.setTargetAtTime(0,now(),.7)}M.K.pose=null};
/* «Yo digo una, y tú la tocas»: por el nombre, sin luz. La que no salió vuelve al final, máximo dos */
const PIDE={60:'G-pdo',62:'G-pre',64:'G-pmi',65:'P-tfa',67:'P-tsol',69:'T-tla'},DICE={60:'H-do',62:'H-re',64:'H-mi',65:'P-nfa',67:'P-nsol',69:'T-nla'};
E.nombres=async(lista,ej)=>{let i=0;const N=[...lista];for(const n of N){await dice(i?DICE[n]:PIDE[n],0);const r=await E.sigue([n],{ej:`${ej}-${++i}`,hab:'nota-'+E.nom(n).toLowerCase(),guia:'voz',luz:'no',ayuda:[4,7]});if(!S.mirar&&!r.todo&&N.length<lista.length+2)N.push(n);await dorm(.12)}};
/* la cámara entra por una luz en (x,y) y sale en otro lugar */
E.porLaLuz=async(x,y,lugar)=>{const l=M.el($('#esc'),'suelto');l.style.cssText='inset:0;opacity:0;z-index:2;background:radial-gradient(circle at 50% 50%,#fffbe9 0,#ffe9ac 45%,rgba(255,214,120,.75) 100%)';M.cam(x,y,3.4,1.3);anim(l,[{opacity:0},{opacity:1}],{d:.9,delay:400,easing:'ease-in',fill:'forwards'});await dorm(1.35);M.fondo(lugar,.05);M.cam(800,450,1);await dorm(.12);anim(l,[{opacity:1},{opacity:0}],{d:1.1,fill:'forwards'});await dorm(1);l.remove()};
/* un lucero en (x,y): fuerza de 0 a 1. crece(fuerza,segundos), quita(segundos) */
E.lucero=(x,y,f=.3,z=1)=>{const l=M.el($('#esc'),'suelto','<svg viewBox="-100 -100 200 200" width="100%" height="100%"><defs><radialGradient id="luz"><stop offset="0" stop-color="#fffdf0"/><stop offset=".22" stop-color="#ffe9a0" stop-opacity=".85"/><stop offset=".55" stop-color="#ffcf5a" stop-opacity=".28"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient></defs><circle r="98" fill="url(#luz)"/><path d="M0-62L9-13L38-38L13-9L62 0L13 9L38 38L9 13L0 62L-9 13L-38 38L-13 9L-62 0L-13-9L-38-38L-9-13Z" fill="#fffbe6"/></svg>');
  l.style.cssText=`left:${x}px;top:${y}px;width:420px;height:420px;margin:-210px;opacity:0;z-index:1;pointer-events:none;transform:scale(.1)`;let a=0,g=.1;const pon=(f,d=1.2)=>{const b=Math.min(1,.35+f*.65),k=(.18+f*.82)*z;anim(l,[{opacity:a,transform:`scale(${g})`},{opacity:b,transform:`scale(${k})`}],{d});a=b;g=k};pon(f);return{el:l,crece:pon,quita(d=1){ve(l,0,d);programa(now()+d+.1,()=>l.remove())}}};
/* el cuaderno del final: la página de hoy a la izquierda y su título a la derecha. sube() deja sitio al teclado; cierra() lo cierra y se va */
E.cuadernoFin=async({tit,izq='',der=''})=>{M.teclas(false);M.gente({},.8);M.volar(1750,-100,.6,1.2);M.fondo('mesa',1);M.cam(800,450,1);M.padEntra('pad-vela',.11);const c=M.el($('#esc'),'suelto','<img src="a/abierto.webp" alt="" style="position:absolute;inset:0;width:1600px;height:900px"><img src="a/cerrado.webp" alt="" style="position:absolute;inset:0;width:1600px;height:900px;opacity:0">');c.style.cssText='inset:0;opacity:0;transform-origin:50% 40%;z-index:0';$('#esc').insertBefore(c,$('#sol'));
  c.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 1600 900" style="position:absolute;inset:0;width:1600px;height:900px">${izq}${tit.map((t,i)=>`<text x="1077" y="${268+i*54}" font-family="Georgia,serif" font-style="italic" font-weight="700" fill="#3b2412" text-anchor="middle" font-size="46">${t}</text>`).join('')}${der}${E.ORLA(1077,560)}</svg>`);anim(c,[{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{d:1.1});await dorm(1.2);
  return{c,sube(){anim(c,[{transform:'none'},{transform:'translateY(-110px) scale(.76)'}],{d:.9})},async cierra(){anim('#sol',[{opacity:0,transform:'scale(.3)'},{opacity:.7,transform:'scale(.8)'}],{d:1.4});await dorm(.8);M.teclas(false);const [a,z]=c.children;c.lastElementChild.style.transition='opacity .35s';c.lastElementChild.style.opacity=0;son('pagina','fx',0,.45);anim(a,[{opacity:1,transform:'scaleX(1)'},{opacity:0,transform:'scaleX(.5)'}],{d:.7});anim(z,[{opacity:0,transform:'scaleX(1.5)'},{opacity:1,transform:'none'}],{d:.7,delay:250,fill:'both'});ve('#sol',0,1.8);
    anim(c,[{transform:'translateY(-110px) scale(.76)'},{transform:'translateY(20px) scale(.95)'}],{d:1});await dorm(1.3);M.chispas(800,440,44);await dorm(.6);ve(c,0,.8)}}};
E.tarde=min=>!S.mirar&&now()-S.ini>min*60;
/* el nombre escrito en la pantalla sale de aquí y de ningún otro lado */
E.nombre=()=>S.quien==='david'?'David':'Sarah';
/* ---------- grupos de teclas negras: de a dos o de a tres. Sirven todas las del grupo, en cualquier orden ---------- */
const GRUPO=n=>{const c=n%12,b=n-c;return c===1||c===3?[b+1,b+3]:[6,8,10].includes(c)?[b+6,b+8,b+10]:null};
E.gruposDe=k=>Object.keys(M.tec).map(Number).filter(n=>n%12===(k===2?1:6)).map(GRUPO).filter(g=>g.every(n=>M.tec[n]));
/* avisa: {abajo,arriba}, dos voces; si toca un grupo que sí es de ese tamaño pero en otra parte, se le dice hacia dónde ir (Daniel, 25-dic: antes no pasaba nada) */
E.grupo=async(k,{ej,hab='grupo-'+k,luz=true,guia,de,cada,avisa}={})=>{let dicho=-9;const lejos=n=>{if(!avisa||!de||now()-dicho<4||n>=de[0]&&n<=de[de.length-1])return;dicho=now();ult=now();dice(n>de[0]?avisa.abajo:avisa.arriba,0).catch(()=>{})};const L=de?[de]:E.gruposDe(k),f=abreFila({ej,tipo:'busca',hab,guia:guia||(luz?'tecla':'oido')}),pide=E.invita();let g=null,c=0,ult=now(),t0=now(),pista=luz,mal=0;const kbd=(M.tec[61]||M.tec[49]).parentNode;kbd.classList.add('negras');const ya=new Set;
  const pon=()=>brilla(g?g.filter(n=>!ya.has(n)):pista?L.flat():-1);turno('nino');pon();if(!luz)cual(true);
  M.oirYa((n,t,v,fz)=>{if(c>=k||ya.has(n))return;ult=t;const G=GRUPO(n),ok=!!G&&G.length===k&&(g?g.includes(n):L.some(x=>x.includes(n)));f.nota('grupo:'+k,n,{ok,luz:pista?1:0,fuerza:fz});
    if(!ok){lejos(n);if(++mal>1&&!pista){pista=true;f.ayuda(1);cual(false)}pon();return}if(!g){g=G;cual(false)}ya.add(n);c++;pon();cada&&cada(c,n,t);if(c>=k)brilla(-1)});
  solo(async()=>{const G=L[(S.vezLibre++)%L.length];for(const n of G)await dedo(n,now()+.4,.32)});
  while(c<k){await cuando(()=>c>=k,.2);if(c>=k)break;const q=now()-ult;if(q>4.5&&!pista){pista=true;f.ayuda(1);cual(false);pon()}if(!c)await pide(now()-t0);else if(q>9){ult=now();await E.abreYa()}}
  M.oir(null);brilla(-1);cual(false);kbd.classList.remove('negras');turno(null);await suelto(1.2);cierraFila();return{mal}};
/* ---------- el tren: una locomotora y sus vagones. x es el centro de la locomotora; los vagones van a la izquierda ---------- */
E.tren=({x=-400,y=632,s=.5}={})=>{const e=M.el($('#esc'),'suelto tren',`<div class="som"></div><img class="loco" src="${ruta('a/tren-loco.webp')}" alt="">`);$('#esc').insertBefore(e,$('#motas'));let X=x,V=[];const lugar=()=>`translate(${X}px,${y}px) scale(${s})`;e.style.transform=lugar();
  const mueve=(m,d,facil='linear')=>{const a=lugar();X=m;anim(e,[{transform:a},{transform:lugar()}],{d,easing:facil})};
  const api={e,get x(){return X},get n(){return V.length},
    humo(n=1){for(let i=0;i<n;i++)programa(now()+i*.16,()=>{const h=M.el(e,'humo');anim(h,[{transform:'translate(0,0) scale(.35)',opacity:.95},{transform:`translate(${-60-Math.random()*50}px,${-130-Math.random()*50}px) scale(1.5)`,opacity:0}],{d:1.3,easing:'ease-out'});setTimeout(()=>h.remove(),1500)})},
    silba(at=now(),v=.55){son('silbato','fx',at,v);programa(at,()=>api.humo(4))},
    vapor(at=now(),v=.5){son('vapor','fx',at,v);programa(at,()=>api.humo())},
    ve:(o,d=.5)=>ve(e,o,d),
    async llega(x2,d=2.4){for(let t=0;t<d-.2;t+=.42)api.vapor(now()+t,.35);mueve(x2,d,'cubic-bezier(.2,.6,.3,1)');await dorm(d)},
    /* un tirón: avanza dx y suelta vapor */tira(dx,d=.4,v=.4){mueve(X+dx,d,'cubic-bezier(.3,.6,.4,1)');api.vapor(now(),v)},
    async sale(d=2.2){for(let t=0;t<d;t+=.3)api.vapor(now()+t,.35);mueve(2700,d,'cubic-bezier(.6,0,.9,.6)');await dorm(d)},
    engancha(){const i=V.length,v=new Image;v.className='vagon';v.alt='';v.src=ruta('a/tren-vagon.webp');v.style.left=-320-500*(i+1)+'px';e.appendChild(v);V.push(v);anim(v,[{transform:'translateX(-260px)',opacity:0},{transform:'translateX(14px)',opacity:1,offset:.75},{transform:'none',opacity:1}],{d:.38,easing:'ease-out'})},
    /* los vagones se sueltan y quedan atrás */suelta(){V.forEach(v=>{anim(v,[{transform:'none',opacity:1},{transform:'translateX(-420px)',opacity:0}],{d:.5});setTimeout(()=>v.remove(),600)});V=[]},
    menea(d=.4){e.querySelectorAll('img').forEach((q,i)=>anim(q,[{translate:'0 0'},{translate:'0 -9px'},{translate:'0 0'}],{d,delay:i*30,fill:'none'}))}};return api};
/* ---------- el semáforo de la vía: verde toca, rojo para ---------- */
E.semaforo=({x=1330,y=150}={})=>{const e=M.el($('#esc'),'suelto',`<svg viewBox="0 0 190 480" width="190" height="480"><path d="M86 250H104V470H86Z" fill="#3b2412"/><path d="M50 470H140" stroke="#3b2412" stroke-width="16" stroke-linecap="round"/><rect x="22" y="14" width="146" height="262" rx="36" fill="#2b2140" stroke="#c9971a" stroke-width="8"/><circle class="ro" cx="95" cy="84" r="50" fill="#5b2028" stroke="#120d1c" stroke-width="5"/><circle class="ve" cx="95" cy="204" r="50" fill="#1f4a2c" stroke="#120d1c" stroke-width="5"/></svg>`);e.style.cssText=`left:${x}px;top:${y}px;width:190px;height:480px`;anim(e,[{opacity:0,transform:'translateY(60px)'},{opacity:1,transform:'none'}],{d:.6});
  const q=c=>e.querySelector(c),luz=v=>{const a=q('.ro'),b=q('.ve');a.style.fill=v==='rojo'?'#ff4a4a':'#5b2028';b.style.fill=v==='verde'?'#4fdc74':'#1f4a2c';a.style.filter=v==='rojo'?'drop-shadow(0 0 22px #ff5a5a)':'';b.style.filter=v==='verde'?'drop-shadow(0 0 22px #57e67c)':''};
  return{verde:()=>luz('verde'),rojo:()=>luz('rojo'),apaga:()=>luz(),async quita(){ve(e,0,.4);await dorm(.4);e.remove()}}};
/* ---------- fuerte y suave. k: 's' (pluma) o 'f' (tambor). Vale cualquier tecla. Sin piano que mida la fuerza, todo vale; al tercer intento, también ---------- */
const FUERZA={s:z=>z<=80,f:z=>z>=54},TOQUE={s:.3,f:1};
E.signo=({x=800,y=250,d=290}={})=>{const S0={s:['pluma','#bcd2ff','#5b8cf5'],f:['tambor','#ffc3b8','#d9434a']},L={};for(const k in S0){const [n,c,b]=S0[k],e=M.el($('#esc'),'suelto signo',`<img src="${ruta(`a/col-${n}.webp`)}" alt="">`);e.style.cssText=`left:${x-d/2}px;top:${y-d/2}px;width:${d}px;height:${d}px;background:${c};border-color:${b}`;L[k]=e}
  let ya=null;return{pon(k){for(const q in L)ve(L[q],q===k?1:0,.3);if(k&&k!==ya)anim(L[k],[{transform:'scale(.7)'},{transform:'scale(1)'}],{d:.4,easing:'cubic-bezier(.3,1.4,.5,1)'});ya=k},
    /* la pluma se mece; el tambor salta */golpe(k=ya){if(!k)return;anim(L[k],k==='s'?[{translate:'0 0',rotate:'0deg'},{translate:'0 -14px',rotate:'-5deg'},{translate:'0 0',rotate:'0deg'}]:[{scale:1},{scale:1.2},{scale:.97},{scale:1}],{d:k==='s'?.8:.32,fill:'none'})},quita(){for(const q in L)ve(L[q],0,.3)}}};
E.fuerza=async(k,n,{ej,hab='fuerte-suave',guia='voz',signo,cada}={})=>{const f=abreFila({ej,tipo:'busca',hab,guia}),pide=E.invita();let c=0,mal=0,ult=now();const t0=now();turno('nino');cual(true);S.toque=TOQUE[k];
  M.oirYa((x,t,v,fz)=>{if(c>=n)return;ult=t;const ok=fz===null||fz===undefined||FUERZA[k](fz);f.nota('fuerza:'+k,x,{ok,luz:mal>1?1:0,fuerza:fz});if(!ok&&++mal<3){/* se muestra lo que falta: la pluma o el tambor */signo&&signo.pon(k);return}mal=0;c++;signo&&signo.golpe(k);cada&&cada(c,x,t);if(c>=n)cual(false)});
  solo(async()=>{const q=[60,64,67,62,65,60];for(let i=0;i<n;i++)await dedo(q[(i+S.vezLibre)%6],now()+.45,k==='s'?.42:.3);S.vezLibre++});
  while(c<n){await cuando(()=>c>=n,.2);if(c>=n)break;if(!c)await pide(now()-t0);else if(now()-ult>9){ult=now();await E.abreYa()}}
  M.oir(null);cual(false);turno(null);await suelto(1.2);S.toque=0;cierraFila();return{mal}};
/* ---------- buscar una nota en cualquier casa del teclado. menos: la que acaba de tocar ---------- */
E.busca=async(nombre,{ej,hab='nota-'+nombre.toLowerCase(),guia='voz',menos=null,al}={})=>{const L=Object.keys(M.tec).map(Number).filter(n=>E.nom(n)===nombre),f=abreFila({ej,tipo:'busca',hab,guia}),pide=E.invita();let va=null,mal=0,pista=false,t0=now(),ult=t0;const luz=k=>{pista=true;f.ayuda(k);cual(false);brilla(L.filter(n=>n!==menos))};turno('nino');cual(true);
  M.oirYa((n,t,v,fz)=>{if(va!==null)return;ult=t;const ok=L.includes(n);f.nota('cualquier:'+nombre,n,{ok,luz:pista?1:0,fuerza:fz});if(!ok){if(++mal>1&&!pista)luz(1);return}va=n;brilla(-1);cual(false);al&&al(n,t)});
  solo(async()=>{const o=L.filter(n=>n!==menos);await dedo(o[(S.vezLibre++)%o.length],now()+.6,.5)});
  while(va===null){await cuando(()=>va!==null,.2);if(va!==null)break;const z=now()-ult;if(z>5&&!pista)luz(1);await pide(now()-t0)}
  M.oir(null);brilla(-1);cual(false);await suelto(1.4);turno(null);cierraFila();return va};
/* ---------- las casitas: una sobre cada tecla de la lista ---------- */
E.casitas=({y=622,w=190}={})=>{const C={},H=w*337/360;return{pon(...L){for(const n of L){if(C[n])continue;const e=M.el($('#esc'),'suelto casita',`<img src="${ruta('a/casita.webp')}" alt="">`);e.style.cssText=`left:${sitio(n)-w/2}px;top:${y-H}px;width:${w}px;height:${H}px`;C[n]=e;anim(e,[{opacity:0,transform:'translateY(50px) scale(.6)'},{opacity:1,transform:'translateY(-8px) scale(1.05)',offset:.7},{opacity:1,transform:'none'}],{d:.7})}},
    toca(n){const e=C[n];if(!e)return;anim(e,[{translate:'0 0',scale:1},{translate:'0 -26px',scale:1.1},{translate:'0 0',scale:1}],{d:.5,fill:'none'});M.chispas(sitio(n),y-H+20,16,.6)},quita(){for(const n in C){ve(C[n],0,.35);const e=C[n];setTimeout(()=>e.remove(),500);delete C[n]}}}};
})();
