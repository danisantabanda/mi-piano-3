'use strict';
/* Clase 0.1 · Llega Tic (David). Su identidad: la puerta azul. Lo nuevo: una tecla hace un sonido, y azul quiere decir «tócala».
   Pulsaciones pedidas: ≈120 (alargada por Daniel, 23-dic). Notas exactas en equipo/estudios/progresion-musical.md. Sin nombres de notas, sin dedos.
   La lleva Tic: en los Preludios no aparece Bach (Daniel, 23-dic); David lo conoce en la 1.1. */
(()=>{
const {$,S,K,now,hasta,dorm,programa,anim,ve,fondo,cam,volar,teclas,dice,padEntra,padSale,son,tono,toca,chispas,campanitas,brilla,turno,clic,late}=M;
/* BWV 772, compases 20 a 22 (BGA 1853, cotejado nota a nota): [tecla, negra, cuánto dura] */
const c20=[[77,0,.25],[79,.25,.25],[81,.5,.25],[83,.75,.25],[84,1,.25],[81,1.25,.25],[83,1.5,.25],[79,1.75,.25],[84,2,.5],[79,2.5,.5],[76,3,.5],[74,3.5,.25],[72,3.75,.25],[57,0,.5],[65,.5,.5],[64,1,.5],[62,1.5,.5],[64,2,.25],[50,2.25,.25],[52,2.5,.25],[53,2.75,.25],[55,3,.25],[52,3.25,.25],[53,3.5,.25],[50,3.75,.25]];
const c21=[[72,0,.25],[70,.25,.25],[69,.5,.25],[67,.75,.25],[65,1,.25],[69,1.25,.25],[67,1.5,.25],[70,1.75,.25],[69,2,.25],[71,2.25,.25],[72,2.5,.25],[64,2.75,.25],[62,3,.25],[72,3.25,.25],[65,3.5,.25],[71,3.75,.25],[52,0,.5],[48,.5,.5],[50,1,.5],[52,1.5,.5],[53,2,.25],[50,2.25,.25],[52,2.5,.25],[53,2.75,.25],[55,3,.5],[43,3.5,.5]];
/* el c. 22 es un acorde: David pone el DO de arriba y la app, las otras cuatro */
const c22=[36,48,64,67];
let inv=null;
const toc=t=>{tono('fx',150,t,.13,.95,'sine',70);tono('fx',95,t+.005,.2,.6,'triangle',50);chispas(800,430,7,.5)};
const musica=(hz,v)=>{if(inv)return;const s=M.ac.createBufferSource(),f=M.ac.createBiquadFilter(),g=M.ac.createGain();s.buffer=M.buf.invencion;f.type='lowpass';f.frequency.value=hz;f.Q.value=.4;g.gain.setValueAtTime(0,now());g.gain.linearRampToValueAtTime(v,now()+1.5);s.connect(f);f.connect(g);g.connect(M.bus.voz);s.start();inv={s,f,g}};
const callaInv=d=>{if(!inv)return;const i=inv;inv=null;i.g.gain.cancelScheduledValues(now());i.g.gain.setTargetAtTime(0,now(),d/3);i.s.stop(now()+d*1.6)};
/* Tic lleva la clase: vive arriba del teclado, salta a las teclas cuando enseña y espera quieto cuando toca David */
const CASA=[800,250,1.02],LADO=[190,300,.95];
const conTic=(salta=true)=>{fondo('dia-blur',.8);teclas(true,'grande');K.casa=CASA;S.salta=salta;volar(...CASA,K.on&&K.x>0?.8:0)};
/* la hoja de David, para guardar */
const hojaPergamino=()=>`<svg viewBox="0 0 560 720" width="560" height="720"><defs><linearGradient id="pg" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf4d8"/><stop offset="1" stop-color="#ecd9a6"/></linearGradient></defs><path d="M14 22L120 12L260 20L420 10L546 20L552 180L544 380L552 560L542 706L380 700L220 710L90 702L16 708L22 540L10 340L20 160Z" fill="url(#pg)" stroke="#8a5a1c" stroke-width="7" stroke-linejoin="round"/><rect x="48" y="50" width="464" height="620" rx="12" fill="none" stroke="#c9971a" stroke-width="4"/><g stroke="#c9971a" stroke-width="3" fill="none"><path d="M48 96Q94 96 94 50M466 50Q466 96 512 96M48 624Q94 624 94 670M466 670Q466 624 512 624"/></g>
<text x="280" y="140" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="62" fill="#3b2412">David</text><g transform="translate(280 168)" stroke="#a3283c" stroke-width="3" fill="none"><path d="M-120 0C-80 -14 -50 14 -16 0M120 0C80 -14 50 14 16 0"/></g>
<image href="a/t-celebra.webp" x="160" y="180" width="240" height="230"/>${[...Array(8)].map((_,i)=>`<path d="M${108+i*49} 592c-26-17-17-36 0-23c17-13 26 6 0 23z" fill="#d8344a" stroke="#3b2412" stroke-width="3"/>`).join('')}<text x="280" y="646" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#6b4a22">Llega Tic</text></svg>`;
/* la cinta va entre el dibujo y los corazones: no tapa ni el nombre ni a Tic */
const cinta=()=>`<svg viewBox="0 0 560 720" width="560" height="720" style="position:absolute;left:0;top:0;overflow:visible"><g stroke="#5c1218" stroke-width="5" stroke-linejoin="round" transform="translate(0 118)"><path d="M4 338H556V382H4Z" fill="#c8323a"/><path d="M4 350H556" stroke="#e8707a" stroke-width="3"/><path d="M280 360C212 286 138 312 164 354C178 384 236 380 280 360ZM280 360C348 286 422 312 396 354C382 384 324 380 280 360Z" fill="#d9434a"/><path d="M272 366L196 424L228 424L238 446L292 372ZM288 366L364 424L332 424L322 446L268 372Z" fill="#b3262e"/><circle cx="280" cy="360" r="22" fill="#e2555b"/></g></svg>`;
const moms=[
['La puerta',async()=>{
  fondo('puerta-cerrada',.6);cam(800,450,1.02);cam(800,470,1.12,16);teclas(false);musica(430,.42);await dorm(2.2);
  teclas(true,'medio');await dorm(.4);await dice('F-toca',0);
  await E.libres(2,{ej:'puerta-1',hab:'primer-sonido',cada:(i,k,t)=>toc(t)});await dorm(.35);
  await dice('F-otra',0);await E.libres(2,{ej:'puerta-2',hab:'primer-sonido',cada:(i,k,t)=>toc(t)});await dorm(.3);
  await dice('F-abro',.2);teclas(false);
  /* se abre: la luz sale por la rendija y la música deja de sonar lejos */
  if(inv){inv.f.frequency.cancelScheduledValues(now());inv.f.frequency.setValueAtTime(430,now());inv.f.frequency.exponentialRampToValueAtTime(12000,now()+1.8);inv.g.gain.setTargetAtTime(.5,now(),.5)}
  anim('#sol',[{opacity:0,transform:'scale(.12,.5)'},{opacity:.9,transform:'scale(.2,.62)',offset:.45},{opacity:1,transform:'scale(1.2)'}],{d:1.7});cam(800,480,1.5,1.9);tono('fx',220,now()+.15,1.1,.12,'triangle',330);await dorm(1.55);
  fondo('puerta-abierta',.25);cam(800,480,1.22);cam(800,500,1.4,9);await dorm(.2);ve('#sol',0,1.3);
  /* Tic sale de la luz como una estrella: una vuelta y se posa */
  K.estela=1;volar(800,470,.12,0);son('in','fx',0,.5);volar(1240,240,.6,1.1,120);await dorm(1.1);volar(380,260,.8,1.1,130);await dorm(1.1);volar(800,400,1.45,1.1,150);await dorm(1.1);K.estela=0;chispas(800,400,40);campanitas(now());callaInv(4);await dorm(.35);
  K.pose='celebra';await dice('F-holad',.3);K.pose=null;
  /* «tic, tic, tic»: el péndulo va con la voz */for(const x of [1.81,2.13,2.45])programa(now()+x,t=>{clic(t);late(t,.32)});await dice('F-hago',.5)}],
['Como un caballero',async()=>{
  callaInv(.6);ve('#sol',0,.3);cam(800,450,1,1.2);fondo('dia-blur',.9);volar(1330,300,1.15,K.on?1:0);teclas(false);padEntra('pad-amanecer',.09);await dorm(.9);
  await E.postura([['respira','F-respira'],['espalda','F-caballero']]);K.casa=[1390,240,1.02];volar(...K.casa,.9);teclas(true,'grande');await dorm(.7);
  /* el brazo de fideo: la mano cae sola sobre las teclas */
  const m=M.el($('#esc'),'suelto','<img src="a/david-mano.webp" alt="" style="width:520px;display:block">');m.style.cssText='left:640px;top:70px;transform-origin:0 20%;opacity:0;z-index:1';
  anim(m,[{opacity:0,transform:'translateY(-40px) rotate(-14deg)'},{opacity:1,transform:'translateY(-40px) rotate(-14deg)',offset:.25},{opacity:1,transform:'translateY(-70px) rotate(-22deg)',offset:.45},{opacity:1,transform:'translateY(120px) rotate(9deg)',offset:.62},{opacity:1,transform:'translateY(96px) rotate(3deg)',offset:.74},{opacity:1,transform:'translateY(110px) rotate(5deg)'}],{d:3.4,easing:'ease-in'});
  await dice('F-fideo',0);ve(m,0,.5);await E.libres(2,{ej:'fideo',hab:'brazo-suelto'});await dice('F-suave',0);await E.libres(2,{ej:'fideo-suave',hab:'brazo-suelto'});await dice('F-otramano',0);await E.libres(2,{ej:'fideo-otra',hab:'brazo-suelto'});padSale(1.5);await dorm(.4)}],
['Lo mismo que yo',async()=>{conTic();await dorm(.9);await dice('F-mismo',.1);let i=0;for(const n of [60,64,60,67,64,67,60,64,60,62,64,62,60,64,62,60])await E.eco([[n,1]],{ej:'eco-'+(++i),hab:'eco-1',T:.62,luz:true})}],
['Sigue la luz',async()=>{conTic();await dorm(.4);await dice('F-luz',.05);await E.sigue([60,64,60,64],{ej:'luz-1',hab:'seguir-luz'});await dorm(.5);await E.sigue([67,64,67,64],{ej:'luz-2',hab:'seguir-luz'});await dorm(.4);
  /* primera vez que ve el pentagrama: solo mira cómo cada bolita se enciende con su tecla */
  S.salta=false;K.casa=LADO;volar(...LADO,.7);teclas(true,'medio');const F1=[60,62,64,62,60],F2=[64,62,60,62,64];E.bolitas(F1,{k:'luz-3'});await dorm(.7);await dice('F-bolita',.1);
  await E.sigue(F1,{ej:'luz-3',hab:'seguir-luz',marca:E.marca});await dorm(.6);E.bolitas(F2,{k:'luz-4'});await dorm(.5);await E.sigue(F2,{ej:'luz-4',hab:'seguir-luz',marca:E.marca});await dorm(.6);E.sinPapel();await dorm(.3)}],
['Tic te sigue',async()=>{conTic(false);await dorm(.6);await dice('F-tupaso',.05);await E.ticSigue(8,{ej:'paso-1'});await dorm(.15);K.pose='celebra';await dice('F-segui',.3);K.pose=null;const per=S.paso01=await E.ticSigue(8,{ej:'paso-2'});await dorm(.4);
  await dice('F-untic',.05);await E.pulso(16,per,{ej:'pulso-1'});await dorm(.5);await dice('F-otravez',.05);await E.pulso(16,per,{ej:'pulso-2'});await dorm(.4)}],
['Yo te imito',async()=>{M.rango(48,84);conTic();await dorm(.5);await dice('F-imito',.1);S.vezLibre=0;for(let i=1;i<=6;i++){if(i===4)await dice('F-mas',.05);await E.imita({ej:'imita-'+i});await dorm(.3)}M.rango(60,72)}],
['Hora del lápiz',async()=>{
  teclas(false);K.casa=null;S.salta=false;volar(1400,230,.95,K.on?.8:0);fondo('mesa',.9);padEntra('pad-lapiz',.09);await dorm(.6);
  await E.lapiz(Hojas['0.1']('David'),[['F-lapiz',[0,330,1.75],g=>{volar(1750,120,.7,.8);g.querySelectorAll('.cor').forEach((c,i)=>programa(now()+.9+i*.36,()=>anim(c,[{fill:'#fff'},{fill:'#ff8a96'},{fill:'#fff'}],{d:1.1})))}],['F-traza',[0,-440,1.75],g=>{const c=g.querySelector('.cam');anim(c,[{stroke:'#8f8798'},{stroke:'#5b8cf5'},{stroke:'#8f8798'}],{d:2.4})}]]);
  volar(1360,250,.95,.9);await dorm(.7);await dice('F-termina',.2);await E.avisa({espera:S.rapido?2:3});teclas(false);ve('#guia',0,.6);padSale(2);await dorm(.7)}],
['La música de la puerta',async()=>{
  fondo('puerta-abierta',.9);cam(800,430,1.1);K.casa=null;S.salta=false;M.rango(60,84);volar(1180,250,.95,K.on?1:0);teclas(true,'grande');await dorm(1);await dice('F-musica',.2);await dice('F-arriba',.2);
  /* David pone el MI, el RE y el DO con que baja la melodía, a su paso, y el DO del final. La mano izquierda de cada nota suena con la suya */
  const MIO=[76,74,72],BAJO=[[[55,0],[52,.25]],[[53,0]],[[50,0]]],SUYAS=n=>n>=60&&n<=84;let k=0;
  const vuelta=async(v,lento)=>{const b=60/63*lento,t0=now()+.35,m=v?E.marca:null;turno('maestro');for(const [n,q,d] of c20)if(q<3)toca(n,t0+q*b,d*b*.94,.72,SUYAS(n));await hasta(t0+3*b-.16);
    await E.sigue(MIO,{ej:'baja-'+(v+1),tipo:'duo',hab:'mi-re-do',marca:m,alTocar(i){k++;for(const [n,q] of BAJO[i])toca(n,now()+q*b,.25*b,.6,false)}});
    const t1=now()+.12;turno('maestro');for(const [n,q,d] of c21)toca(n,t1+q*b,d*b*.94,.74,SUYAS(n));
    /* el final se abre un poco, y la música espera a David */await hasta(t1+4*b-.16);turno('nino');brilla(72);m&&m(3,'tuya');
    let hecho=0;const f=M.abreFila({ej:'final-'+(v+1),tipo:'duo',hab:'final',guia:'tecla'});const ult=now();M.oir((n,t,vv,fz)=>{if(hecho)return;f.nota(72,n,{luz:1,fuerza:fz});if(n!==72)return;hecho=1;k++;brilla(-1);m&&m(3,'ya');c22.forEach((x,i)=>{const s=M.piano(x,.6,t+i*.045);s.g.gain.setTargetAtTime(0,t+2.6,.5);s.stop(t+5)});chispas(v?800:900,560,v===2?46:18)});
    M.solo(async()=>M.dedo(72,now()+.2,1.5));while(!hecho&&now()-ult<22){await M.cuando(()=>hecho,.3);if(now()-ult>4&&!hecho)brilla(72,true)}
    if(!hecho){f.omitida(72);toca(72,now()+.05,2,.7);c22.forEach(x=>toca(x,now()+.1,2,.6,false))}
    await dorm(2.3);M.oir(null);brilla(-1);turno(null);M.cierraFila()};
  await vuelta(0,1.06);
  /* segunda vez que ve el pentagrama: sus cuatro notas */
  volar(...LADO,.8);teclas(true,'medio');E.bolitas([...MIO,72],{k:'puerta'});await dorm(.6);await dice('F-aquiestan',.15);await vuelta(1,1.04);for(let i=0;i<4;i++)E.marca(i,'');await vuelta(2,1);E.sinPapel();
  if(k){teclas(false);volar(800,380,1.35,.7);K.pose='celebra';const ap=son('aplauso','voz',0,3);son('yuju','voz',now()+.25,.6);await dorm(1.3);ap.g.gain.setTargetAtTime(1,now(),.3);await dice('F-bravo',.3);ap.g.gain.setTargetAtTime(0,now(),.6);K.pose=null}else{teclas(false);volar(800,380,1.35,.7)}
  await dorm(.4);await dice('F-senor',.5)}],
['Tu primera hoja',async s=>{
  teclas(false);cam(800,450,1,.8);volar(1330,210,.95,s?0:1);fondo('mesa',.9);padEntra('pad-vela',.1);
  M.rango(60,72);const h=M.el($('#esc'),'suelto',hojaPergamino());h.style.cssText='left:520px;top:24px;width:560px;height:720px;transform-origin:50% 50%;filter:drop-shadow(0 18px 22px rgba(50,20,0,.45));opacity:0';anim(h,[{opacity:0,transform:'translateY(120px) rotate(-7deg) scale(.86)'},{opacity:1,transform:'translateY(-14px) rotate(-1.5deg) scale(.86)'}],{d:1.1});
  await dorm(1);anim(h,[{transform:'translateY(-14px) rotate(-1.5deg) scale(.86)'},{transform:'translateY(-92px) rotate(-1.5deg) scale(.7)'}],{d:.8});teclas(true,'medio');await dice('F-hoja',0);
  await E.libres(1,{ej:'guarda',hab:null});teclas(false);const c=M.el(h,'',cinta());c.style.cssText='position:absolute;inset:0';anim(c,[{opacity:0,transform:'scale(1.5)'},{opacity:1,transform:'scale(1)'}],{d:.6,easing:'cubic-bezier(.3,1.3,.5,1)'});son('pagina','fx',0,.5);campanitas(now()+.45);
  anim(h,[{transform:'translateY(-92px) rotate(-1.5deg) scale(.7)'},{transform:'translateY(40px) rotate(0deg) scale(.92)'}],{d:.9});await dorm(.9);chispas(800,440,50);await dorm(.7);
  await dice('F-sanson',.35);await dice('F-pronto',.3);volar(1750,-120,.7,1.6);ve('#noche',1,2.2);padSale(3);await dorm(2.4)}]
];
window.CLASES=window.CLASES||{};
CLASES['0.1']={firme:true,id:'0.1',reg:'u00-p001',tit:'Llega Tic',packs:['base','0-1'],fotos:['puerta-cerrada','puerta-abierta','dia-blur','mesa','david-e0','david-e1','david-e2','david-e3','david-e4','david-mano','banco'],gente:[],moms,limpia(){inv=null;S.tic=true}}})();
