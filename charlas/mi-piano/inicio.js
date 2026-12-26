'use strict';
/* La entrada de cada día y el cuaderno de páginas. Tres teclas mandan: DO abre, SI vuelve, RE avanza. Toda orden se dice con voz. */
(()=>{
const {$,S,K,now,hasta,dorm,cuando,programa,anim,ve,fondo,cam,gente,teclas,dice,padEntra,padSale,son,toca,chispas,campanitas,brilla,turno,rango,calla}=M;
const RUTA={david:['0.1','0.2','0.3','0.4','0.5','1.1','1.2','1.3','1.4','1.5','1.6','1.7','1.8','1.9','1.10'],sarah:['1.1','1.2','1.3','1.4','1.5','1.6','1.7','1.8','1.9','1.10']};
const TIT={'0.1':'Llega Tic','0.2':'Arriba y abajo','0.3':'Trenes de dos y tres','0.4':'Fuerte y suave','0.5':'La casita del DO','0.6':'La vecina RE','0.7':'Eco y estatua','0.8':'Mi primer concierto','1.1':'El cuaderno de Bach','1.2':'El sonido largo','1.3':'El silencio','1.4':'Cinco dedos, cinco notas','1.5':'El DO del medio','1.6':'Paso o salto','1.7':'La mano se estira','1.8':'Una canción de casa','1.9':'La segunda frase','1.10':'Ir y volver'};
const FOTO={'0.1':'puerta-abierta','1.1':'4-pluma','1.2':'organo-1','1.3':'luna','0.2':'jardin','0.3':'estacion','1.4':'salon','1.5':'galeria','1.6':'puerta-dorada','1.7':'observatorio','1.8':'casita-tarde','1.9':'escritorio','1.10':'puerta-gris','0.4':'salita','0.5':'casita-foto'},LISTAS=['0.1','0.2','0.3','0.4','0.5','1.1','1.2','1.3','1.4','1.5','1.6','1.7','1.8','1.9','1.10'],REG={'0.1':'u00-p001','0.2':'u00-p002','0.3':'u00-p003','1.1':'u01-l001','1.2':'u01-l002','1.3':'u01-l003','1.4':'u01-l004','1.5':'u01-l005','1.6':'u01-l006','1.7':'u01-l007','1.8':'u01-l008','1.9':'u01-l009','1.10':'u01-l010','0.4':'u00-p004','0.5':'u00-p005'};
/* ---------- lo que se recuerda ---------- */
const LL='mi-piano-app-v1',nuevo=()=>({v:1,portada:null,ninos:{sarah:{hechas:{},sigue:null,cuaderno:false},david:{hechas:{},sigue:null,cuaderno:false}}});
let real=null,demo=null;
const lee=()=>{if(demo)return demo;if(!real){try{real=JSON.parse(localStorage.getItem(LL))}catch(e){}if(!real||real.v!==1)real=nuevo()}return real};
const guarda=()=>{if(!demo)try{localStorage.setItem(LL,JSON.stringify(real))}catch(e){}};
const hoy=()=>Registro.dia();
const sigue=q=>RUTA[q].find(c=>!lee().ninos[q].hechas[c]);
/* «hecha», «hoy» (se puede abrir) o «duerme» (mañana, o aún no existe) */
const estado=(q,c)=>{const n=lee().ninos[q];if(n.hechas[c])return'hecha';if(c!==sigue(q)||!LISTAS.includes(c))return'duerme';return Object.values(n.hechas).includes(hoy())?'duerme':'hoy'};
const otro=q=>q==='sarah'?'david':'sarah';
/* ---------- portada ---------- */
let mus=null;
const musica=(v,d=1.6)=>{if(!mus){mus=son('invencion','voz',0,.0001);mus.loop=true}mus.g.gain.cancelScheduledValues(now());mus.g.gain.setTargetAtTime(v,now(),d/3)};
const callaMus=(d=1.6)=>{if(!mus)return;const m=mus;mus=null;m.g.gain.cancelScheduledValues(now());m.g.gain.setTargetAtTime(0,now(),d/3);m.stop(now()+d*1.7)};
/* la portada: un cuadro quieto (a/portada.webp, lo pinta portada.py), Bach vivo en el centro y el título arriba */
/* la marca aprobada (marca/marca.html): la M iluminada, «i Piano» y «El cuaderno de Bach» */
const TITULO='<img src="a/marca.webp" alt="Mi Piano, El cuaderno de Bach">';
const titulo=(v,d=.8)=>{let t=$('#titulo');$('#esc').classList.toggle('port',v);if(!t){if(!v)return;t=M.el($('#esc'),'suelto',TITULO);t.id='titulo';$('#esc').insertBefore(t,$('#sol'))}ve(t,v?1:0,d)};
const escena=(d=.8)=>{rango(48,71);fondo('portada',d);gente({b:{x:800,y:655,s:.45}},d);titulo(true,d)};
/* escucha desde ya, aunque Bach siga hablando: si el niño contesta, la voz se retira */
async function esperaTecla(ok,{dice:di,voz,cada=8,tope=2,auto,luz}={}){let r=null,ult=now(),d=0;turno('nino');luz&&luz();if(di)dice(di,.1).then(()=>ult=now(),()=>{});M.oir(n=>{ult=now();const z=ok(n);if(z!==false&&z!==undefined&&z!==null)r={v:z}});M.solo(async()=>M.dedo(auto,now()+1,.4));
  while(!r){await cuando(()=>r,1);if(!r&&!S.habla&&now()-ult>cada&&voz&&d<tope){d++;ult=now();dice(voz,0).catch(()=>{})}if(!r&&now()-ult>18&&d>=tope&&!M.midi&&!S.mirar&&!S.avisoCable&&M.hayMidi){S.avisoCable=true;dice('E-conecta',0).catch(()=>{})}}
  if(S.habla)calla();M.oir(null);brilla(-1);turno(null);await M.suelto(1);return r.v}
/* M en disolvencia, portada, y una sola tecla: dice quién toca y abre sus lecciones */
async function portada(){
  const e=lee(),primera=!e.portada;S.cara='b';escena(.01);if($('#logo').classList.contains('no'))await App.muestraM();const falta=1.7-App.desdeM/1000;if(falta>0)await dorm(falta);
  musica(.28,2);cam(800,450,1);cam(800,455,1.055,10);App.quitaM();await dorm(.9);teclas(true,'chico');mitades(['david','sarah']);e.portada=hoy();guarda();
  /* cómo se elige se explica una sola vez en cada tableta; después, solo la pregunta */
  return entra(await quien(primera?'E-abajoarriba':'E-quientoca',primera?'E-abajoarriba':'E-quientoca'))}
/* dos octavas: del DO central a la izquierda, David; del DO central a la derecha, Sarah */
function mitades(v){const t=$('#kb');t.querySelectorAll('.medio,.centro').forEach(x=>x.remove());for(const n in M.tec)M.tec[n].classList.remove('cu');if(!v)return;M.el(t,'centro');
  [['david',0],['sarah',50]].forEach(([q,l])=>{if(!v.includes(q))return;const d=M.el(t,'medio '+q,`<div><i style="background-image:url(a/cara-${q}.webp)"></i>${q==='david'?'David':'Sarah'}</div>`);d.style.left=l+'%';d.style.width='50%';setTimeout(()=>d.classList.add('on'),30)});
  for(const n in M.tec)if(v.includes(+n<60?'david':'sarah'))M.tec[n].classList.add('cu')}
async function quien(voz,otra){const q=await esperaTecla(n=>n<60?'david':'sarah',{dice:voz,voz:otra,cada:14,tope:otra?1:9,auto:(S.quien||'sarah')==='david'?55:64});
  S.quien=q;App.pinta();for(const n in M.tec)M.tec[n].classList.remove('cu');const m=$('#kb .medio.'+q);if(m)m.classList.add('fue');campanitas(now());callaMus(1.8);cam(q==='david'?560:1040,430,1.2,1.4);await dorm(.55);titulo(false,.5);return q}
/* después de elegir: directo a la clase, seguir donde iban, o el cuaderno */
async function entra(q){const n=lee().ninos[q],s=n.sigue,seguir=s&&s.dia===hoy()&&s.m>0&&LISTAS.includes(s.c)?s:null;return cuaderno(q,seguir)}
const cruza=async()=>{teclas(false);mano(S.quien,false);anim('#velo',[{opacity:0},{opacity:1}],{d:.7});await dorm(.75);App.velo=true};
/* ---------- el cuaderno ---------- */
let libro=null;
const sello=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(-8)"><circle r="${r}" fill="#8a1414"/><circle r="${r*.84}" fill="none" stroke="#f3d9a0" stroke-width="2.5" opacity=".75"/><text y="${r*.26}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="${r*.74}" fill="#f3d9a0">JSB</text></g>`;
const partes=t=>{const p=t.split(' ');if(t.length<17)return[t];let a='',b='';for(const w of p)if((a+' '+w).trim().length<=t.length/2+3&&!b)a=(a+' '+w).trim();else b=(b+' '+w).trim();return[a,b]};
const LAZO=(x,y,w)=>`<g stroke="#5c1218" stroke-width="4" stroke-linejoin="round"><path d="M${x-w} ${y-18}H${x+w}V${y+18}H${x-w}Z" fill="#c8323a"/><path d="M${x} ${y}c-44-52-92-28-74 4c10 20 48 16 74-4zM${x} ${y}c44-52 92-28 74 4c-10 20-48 16-74-4z" fill="#d9434a"/><path d="M${x-8} ${y+8}l-34 66l24-6l12 20l16-74zM${x+8} ${y+8}l34 66l-24-6l-12 20l-16-74z" fill="#c8323a"/><circle cx="${x}" cy="${y}" r="14" fill="#e2555b"/></g>`;
const CLAVE=(x,y,o)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="'Noto Music','Apple Symbols','Segoe UI Symbol',serif" font-size="170" fill="#c9971a" opacity="${o}">♫</text>`;
let nid=0;
/* el contenido de una página: número, título, dibujo, sello y los colores de lo que tocó. cx es su centro */
function hojaDe(q,c,est,cx=1077,y0=0){const F='font-family="Georgia,serif" font-weight="700" text-anchor="middle"',t=partes(TIT[c]),R=REG[c]?Registro.clase(q,REG[c]):null,d=est==='duerme',iy=(t.length>1?328:290)+y0,id='v'+ ++nid;
  const O='DO RE MI FA SOL LA SI'.split(' '),cs=[...new Set((R?R.notas:[]).map(n=>E.nom(n)).filter(Boolean))].sort((a,b)=>O.indexOf(a)-O.indexOf(b));
  return`<g class="hj"><circle cx="${cx}" cy="${y0+186}" r="37" fill="${d?'#eadcb4':'#7c1f2e'}" stroke="#c9971a" stroke-width="4"/><text x="${cx}" y="${y0+198}" ${F} font-size="34" fill="${d?'#8a6d3c':'#fbe9b8'}">${c}</text>
  ${t.map((x,i)=>`<text x="${cx}" y="${y0+266+i*46}" ${F} font-style="italic" font-size="43" fill="${d?'#94794e':'#3b2412'}">${x}</text>`).join('')}
  ${!d&&FOTO[c]?`<clipPath id="${id}"><rect x="${cx-172}" y="${iy}" width="344" height="196" rx="16"/></clipPath><image href="${ruta(`a/${FOTO[c]}.webp`)}" x="${cx-176}" y="${iy-1}" width="352" height="198" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/><rect x="${cx-172}" y="${iy}" width="344" height="196" rx="16" fill="none" stroke="#7c1f2e" stroke-width="9"/><rect x="${cx-172}" y="${iy}" width="344" height="196" rx="16" fill="none" stroke="#e8b93c" stroke-width="5"/>`:!d?`<clipPath id="${id}"><rect x="${cx-172}" y="${iy}" width="344" height="196" rx="16"/></clipPath><image href="a/dia-blur.webp" x="${cx-176}" y="${iy-1}" width="352" height="198" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/><image href="a/t-celebra.webp" x="${cx-96}" y="${iy+6}" width="192" height="184"/><rect x="${cx-172}" y="${iy}" width="344" height="196" rx="16" fill="none" stroke="#7c1f2e" stroke-width="9"/><rect x="${cx-172}" y="${iy}" width="344" height="196" rx="16" fill="none" stroke="#e8b93c" stroke-width="5"/>`:''}
  ${est==='hecha'?sello(cx+164,iy+184,44)+cs.map((k,i)=>`<circle cx="${cx-(cs.length-1)*22+i*44}" cy="${iy+(t.length>1?236:250)}" r="16" fill="${E.COL[k]}" stroke="#3b2412" stroke-width="3"/>`).join(''):est==='hoy'?E.ORLA(cx,iy+238):''}
  ${d?E.ORLA(cx,iy+196)+LAZO(cx,iy+92,cx>700?196:196):''}</g>`}
const izq=q=>{const N=q==='david'?'David':'Sarah';return`<image href="a/cara-${q}.webp" x="403" y="196" width="250" height="250"/><text x="528" y="496" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="40" text-anchor="middle" fill="#3b2412">El cuaderno</text><text x="528" y="542" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="40" text-anchor="middle" fill="#3b2412">de ${N}</text>${E.ORLA(528,584)}`};
/* hojas sueltas: los preludios de David todavía no son cuaderno */
const suelta=c=>c.startsWith('0.');
/* una hoja de papel viejo, con su marco dorado */
const PAPEL=(q,c,est)=>`<svg viewBox="0 0 460 630"><path d="M10 14L118 6L232 12L344 5L450 13L454 170L448 318L455 470L450 620L330 625L228 618L112 626L11 619L6 462L13 316L5 160Z" fill="#f8ebc6" stroke="#8a5a1c" stroke-width="5" stroke-linejoin="round"/><path d="M10 14L118 6L232 12L344 5L450 13L452 60C300 40 160 44 9 62Z" fill="#fff8e0" opacity=".6"/><rect x="30" y="30" width="400" height="570" rx="12" fill="none" stroke="#c9971a" stroke-width="3.5"/><rect x="39" y="39" width="382" height="552" rx="8" fill="none" stroke="#c9971a" stroke-width="1.5"/>${[[30,30,0],[430,30,90],[430,600,180],[30,600,270]].map(([x,y,g])=>`<g transform="translate(${x} ${y}) rotate(${g})"><path d="M0 0h44c-20 4-34 18-40 40z" fill="#c9971a"/><circle cx="17" cy="17" r="5" fill="#7c1f2e"/></g>`).join('')}${hojaDe(q,c,est,230,-64)}</svg>`;
const mano=(q,v)=>{let m=$('#mano');if(!m){if(!v)return;m=M.el($('#esc'),'suelto');m.id='mano'}m.style.backgroundImage=`url(a/cara-${q}.webp)`;ve(m,v?1:0,.5)};
/* el Preludio son hojas sueltas en abanico; desde la 1.1, el libro abierto */
function muestra(q,c,est,dir=1){const hoja=suelta(c);
  if(!libro||!libro.isConnected||libro.dataset.t!==String(hoja)+q){const v=libro;if(v&&v.isConnected){ve(v,0,.5);setTimeout(()=>v.remove(),600)}libro=M.el($('#esc'),'suelto');libro.dataset.t=String(hoja)+q;$('#esc').insertBefore(libro,$('#sol'));
    if(hoja){libro.style.cssText='inset:0;z-index:0';RUTA[q].filter(suelta).forEach((k,i)=>{const h=M.el(libro,'mesaH',PAPEL(q,k,estado(q,k)));h.dataset.i=i})}
    else{libro.style.cssText='inset:0;transform:translateY(-96px) scale(.8);transform-origin:50% 45%;z-index:0';libro.innerHTML=`<img src="a/abierto.webp" alt="" style="position:absolute;inset:0;width:1600px;height:900px"><svg class="i" viewBox="0 0 1600 900" style="position:absolute;inset:0;width:1600px;height:900px"></svg><svg class="d" viewBox="0 0 1600 900" style="position:absolute;inset:0;width:1600px;height:900px;transform-origin:52% 50%"></svg>`}anim(libro,[{opacity:0},{opacity:1}],{d:.7})}
  if(dir)son('pagina','fx',0,.45);
  if(hoja){const p=RUTA[q].indexOf(c),x0=800-(Math.min(2,libro.children.length-1-p)-Math.min(2,p))*85;for(const h of libro.children){const k=h.dataset.i-p,a=Math.abs(k),g=Math.sign(k),x=[0,392,650,838,970][Math.min(4,a)],z=[.95,.73,.58,.48,.4][Math.min(4,a)];h.style.transform=`translate(${x0+g*x}px,${326+a*8}px) rotate(${k?g*(2+a*1.6):-.6}deg) scale(${z})`;h.style.zIndex=20-a;h.style.opacity=a>4?0:1;h.classList.toggle('foco',!k);h.classList.toggle('hoy',!k&&est!=='duerme')}return}
  /* a la izquierda, la página anterior; en la primera, de quién es el cuaderno */
  const R=RUTA[q],a=R[R.indexOf(c)-1],s=libro.querySelector('.d'),i=libro.querySelector('.i');i.innerHTML=a&&!suelta(a)?`<g opacity=".9">${hojaDe(q,a,estado(q,a),528)}</g>`:izq(q);s.innerHTML=hojaDe(q,c,est);
  if(dir)for(const e of [i,s])anim(e,[{opacity:0,transform:`translateX(${dir*40}px)`},{opacity:1,transform:'none'}],{d:.45});s.style.filter=est==='hoy'?'drop-shadow(0 0 16px rgba(255,200,80,.9))':''}
/* DO abre; SI y RE, a los lados. Una flecha en cada tecla lo recuerda */
const FL={59:'M19 5L8 15L19 25',60:'M9 5L24 15L9 25Z',62:'M11 5L22 15L11 25'};
function flechas(v,at=true,ad=true){for(const n in FL){const t=M.tec[n];if(!t)continue;let f=t.querySelector('.fl');if(!v){if(f)f.remove();continue}if(!f)f=M.el(t,'fl',`<svg viewBox="0 0 30 30" fill="${n==='60'?'#fff':'none'}" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="${FL[n]}"/></svg>`);f.classList.toggle('no',n==='59'?!at:n==='62'?!ad:false)}}
const tresTeclas=()=>{brilla([59,60,62]);for(const n of [59,62])if(M.tec[n])M.tec[n].classList.add('leve')};
async function cuaderno(q,seguir){S.quien=q;const n=lee().ninos[q],R=RUTA[q],ult=Math.min(R.length-1,R.indexOf(sigue(q)));let p=ult,hechas=R.filter(c=>n.hechas[c]).length;
  /* si la de hoy ya se tocó, el cuaderno abre en la última página vista */if(estado(q,R[p])==='duerme'&&p>0)p--;if(seguir)p=R.indexOf(seguir.c);
  const lugar=()=>flechas(true,p>0,p<ult);mitades(false);rango(48,71);fondo('mesa',.8);gente({},.5);titulo(false,.3);cam(800,450,1,.8);padEntra('pad-vela',.07);let est=estado(q,R[p]);muestra(q,R[p],est,1);mano(q,true);teclas(true,'chico');lugar();await dorm(.55);
  /* lo de hoy quedó a medias: DO sigue donde iba */
  if(seguir){const r=await esperaTecla(k=>[0,2,11].includes(k%12)?k%12:null,{dice:'E-seguimos',voz:'E-seguimos',auto:60,luz:tresTeclas});if(r===0){padSale(1.2);son('arpa','fx',0,.4);await cruza();return App.clase(seguir.c,seguir.m,{deInicio:true})}if(r===11&&p>0){p--;muestra(q,R[p],est=estado(q,R[p]),-1)}}
  let voz=null;if(!seguir&&est==='hoy')voz=suelta(R[p])?'E-hojas':'E-cuaderno';else if(p>0&&!n.cuaderno){voz='E-siresi';n.cuaderno=true;guarda()}
  let oido=null;for(;;){est=estado(q,R[p]);lugar();tresTeclas();const di=voz;voz=null;
    let k=null;const espera=esperaTecla(x=>[0,2,11].includes(x%12)?x%12:null,{dice:di,voz:est==='hoy'?(suelta(R[p])?'E-hojas':'E-cuaderno'):null,cada:14,auto:60,luz:tresTeclas}).then(v=>k=v);
    /* en una página vista suena lo que el niño tocó ese día, hasta que toque algo */
    if(est==='hecha'&&oido!==p&&!S.mirar){oido=p;await Promise.race([espera,dorm(1.3)]);if(k===null&&suena(q,R[p],()=>k!==null))0}
    await espera;callaTocado();
    if(k===2){if(p<ult){p++;muestra(q,R[p],estado(q,R[p]),1)}else voz='E-duerme';continue}
    if(k===11){if(p>0){p--;muestra(q,R[p],estado(q,R[p]),-1)}continue}
    if(est==='duerme'){voz='E-duerme';continue}
    if(est==='hecha'){brilla(60);await dice('E-denuevo',0);let r=null;M.oir(x=>{r=x%12});brilla(60);M.solo(async()=>M.dedo(60,now()+.6,.4));await cuando(()=>r!==null,8);M.oir(null);brilla(-1);if(r!==0)continue}
    padSale(1.4);son('arpa','fx',0,.4);
    if(R[p]==='1.1'&&q==='david'&&hechas&&!n.hechas['1.1'])await cose(q);
    await cruza();return App.clase(R[p],0,{deInicio:true,repite:est==='hecha'})}}
/* lo último que tocó en esa clase, con sus tiempos */
let sonando=[];const callaTocado=()=>{for(const s of sonando)try{s.g.gain.setTargetAtTime(0,now(),.12);s.stop(now()+.6)}catch(e){}sonando=[]};
function suena(q,c,fuera){const F=REG[c]?Registro.clase(q,REG[c]).filas.filter(f=>['obra','duo','melodia','eco'].includes(f.tipo)&&f.notas.length>=(c==='0.1'?1:3)):[];if(!F.length)return false;const f=[...F].reverse().find(f=>f.tipo==='obra')||(c==='0.1'?F.reduce((a,b)=>b.notas.length>=a.notas.length?b:a):F[F.length-1]),N=f.notas.filter(n=>n[2]!==null&&n[5]!=='mal').slice(0,16);if(!N.length)return false;
  dice('E-escuchalo',.1).then(()=>{if(fuera())return;let t=now()+.2,a=N[0][3];for(const x of N){t+=Math.min(1.2,(x[3]-a)/1000);a=x[3];const s=M.piano(x[2],.55,t),d=Math.max(.2,Math.min(2,(x[7]||450)/1000));s.g.gain.setTargetAtTime(0,t+d,.14);s.stop(t+d+.9);sonando.push(s)}},()=>{});return true}
/* Bach cose las ocho hojas y nace el cuaderno */
async function cose(q){teclas(false);mano(q,false);if(libro)libro.remove();fondo('mesa',.6);const c=M.el($('#esc'),'suelto','<img class="h" src="a/hojas.webp" alt="" style="position:absolute;left:470px;top:170px;width:660px"><img class="k" src="a/cerrado.webp" alt="" style="position:absolute;inset:0;width:1600px;height:900px;opacity:0"><svg viewBox="0 0 1600 900" style="position:absolute;inset:0;width:1600px;height:900px"><path d="M615 150V760" stroke="#f3d9a0" stroke-width="9" stroke-linecap="round" stroke-dasharray="34 26" fill="none" style="clip-path:inset(0 0 100% 0)"/></svg>');c.style.cssText='inset:0;z-index:0';$('#esc').insertBefore(c,$('#sol'));
  anim(c,[{opacity:0},{opacity:1}],{d:.6});await dorm(1);const [h,k,s]=c.children;anim(h,[{transform:'none',opacity:1},{transform:'scale(.6)',opacity:0}],{d:.9});anim(k,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{d:.9,delay:350,fill:'both'});await dorm(1.2);son('pluma','fx',0,.8);anim(s.firstChild,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],{d:1.8,easing:'steps(9)'});await dorm(1.9);chispas(800,430,46);campanitas(now());await dice('E-cosidas',.7);c.style.opacity=1}
/* al terminar la clase: otra vez el menú, en silencio. Cada niño puede tener su tableta, así que no se llama al hermano */
async function vuelve(){escena(.8);musica(.2,2);cam(800,450,1);cam(800,455,1.05,10);await dorm(.9);teclas(true,'chico');mitades(['david','sarah']);programa(now()+45,()=>callaMus(4));return entra(await quien(null,null))}
const DEMO={primera:()=>nuevo(),dia:()=>{const e=nuevo();e.portada='2000-01-01';e.ninos.sarah.hechas={'1.1':'2000-01-01'};e.ninos.david.hechas={'0.1':'2000-01-01'};e.ninos.sarah.cuaderno=true;return e},paginas:()=>{const e=DEMO.dia();e.ninos.sarah.cuaderno=false;return e},costura:()=>{const e=nuevo();for(const c of RUTA.david.filter(suelta))e.ninos.david.hechas[c]='2000-01-01';e.ninos.david.cuaderno=true;return e}};
window.Inicio={FOTO,lee,guarda,estado,sigue,otro,TIT,REG,RUTA,LISTAS,hoy,set demo(k){demo=k?DEMO[k]():null},get demo(){return demo},borrar(){real=nuevo();guarda()},
  /* papá deja el cuaderno en una clase: las de antes quedan hechas, y de ahí en adelante, por hacer. Lo tocado (Registro) no cambia */
  deja(q,c){const n=lee().ninos[q],R=RUTA[q],k=R.indexOf(c);if(k<0)return false;R.forEach((x,i)=>{if(i<k){if(!n.hechas[x]||n.hechas[x]===hoy())n.hechas[x]='2000-01-01'}else delete n.hechas[x]});n.sigue=null;guarda();return true},
  /* se acabó el tiempo: la próxima vez empieza esta misma clase, desde el comienzo. A la tercera se da por hecha, para que nadie se quede atrapado (repetir una o dos veces, Daniel, 23-dic). Devuelve si le toca otra vez */
  corta(q,c){const n=lee().ninos[q],K=n.cortes=n.cortes||{};if(n.hechas[c])return false;K[c]=(K[c]||0)+1;n.sigue=null;if(K[c]>2)n.hechas[c]=hoy();guarda();return K[c]<3},
  hecha(q,c){const n=lee().ninos[q];if(!n.hechas[c])n.hechas[c]=hoy();n.sigue=null;guarda()},avanza(q,c,m){const n=lee().ninos[q];n.sigue={c,m,dia:hoy()};guarda()}};
window.CLASES=window.CLASES||{};
const corta=()=>{mus=null;$('#esc').classList.remove('port');mitades(false);flechas(false);libro=null;sonando=[]};
/* el cierre amable de cualquier clase: se celebra lo tocado, se guarda, y ya. Nadie le dice que le faltó */
CLASES.amable={id:'amable',tit:'Cierre amable',packs:['base','inicio'],fotos:['mesa','abierto','cerrado','hojas'],gente:['b'],moms:[['Por hoy',async()=>{const {tic,otra}=App.amable,h=tic;fondo('mesa',.8);cam(800,450,1);teclas(false);padEntra('pad-vela',.1);
  const c=M.el($('#esc'),'suelto',h?'<img src="a/hojas.webp" alt="" style="position:absolute;left:500px;top:150px;width:600px">':'<img src="a/abierto.webp" alt="" style="position:absolute;inset:0;width:1600px;height:900px"><img src="a/cerrado.webp" alt="" style="position:absolute;inset:0;width:1600px;height:900px;opacity:0">'+`<svg viewBox="0 0 1600 900" style="position:absolute;inset:0;width:1600px;height:900px">${E.ORLA(528,440)}<text x="1077" y="385" font-family="Georgia,serif" font-style="italic" font-weight="700" fill="#3b2412" text-anchor="middle" font-size="${TIT[App.fin.id].length>16?32:42}">${TIT[App.fin.id]}</text>${E.ORLA(1077,440)}</svg>`);c.style.cssText='inset:0;opacity:0;transform-origin:50% 45%;z-index:0';$('#esc').insertBefore(c,$('#sol'));anim(c,[{opacity:0,transform:'translateY(-90px) scale(.72)'},{opacity:1,transform:'translateY(-90px) scale(.8)'}],{d:1.1});
  if(h){M.volar(1290,250,.95,1.3);campanitas(now()+.6)}await dorm(1.1);await dice(h?'F-amable':'Y-amable',.3);if(otra)await dice(h?'F-otraclase':'Y-otravez',.3);rango(60,72);teclas(true,'medio');await dice(h?'F-guarda':'Y-cierra',.05);await E.libres(1,{ej:'amable'});await dorm(.3);teclas(false);
  if(!h){const [a,z,v]=c.children;ve(v,0,.3);son('pagina','fx',0,.45);anim(a,[{opacity:1,transform:'scaleX(1)'},{opacity:0,transform:'scaleX(.5)'}],{d:.7});anim(z,[{opacity:0,transform:'scaleX(1.5)'},{opacity:1,transform:'none'}],{d:.7,delay:250,fill:'both'})}chispas(800,400,46);campanitas(now()+.2);await dorm(1.2);
  await dice(h?'J-pronto':S.quien==='david'?'pronto-d':'pronto-s',.4);ve('#noche',1,2);padSale(2.4);await dorm(2.1)}]]};
CLASES.inicio={id:'inicio',tit:'Inicio',packs:['base','inicio'],fotos:['portada','marca','mesa','abierto','cerrado','hojas','logo-m','cara-sarah','cara-david','puerta-abierta','organo-1','4-pluma'],gente:['b'],limpia:corta,moms:[
['La entrada',async()=>portada()],
['Primera vez',async()=>portada()],
['Cada día',async()=>portada()],
['El cuaderno',async()=>{fondo('mesa',.1);return cuaderno(S.quien)}],
['La costura',async()=>{S.quien='david';fondo('mesa',.1);await cose('david');await cruza();return App.clase('1.1',0,{deInicio:true})}],
['De vuelta al menú',async()=>vuelve()]]};
})();
