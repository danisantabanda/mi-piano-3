'use strict';
/* Clase 0.1 · Llega Tic (David). Su identidad: la puerta azul. Lo nuevo: una tecla hace un sonido, y azul quiere decir «tócala».
   Pulsaciones pedidas: ≈62. Notas exactas en equipo/estudios/progresion-musical.md. Sin nombres de notas, sin dedos. */
(()=>{
const {$,S,K,now,hasta,dorm,programa,anim,ve,fondo,cam,gente,volar,teclas,dice,padEntra,padSale,son,tono,toca,chispas,campanitas,brilla,turno,clic,late}=M;
/* BWV 772, compases 20 a 22 (BGA 1853, cotejado nota a nota): [tecla, negra, cuánto dura] */
const c20=[[77,0,.25],[79,.25,.25],[81,.5,.25],[83,.75,.25],[84,1,.25],[81,1.25,.25],[83,1.5,.25],[79,1.75,.25],[84,2,.5],[79,2.5,.5],[76,3,.5],[74,3.5,.25],[72,3.75,.25],[57,0,.5],[65,.5,.5],[64,1,.5],[62,1.5,.5],[64,2,.25],[50,2.25,.25],[52,2.5,.25],[53,2.75,.25],[55,3,.25],[52,3.25,.25],[53,3.5,.25],[50,3.75,.25]];
const c21=[[72,0,.25],[70,.25,.25],[69,.5,.25],[67,.75,.25],[65,1,.25],[69,1.25,.25],[67,1.5,.25],[70,1.75,.25],[69,2,.25],[71,2.25,.25],[72,2.5,.25],[64,2.75,.25],[62,3,.25],[72,3.25,.25],[65,3.5,.25],[71,3.75,.25],[52,0,.5],[48,.5,.5],[50,1,.5],[52,1.5,.5],[53,2,.25],[50,2.25,.25],[52,2.5,.25],[53,2.75,.25],[55,3,.5],[43,3.5,.5]];
/* el c. 22 es un acorde: David pone el DO de arriba y Bach, las otras cuatro */
const c22=[36,48,64,67];
let inv=null;
const toc=t=>{tono('fx',150,t,.13,.95,'sine',70);tono('fx',95,t+.005,.2,.6,'triangle',50);chispas(800,430,7,.5)};
const musica=(hz,v)=>{if(inv)return;const s=M.ac.createBufferSource(),f=M.ac.createBiquadFilter(),g=M.ac.createGain();s.buffer=M.buf.invencion;f.type='lowpass';f.frequency.value=hz;f.Q.value=.4;g.gain.setValueAtTime(0,now());g.gain.linearRampToValueAtTime(v,now()+1.5);s.connect(f);f.connect(g);g.connect(M.bus.voz);s.start();inv={s,f,g}};
const callaInv=d=>{if(!inv)return;const i=inv;inv=null;i.g.gain.cancelScheduledValues(now());i.g.gain.setTargetAtTime(0,now(),d/3);i.s.stop(now()+d*1.6)};
const estudio=(d=.9,o={})=>{fondo('dia-blur',d);gente({b:{x:470,s:.74,y:800,...o}},d)};
/* Tic llega como una estrella: tres vueltas y se posa */
async function llegaTic(){K.estela=1;volar(-120,130,.35,0);volar(1180,120,.5,1.5,-120);son('in','fx',0,.5);await dorm(1.4);volar(560,250,.62,1.1,150);await dorm(1.05);volar(1090,360,1.12,1.2,190);await dorm(1.2);K.estela=0;chispas(1090,360,40);campanitas(now())}
const conBach=()=>{estudio(.8);teclas(true,'grande')};
/* la hoja de David, para guardar */
const hojaPergamino=()=>`<svg viewBox="0 0 560 720" width="560" height="720"><defs><linearGradient id="pg" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf4d8"/><stop offset="1" stop-color="#ecd9a6"/></linearGradient></defs><path d="M14 22L120 12L260 20L420 10L546 20L552 180L544 380L552 560L542 706L380 700L220 710L90 702L16 708L22 540L10 340L20 160Z" fill="url(#pg)" stroke="#8a5a1c" stroke-width="7" stroke-linejoin="round"/><rect x="48" y="50" width="464" height="620" rx="12" fill="none" stroke="#c9971a" stroke-width="4"/><g stroke="#c9971a" stroke-width="3" fill="none"><path d="M48 96Q94 96 94 50M466 50Q466 96 512 96M48 624Q94 624 94 670M466 670Q466 624 512 624"/></g>
<text x="280" y="140" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="62" fill="#3b2412">David</text><g transform="translate(280 168)" stroke="#a3283c" stroke-width="3" fill="none"><path d="M-120 0C-80 -14 -50 14 -16 0M120 0C80 -14 50 14 16 0"/></g>
<image href="a/t-celebra.webp" x="160" y="180" width="240" height="230"/>${[...Array(8)].map((_,i)=>`<path d="M${108+i*49} 592c-26-17-17-36 0-23c17-13 26 6 0 23z" fill="#d8344a" stroke="#3b2412" stroke-width="3"/>`).join('')}<text x="280" y="646" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#6b4a22">Llega Tic</text></svg>`;
/* la cinta va entre el dibujo y los corazones: no tapa ni el nombre ni a Tic */
const cinta=()=>`<svg viewBox="0 0 560 720" width="560" height="720" style="position:absolute;left:0;top:0;overflow:visible"><g stroke="#5c1218" stroke-width="5" stroke-linejoin="round" transform="translate(0 118)"><path d="M4 338H556V382H4Z" fill="#c8323a"/><path d="M4 350H556" stroke="#e8707a" stroke-width="3"/><path d="M280 360C212 286 138 312 164 354C178 384 236 380 280 360ZM280 360C348 286 422 312 396 354C382 384 324 380 280 360Z" fill="#d9434a"/><path d="M272 366L196 424L228 424L238 446L292 372ZM288 366L364 424L332 424L322 446L268 372Z" fill="#b3262e"/><circle cx="280" cy="360" r="22" fill="#e2555b"/></g></svg>`;
const moms=[
['La puerta',async()=>{
  gente({},.3);fondo('puerta-cerrada',.6);cam(800,450,1.02);cam(800,470,1.12,16);teclas(false);musica(430,.42);await dorm(2.2);
  teclas(true,'medio');await dorm(.4);await dice('A-alguien',0);
  await E.libres(2,{ej:'puerta-1',hab:'primer-sonido',cada:(i,k,t)=>toc(t)});await dorm(.35);
  await dice('A-quien',0);await E.libres(2,{ej:'puerta-2',hab:'primer-sonido',cada:(i,k,t)=>toc(t)});await dorm(.3);
  son('pasos','fx',now(),.9);await dice('A-yavoy',.35);teclas(false);
  /* se abre: la luz sale por la rendija y la música deja de sonar lejos */
  if(inv){inv.f.frequency.cancelScheduledValues(now());inv.f.frequency.setValueAtTime(430,now());inv.f.frequency.exponentialRampToValueAtTime(12000,now()+1.8);inv.g.gain.setTargetAtTime(.5,now(),.5)}
  anim('#sol',[{opacity:0,transform:'scale(.12,.5)'},{opacity:.9,transform:'scale(.2,.62)',offset:.45},{opacity:1,transform:'scale(1.2)'}],{d:1.7});cam(800,480,1.5,1.9);tono('fx',220,now()+.15,1.1,.12,'triangle',330);await dorm(1.55);
  fondo('puerta-abierta',.25);cam(800,480,1.22);cam(800,500,1.5,7);gente({b:{x:800,y:742,s:.4}},.3);await dorm(.2);ve('#sol',0,1.3);await dorm(1.1);
  await dice('hola-d',.25);callaInv(3.4);await dice('A-esperando',.4);await dice('soy',.3)}],
['Como un caballero',async()=>{
  callaInv(.6);ve('#sol',0,.3);cam(800,450,1,1.2);estudio(.9,{x:250});teclas(false);padEntra('pad-amanecer',.09);await dorm(.7);
  await E.postura([['espalda','A-caballero']]);estudio(.8);teclas(true,'grande');await dorm(.7);
  /* el brazo de fideo: la mano cae sola sobre las teclas */
  const m=M.el($('#esc'),'suelto','<img src="a/david-mano.webp" alt="" style="width:520px;display:block">');m.style.cssText='left:640px;top:70px;transform-origin:0 20%;opacity:0;z-index:1';
  anim(m,[{opacity:0,transform:'translateY(-40px) rotate(-14deg)'},{opacity:1,transform:'translateY(-40px) rotate(-14deg)',offset:.25},{opacity:1,transform:'translateY(-70px) rotate(-22deg)',offset:.45},{opacity:1,transform:'translateY(120px) rotate(9deg)',offset:.62},{opacity:1,transform:'translateY(96px) rotate(3deg)',offset:.74},{opacity:1,transform:'translateY(110px) rotate(5deg)'}],{d:3.4,easing:'ease-in'});
  await dice('A-fideo',0);ve(m,0,.5);await E.libres(2,{ej:'fideo',hab:'brazo-suelto'});await dice('A-suave',0);await E.libres(2,{ej:'fideo-suave',hab:'brazo-suelto'});await dice('A-otramano',0);await E.libres(2,{ej:'fideo-otra',hab:'brazo-suelto'});padSale(1.5);await dorm(.4)}],
['Lo mismo que yo',async()=>{conBach();await dorm(.5);await dice('mismo',.1);let i=0;for(const n of [60,64,60,67,64,67,60,64])await E.eco([[n,1]],{ej:'eco-'+(++i),hab:'eco-1',T:.62,luz:true})}],
['Sigue la luz',async()=>{conBach();await dorm(.4);await dice('G-sigueluz',.05);await E.sigue([60,64,60,64],{ej:'luz-1',hab:'seguir-luz'});await dorm(.5);await E.sigue([67,64,67,64],{ej:'luz-2',hab:'seguir-luz'});await dorm(.4)}],
['Llega Tic',async()=>{
  teclas(false);estudio(.6,{pose:'escucha'});ve('#negro',.42,.9);await dorm(.3);await dice('A-escucha',.1);gente({b:{x:470,s:.74,y:800}},.4);await llegaTic();ve('#negro',0,.9);await dorm(.4);
  await dice('F-donde',.15);/* «tic, tic, tic»: el péndulo va con la voz */for(const x of [1.72,2.18,2.66])programa(now()+x,t=>{clic(t);late(t,.46)});await dice('A-estic',.25);K.pose='celebra';await dice('F-soytic',.35);K.pose=null}],
['Tic te sigue',async s=>{conBach();if(s)volar(1090,300,.95,0);else volar(1090,300,.95,1);await dorm(.6);await dice('B-cuatro',.05);await E.ticSigue(4,{ej:'paso-1'});await dorm(.15);K.pose='celebra';await dice('B-siguio',.3);K.pose=null;S.paso01=await E.ticSigue(4,{ej:'paso-2'});await dorm(.3)}],
['Con Tic',async s=>{conBach();volar(1090,300,.95,s?0:.6);const per=S.paso01||.56;await dorm(.4);await dice('G-untic',.05);await E.pulso(8,per,{ej:'pulso-1'});await dorm(.5);await dice('bb070',.05);await E.pulso(8,per,{ej:'pulso-2'});await dorm(.4)}],
['Yo te imito',async s=>{conBach();if(!s)volar(1750,120,.7,1.1);await dorm(.5);await dice('G-imito',.1);S.vezLibre=0;await E.imita({ej:'imita-1'});await dorm(.3);await E.imita({ej:'imita-2'});await dorm(.3)}],
['Hora del lápiz',async()=>{
  teclas(false);gente({},.6);fondo('mesa',.9);padEntra('pad-lapiz',.09);await dorm(.5);
  await E.lapiz(Hojas['0.1']('David'),[['B-lapiz',[0,330,1.75],g=>g.querySelectorAll('.cor').forEach((c,i)=>programa(now()+.9+i*.36,()=>anim(c,[{fill:'#fff'},{fill:'#ff8a96'},{fill:'#fff'}],{d:1.1})))],['B-traza',[0,-440,1.75],g=>{const c=g.querySelector('.cam');anim(c,[{stroke:'#8f8798'},{stroke:'#5b8cf5'},{stroke:'#8f8798'}],{d:2.4})}]]);
  await dorm(.6);await dice('termina',.2);await E.avisa({espera:S.rapido?2:3});teclas(false);ve('#guia',0,.6);padSale(2);await dorm(.7)}],
['La música de la puerta',async()=>{
  fondo('sala-blur',.9);gente({b:{x:470,s:.74,y:800}},.9);volar(1130,270,.9,1);teclas(true,'grande');await dorm(.8);await dice('B-puerta',.2);await dice('G-final',.2);
  const frase=async(v,lento)=>{const b=60/63*lento,t0=now()+.35;turno('maestro');let q0=0;if(v>0){for(const [n,q,d] of c20)toca(n,t0+q*b,d*b*.94,.72,n<=72&&n>=60);q0=4}for(const [n,q,d] of c21)toca(n,t0+(q+q0)*b,d*b*.94,.74,n<=72&&n>=60);
    /* el final se abre un poco, y Bach espera a David */await hasta(t0+(q0+4)*b-.16);turno('nino');brilla(72);
    let hecho=0;const f=M.abreFila({ej:'final-'+(v+1),tipo:'duo',hab:'final',guia:'tecla'});const ult=now();M.oir((n,t,vv,fz)=>{if(hecho)return;f.nota(72,n,{luz:1,fuerza:fz});if(n!==72)return;hecho=1;brilla(-1);c22.forEach((x,i)=>{const s=M.piano(x,.6,t+i*.045);s.g.gain.setTargetAtTime(0,t+2.6,.5);s.stop(t+5)});chispas(1450,560,v===2?46:18)});
    M.solo(async()=>M.dedo(72,now()+.2,1.5));while(!hecho&&now()-ult<22){await M.cuando(()=>hecho,.3);if(now()-ult>4&&!hecho)brilla(72,true)}
    if(!hecho){f.omitida(72);toca(72,now()+.05,2,.7);c22.forEach(x=>toca(x,now()+.1,2,.6,false))}
    await dorm(2.3);M.oir(null);brilla(-1);turno(null);M.cierraFila();return hecho};
  let k=0;k+=await frase(0,1.06);k+=await frase(1,1.04);k+=await frase(2,1);
  if(k){teclas(false);gente({b:{x:560,s:.74,y:800,pose:'aplaude'}},.6);K.pose='celebra';const ap=son('aplauso','voz',0,3);son('yuju','voz',now()+.25,.6);await dorm(1.3);ap.g.gain.setTargetAtTime(1,now(),.3);await dice('bravo-d',.3);ap.g.gain.setTargetAtTime(0,now(),.6);K.pose=null}}],
['Tu primera hoja',async s=>{
  teclas(false);gente({},.7);volar(1330,210,.85,s?0:1);fondo('mesa',.9);padEntra('pad-vela',.1);
  const h=M.el($('#esc'),'suelto',hojaPergamino());h.style.cssText='left:520px;top:24px;width:560px;height:720px;transform-origin:50% 50%;filter:drop-shadow(0 18px 22px rgba(50,20,0,.45));opacity:0';anim(h,[{opacity:0,transform:'translateY(120px) rotate(-7deg) scale(.86)'},{opacity:1,transform:'translateY(-14px) rotate(-1.5deg) scale(.86)'}],{d:1.1});
  await dorm(1);await dice('B-hoy',.4);anim(h,[{transform:'translateY(-14px) rotate(-1.5deg) scale(.86)'},{transform:'translateY(-92px) rotate(-1.5deg) scale(.7)'}],{d:.8});teclas(true,'medio');await dice('B-hoja',0);
  await E.libres(1,{ej:'guarda',hab:null});teclas(false);const c=M.el(h,'',cinta());c.style.cssText='position:absolute;inset:0';anim(c,[{opacity:0,transform:'scale(1.5)'},{opacity:1,transform:'scale(1)'}],{d:.6,easing:'cubic-bezier(.3,1.3,.5,1)'});son('pagina','fx',0,.5);campanitas(now()+.45);
  anim(h,[{transform:'translateY(-92px) rotate(-1.5deg) scale(.7)'},{transform:'translateY(40px) rotate(0deg) scale(.92)'}],{d:.9});await dorm(.9);chispas(800,440,50);await dorm(.7);
  await dice('B-sanson',.35);await dice('pronto-d',.3);volar(1750,-120,.7,1.6);ve('#noche',1,2.2);padSale(3);await dorm(2.4)}]
];
window.CLASES=window.CLASES||{};
CLASES['0.1']={id:'0.1',reg:'u00-p001',tit:'Llega Tic',packs:['base','0-1'],fotos:['puerta-cerrada','puerta-abierta','dia-blur','sala-blur','mesa','david-e0','david-e1','david-e2','david-e3','david-e4','david-mano','banco'],gente:['b'],moms,limpia(){inv=null}}})();
