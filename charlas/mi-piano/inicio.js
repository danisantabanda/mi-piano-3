'use strict';
/* La entrada de cada día y el cuaderno de páginas. Tres teclas mandan: DO abre, SI vuelve, RE avanza. Toda orden se dice con voz. */
(()=>{
const {$,S,K,now,hasta,dorm,cuando,programa,anim,ve,fondo,cam,gente,teclas,dice,padEntra,padSale,son,toca,chispas,campanitas,brilla,turno,rango}=M;
const RUTA={david:['0.1','0.2','0.3','0.4','0.5','0.6','0.7','0.8','1.1','1.2','1.3'],sarah:['1.1','1.2','1.3']};
const TIT={'0.1':'Llega Tic','0.2':'Arriba y abajo','0.3':'Trenes de dos y tres','0.4':'Fuerte y suave','0.5':'La casita del DO','0.6':'La vecina RE','0.7':'Eco y estatua','0.8':'Mi primer concierto','1.1':'El cuaderno de Bach','1.2':'El sonido largo','1.3':'El silencio'};
const FOTO={'0.1':'puerta-abierta','1.1':'4-pluma','1.2':'organo-1'},LISTAS=['0.1','1.1','1.2'],REG={'0.1':'u00-p001','1.1':'u01-l001','1.2':'u01-l002'};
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
const salon=(d=.8,o={})=>{fondo('salon',d);gente({d:{x:445,y:866,s:.8,pose:'p1',...o.d},s:{x:1140,y:866,s:.84,pose:'p1',...o.s}},d)};
const subeNinos=(o={},d=.9)=>gente({d:{x:445,y:606,s:.6,pose:'p7',...o.d},s:{x:1140,y:606,s:.63,pose:'p7',...o.s}},d);
/* los dos tocan: cambian de cuadro con calma */
function tocan(seg){const F=['p1','p2','p3','p4'];for(let t=.5,i=0;t<seg;t+=.62,i++)programa(now()+t,()=>{const g=M.GENTE;if(g.d.pose&&F.includes(g.d.pose))g.d.pose=F[(i*3)%4];if(g.s.pose&&F.includes(g.s.pose))g.s.pose=F[(i+2)%4]})}
async function esperaTecla(ok,{voz,cada=8,tope=2,auto,luz}={}){let r=null,ult=now(),d=0;turno('nino');luz&&luz();M.oir(n=>{ult=now();const z=ok(n);if(z!==false&&z!==undefined&&z!==null)r={v:z}});M.solo(async()=>M.dedo(auto,now()+1,.4));
  while(!r){await cuando(()=>r,1);if(!r&&now()-ult>cada&&voz&&d<tope){d++;ult=now();await dice(voz,0);luz&&luz()}if(!r&&now()-ult>18&&d>=tope&&!M.midi&&!S.mirar&&!S.avisoCable&&M.hayMidi){S.avisoCable=true;await dice('E-conecta',0)}}
  M.oir(null);brilla(-1);turno(null);await M.suelto(1);return r.v}
async function portada(larga){
  const e=lee();$('#marcaM').style.zIndex=5;ve('#marcaM',1,.01);musica(larga?.34:.26,2.5);salon(.1);cam(800,430,1.22);await dorm(larga?1.7:.5);tocan(30);ve('#marcaM',0,1.3);cam(800,450,1,larga?5:2.6);await dorm(larga?3.6:1.5);
  subeNinos({d:{pose:'p1'},s:{pose:'p1'}},1.1);teclas(true,'medio');await dorm(.7);await dice('E-tocado',0);
  await esperaTecla(n=>n%12===0,{voz:'E-tocado',auto:60,luz:()=>brilla(60)});
  /* el primer DO: la luz recorre el salón y la música baja */
  son('arpa','fx',now(),.5);musica(.09,1);anim('#sol',[{opacity:0,transform:'translateX(-900px) scale(.6)'},{opacity:.6,transform:'translateX(0) scale(.8)',offset:.5},{opacity:0,transform:'translateX(900px) scale(.6)'}],{d:1.8});subeNinos({},.5);e.portada=hoy();guarda();await dorm(.9);
  return quien(larga)}
function mitades(v){const t=$('#kb');t.querySelectorAll('.medio').forEach(x=>x.remove());if(!v)return;[['david',0,37.5],['sarah',37.5,62.5]].forEach(([q,l,w])=>{const d=M.el(t,'medio',`<i style="background-image:url(a/cara-${q}.webp)"></i>`);d.style.left=l+'%';d.style.width=w+'%';setTimeout(()=>d.classList.add('on'),30)})}
async function quien(explica){teclas(true,'medio');M.cual(true);mitades(true);await dice('E-quientoca',.1);if(explica)await dice('E-abajoarriba',0);
  const q=await esperaTecla(n=>n<=64?'david':'sarah',{voz:'E-abajoarriba',cada:explica?8:4,auto:S.quien==='david'?60:69});M.cual(false);mitades(false);teclas(false);callaMus(2);await acerca(q);
  return entra(q)}
/* el elegido se queda y la cámara va hacia su piano */
async function acerca(q){S.quien=q;App.pinta();const d=q==='david';gente({d:d?{x:560,y:780,s:.86,pose:'p5'}:{x:300,y:640,s:.5,pose:'p1'},s:d?{x:1330,y:640,s:.5,pose:'p1'}:{x:1040,y:780,s:.9,pose:'p8'}},1.1);campanitas(now()+.1);cam(d?520:1080,470,1.28,1.8);await dorm(1.5)}
/* después de elegir: directo a la clase, seguir donde iban, o el cuaderno */
async function entra(q){const n=lee().ninos[q],s=n.sigue;
  if(s&&s.dia===hoy()&&s.m>0&&LISTAS.includes(s.c)){fondo('mesa',.8);gente({},.6);cam(800,450,1,.8);muestra(q,s.c,'hoy',0);teclas(true,'medio');await dorm(.7);await dice('E-seguimos',0);const r=await esperaTecla(k=>k%12===0?'si':k%12===2||k%12===11?'no':null,{voz:'E-seguimos',auto:60,luz:()=>brilla(60)});await cruza();if(r==='si')return App.clase(s.c,s.m,{deInicio:true})}
  if(!Object.keys(n.hechas).length&&estado(q,sigue(q))==='hoy'){await cruza();return App.clase(sigue(q),0,{deInicio:true})}
  return cuaderno(q)}
const cruza=async()=>{teclas(false);anim('#velo',[{opacity:0},{opacity:1}],{d:.7});await dorm(.75);App.velo=true};
/* ---------- el cuaderno ---------- */
let libro=null;
const sello=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(-8)"><circle r="${r}" fill="#8a1414"/><circle r="${r*.84}" fill="none" stroke="#f3d9a0" stroke-width="2.5" opacity=".75"/><text y="${r*.26}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="${r*.74}" fill="#f3d9a0">JSB</text></g>`;
const partes=t=>{const p=t.split(' ');if(t.length<17)return[t];let a='',b='';for(const w of p)if((a+' '+w).trim().length<=t.length/2+3&&!b)a=(a+' '+w).trim();else b=(b+' '+w).trim();return[a,b]};
function hojaDe(q,c,est){const cx=1077,F='font-family="Georgia,serif" font-weight="700" text-anchor="middle"',t=partes(TIT[c]),R=REG[c]?Registro.clase(q,REG[c]):null,d=est==='duerme';
  const cs=[...new Set((R?R.notas:[]).map(n=>E.nom(n)).filter(Boolean))].sort((a,b)=>'DO RE MI FA SOL LA SI'.split(' ').indexOf(a)-'DO RE MI FA SOL LA SI'.split(' ').indexOf(b));
  return`<g class="hj">${`<text x="${cx}" y="206" ${F} font-size="36" fill="#a3761a">${c}</text>`}${t.map((x,i)=>`<text x="${cx}" y="${258+i*48}" ${F} font-style="italic" font-size="46" fill="${d?'#a08a6a':'#3b2412'}">${x}</text>`).join('')}
  <clipPath id="vñ"><rect x="${cx-172}" y="${t.length>1?328:290}" width="344" height="196" rx="16"/></clipPath>${FOTO[c]?`<image href="a/${FOTO[c]}.webp" x="${cx-176}" y="${t.length>1?328:290}" width="352" height="198" preserveAspectRatio="xMidYMid slice" clip-path="url(#vñ)" ${d?'opacity=".28" style="filter:grayscale(1) brightness(.7)"':''}/>`:`<rect x="${cx-172}" y="${t.length>1?328:290}" width="344" height="196" rx="16" fill="#d9c79c" opacity=".6"/>`}
  <rect x="${cx-172}" y="${t.length>1?328:290}" width="344" height="196" rx="16" fill="none" stroke="${d?'#b9a070':'#c9971a'}" stroke-width="5"/>
  ${est==='hecha'?sello(cx+168,t.length>1?512:474,46)+cs.map((k,i)=>`<circle cx="${cx-(cs.length-1)*23+i*46}" cy="574" r="17" fill="${E.COL[k]}" stroke="#3b2412" stroke-width="3"/>`).join(''):''}
  ${d?`<g stroke="#5c1218" stroke-width="4" stroke-linejoin="round"><path d="M${cx-196} ${t.length>1?410:372}H${cx+196}V${t.length>1?446:408}H${cx-196}Z" fill="#c8323a"/><path d="M${cx} ${t.length>1?428:390}c-44-52-92-28-74 4c10 20 48 16 74-4zM${cx} ${t.length>1?428:390}c44-52 92-28 74 4c-10 20-48 16-74-4z" fill="#d9434a"/><circle cx="${cx}" cy="${t.length>1?428:390}" r="14" fill="#e2555b"/></g>`:''}</g>`}
const izq=q=>{const N=q==='david'?'David':'Sarah';return`<image href="a/cara-${q}.webp" x="393" y="186" width="270" height="270"/><text x="528" y="506" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="40" text-anchor="middle" fill="#3b2412">El cuaderno</text><text x="528" y="552" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="40" text-anchor="middle" fill="#3b2412">de ${N}</text>${E.ORLA(528,590)}`};
/* hojas sueltas: los preludios de David todavía no son cuaderno */
const suelta=c=>c.startsWith('0.');
function muestra(q,c,est,dir=1){const hoja=suelta(c);if(!libro||!libro.isConnected||libro.dataset.t!==String(hoja)){if(libro)libro.remove();libro=M.el($('#esc'),'suelto');libro.dataset.t=hoja;libro.style.cssText='inset:0;transform:translateY(-108px) scale(.78);transform-origin:50% 45%;z-index:0';$('#esc').insertBefore(libro,$('#sol'));
    libro.innerHTML=hoja?`<img src="a/hojas.webp" alt="" style="position:absolute;left:150px;top:250px;width:560px;filter:drop-shadow(0 16px 16px rgba(50,20,0,.4))"><svg viewBox="0 0 1600 900" style="position:absolute;inset:0;width:1600px;height:900px;filter:drop-shadow(0 16px 18px rgba(50,20,0,.4))"><path d="M824 98L980 90L1120 98L1230 88L1332 98L1338 300L1330 480L1338 690L1220 698L1060 690L920 700L818 690L824 480L814 280Z" fill="#f8ebc6" stroke="#8a5a1c" stroke-width="6" stroke-linejoin="round"/><rect x="852" y="126" width="450" height="534" rx="12" fill="none" stroke="#c9971a" stroke-width="3.5"/></svg><svg class="d" viewBox="0 0 1600 900" style="position:absolute;inset:0;width:1600px;height:900px"></svg>`:`<img src="a/abierto.webp" alt="" style="position:absolute;inset:0;width:1600px;height:900px"><svg viewBox="0 0 1600 900" style="position:absolute;inset:0;width:1600px;height:900px">${izq(q)}</svg><svg class="d" viewBox="0 0 1600 900" style="position:absolute;inset:0;width:1600px;height:900px;transform-origin:52% 50%"></svg>`;anim(libro,[{opacity:0},{opacity:1}],{d:.7})}
  const s=libro.querySelector('.d');s.innerHTML=hojaDe(q,c,est);if(dir){son('pagina','fx',0,.45);anim(s,[{opacity:0,transform:`translateX(${dir*46}px)`},{opacity:1,transform:'none'}],{d:.45})}
  s.style.filter=est==='hoy'?'drop-shadow(0 0 16px rgba(255,200,80,.9))':''}
const tresTeclas=()=>{brilla([59,60,62]);for(const n of [59,62])if(M.tec[n])M.tec[n].classList.add('leve')};
async function cuaderno(q){S.quien=q;const n=lee().ninos[q],R=RUTA[q],ult=Math.min(R.length-1,R.indexOf(sigue(q)));let p=ult,hechas=R.filter(c=>n.hechas[c]).length;
  /* si la de hoy ya se tocó, el cuaderno abre en la última página vista */if(estado(q,R[p])==='duerme'&&p>0)p--;
  fondo('mesa',.9);gente({},.7);cam(800,450,1,.9);padEntra('pad-vela',.07);rango(59,72);let est=estado(q,R[p]);muestra(q,R[p],est,1);await dorm(.6);teclas(true,'medio');await dorm(.5);
  if(est==='hoy')await dice(suelta(R[p])?'E-hojas':'E-cuaderno',.1);if(p>0&&(!n.cuaderno||est!=='hoy')){tresTeclas();await dice('E-siresi',0);n.cuaderno=true;guarda()}
  let oido=null;for(;;){est=estado(q,R[p]);tresTeclas();
    let k=null;const espera=esperaTecla(x=>[0,2,11].includes(x%12)?x%12:null,{voz:est==='hoy'?(suelta(R[p])?'E-hojas':'E-cuaderno'):null,cada:14,auto:60,luz:tresTeclas}).then(v=>k=v);
    /* en una página vista suena lo que el niño tocó ese día, hasta que toque algo */
    if(est==='hecha'&&oido!==p&&!S.mirar){oido=p;await Promise.race([espera,dorm(1.3)]);if(k===null&&suena(q,R[p],()=>k!==null))0}
    await espera;callaTocado();
    if(k===2){if(p<ult){p++;muestra(q,R[p],estado(q,R[p]),1)}else{await dice('E-duerme',0)}continue}
    if(k===11){if(p>0){p--;muestra(q,R[p],estado(q,R[p]),-1)}continue}
    if(est==='duerme'){await dice('E-duerme',0);continue}
    if(est==='hecha'){brilla(60);await dice('E-denuevo',0);let r=null;M.oir(x=>{r=x%12});brilla(60);M.solo(async()=>M.dedo(60,now()+.6,.4));await cuando(()=>r!==null,8);M.oir(null);brilla(-1);if(r!==0)continue}
    padSale(1.4);son('arpa','fx',0,.4);
    if(R[p]==='1.1'&&q==='david'&&hechas&&!n.hechas['1.1'])await cose(q);
    await cruza();return App.clase(R[p],0,{deInicio:true,repite:est==='hecha'})}}
/* lo último que tocó en esa clase, con sus tiempos */
let sonando=[];const callaTocado=()=>{for(const s of sonando)try{s.g.gain.setTargetAtTime(0,now(),.12);s.stop(now()+.6)}catch(e){}sonando=[]};
function suena(q,c,fuera){const F=REG[c]?Registro.clase(q,REG[c]).filas.filter(f=>['obra','duo','melodia','eco'].includes(f.tipo)&&f.notas.length>=(c==='0.1'?1:3)):[];if(!F.length)return false;const f=[...F].reverse().find(f=>f.tipo==='obra')||F[F.length-1],N=f.notas.filter(n=>n[2]!==null&&n[5]!=='mal').slice(0,16);if(!N.length)return false;
  dice('E-escuchalo',.1).then(()=>{if(fuera())return;let t=now()+.2,a=N[0][3];for(const x of N){t+=Math.min(1.2,(x[3]-a)/1000);a=x[3];const s=M.piano(x[2],.55,t),d=Math.max(.2,Math.min(2,(x[7]||450)/1000));s.g.gain.setTargetAtTime(0,t+d,.14);s.stop(t+d+.9);sonando.push(s)}},()=>{});return true}
/* Bach cose las ocho hojas y nace el cuaderno */
async function cose(q){teclas(false);if(libro)libro.remove();fondo('mesa',.6);const c=M.el($('#esc'),'suelto','<img class="h" src="a/hojas.webp" alt="" style="position:absolute;left:470px;top:170px;width:660px"><img class="k" src="a/cerrado.webp" alt="" style="position:absolute;inset:0;width:1600px;height:900px;opacity:0"><svg viewBox="0 0 1600 900" style="position:absolute;inset:0;width:1600px;height:900px"><path d="M615 150V760" stroke="#f3d9a0" stroke-width="9" stroke-linecap="round" stroke-dasharray="34 26" fill="none" style="clip-path:inset(0 0 100% 0)"/></svg>');c.style.cssText='inset:0;z-index:0';$('#esc').insertBefore(c,$('#sol'));
  anim(c,[{opacity:0},{opacity:1}],{d:.6});await dorm(1);const [h,k,s]=c.children;anim(h,[{transform:'none',opacity:1},{transform:'scale(.6)',opacity:0}],{d:.9});anim(k,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{d:.9,delay:350,fill:'both'});await dorm(1.2);son('pluma','fx',0,.8);anim(s.firstChild,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],{d:1.8,easing:'steps(9)'});await dorm(1.9);chispas(800,430,46);campanitas(now());await dice('E-cosidas',.7);c.style.opacity=1}
/* al terminar la clase: le toca al hermano, o buenas noches */
async function relevo(q){const o=otro(q),toca1=estado(o,sigue(o))==='hoy';S.quien=q;salon(.7);cam(800,450,1);await dorm(.8);if(!toca1){gente({d:{x:445,y:866,s:.8,pose:'p7'},s:{x:1140,y:866,s:.84,pose:'p7'}},.4);await dorm(1.6);$('#marcaM').style.zIndex=5;ve('#marcaM',1,1.8);await dorm(2.4);return App.reposo()}
  const d=o==='david';subeNinos({d:{pose:d?'p5':'p1',...(d?{s:.66}:{s:.52})},s:{pose:d?'p1':'p8',...(d?{s:.54}:{s:.7})}},.9);campanitas(now()+.3);await dorm(1);teclas(true,'medio');mitades(true);await dice(d?'E-david':'E-sarah',.1);M.cual(true);S.quien=o;
  const r=await esperaTecla(n=>n<=64?'david':'sarah',{voz:'E-abajoarriba',cada:12,auto:d?60:69});M.cual(false);mitades(false);teclas(false);await acerca(r);return entra(r)}
const DEMO={primera:()=>nuevo(),dia:()=>{const e=nuevo();e.portada='2000-01-01';e.ninos.sarah.hechas={'1.1':'2000-01-01'};e.ninos.david.hechas={'0.1':'2000-01-01'};e.ninos.sarah.cuaderno=true;return e},paginas:()=>{const e=DEMO.dia();e.ninos.sarah.cuaderno=false;return e},costura:()=>{const e=nuevo();for(const c of RUTA.david.slice(0,8))e.ninos.david.hechas[c]='2000-01-01';e.ninos.david.cuaderno=true;return e}};
window.Inicio={lee,guarda,estado,sigue,otro,TIT,REG,RUTA,LISTAS,hoy,set demo(k){demo=k?DEMO[k]():null},get demo(){return demo},borrar(){real=nuevo();guarda()},
  hecha(q,c){const n=lee().ninos[q];if(!n.hechas[c])n.hechas[c]=hoy();n.sigue=null;guarda()},avanza(q,c,m){const n=lee().ninos[q];n.sigue={c,m,dia:hoy()};guarda()}};
window.CLASES=window.CLASES||{};
const corta=()=>{mus=null;libro=null;sonando=[]};
CLASES.inicio={id:'inicio',tit:'Inicio',packs:['base','inicio'],fotos:['salon','mesa','abierto','cerrado','hojas','logo-m','cara-sarah','cara-david','puerta-abierta','organo-1','4-pluma'],gente:['s','d'],limpia:corta,moms:[
['La entrada',async()=>portada(!lee().portada)],
['Primera vez',async()=>portada(true)],
['Cada día',async()=>portada(false)],
['El cuaderno',async()=>{fondo('mesa',.1);return cuaderno(S.quien)}],
['La costura',async()=>{S.quien='david';await cose('david');await cruza();return App.clase('1.1',0,{deInicio:true})}],
['Le toca al otro',async()=>relevo(S.quien)]]};
})();
