'use strict';
/* Clase 1 · El oso y el grillo. Escaleta: PILOTO.md. Lo nuevo: una cuerda suelta y una caricia.
   Meta: al terminar, el niño acompañó una canción completa. No se enseñan nombres de cuerdas, trastes ni acordes. */
const GUI=(()=>{
const {$,el,S,K,now,hasta,dorm,cuando,programa,ve,fondo,cam,gente,volar,chispas,campanitas,late}=M,esc=$('#esc');
const ondaC=el(esc,'','<canvas width="600" height="150"></canvas>');ondaC.id='onda';const aire=el(esc,'');aire.id='aire';
const ya=document.createElement('button');ya.id='ya';ya.textContent='Ya la tocó';esc.appendChild(ya);ya.addEventListener('click',()=>Oreja.adulto());
let hechos={};
const mide=()=>!!(Oreja.hay&&Oreja.cal);
/* dice una frase. Si ya hay voz grabada con ese nombre, suena; si no, queda escrita el tiempo de leerla (así se prueba antes de grabar) */
let turno=0;
/* dónde va el letrero: nunca encima de Tic ni de los niños */
function letrero(){const a=K.de?K.a:K,hay=K.on&&a.y>60;esc.classList.toggle('tic-habla',hay);esc.classList.toggle('sin-tic',!hay&&!!M.GENTE.s.z.o);if(!hay){esc.style.removeProperty('--lx');return}
  const izq=a.x<500,ninos=M.GENTE.s.z.o||M.GENTE.d.z.o,x=izq?110:Math.round(a.x+112*a.z+26);esc.style.setProperty('--lx',x+'px');esc.style.setProperty('--lb',(izq?470:570)+'px');esc.style.setProperty('--lw',(izq?620:(ninos?1262:1540)-x)+'px')}
async function di(k,extra=.25){letrero();if(M.buf[k])return M.dice(k,extra,'t');const x=TXG[k]||M.TX[k]||k,c=$('#cart'),i=c.querySelector('i'),mio=++turno;i.className='t';CARA(i,'a/t-cerrada.webp');c.querySelector('span').textContent=x;c.classList.add('on');K.habla=now();
  await dorm(Math.max(1.5,x.split(/\s+/).length*.36+.75)+extra);if(turno===mio)c.classList.remove('on')}
/* ---------- los niños tocan con él ---------- */
const pose=(p,d=.9)=>gente({s:{x:158,y:688,s:.62,pose:p},d:{x:1442,y:688,s:.62,pose:p}},d);
const pp=(q,p)=>{if(M.GENTE[q].pose)M.GENTE[q].pose=p};
const rasgan=at=>{programa(at-.22,()=>{pp('s','p2');pp('d','p2')});programa(at+.04,()=>{pp('s','p3');pp('d','p3')});programa(at+.75,()=>{pp('s','p1');pp('d','p1')})};
const cantan=v=>{pp('s',v?'p7':'p1');pp('d',v?'p7':'p1')};
const escena=(b='casita-tarde')=>{fondo(b,.8)};
/* ---------- pedir algo y esperarlo, sin atrapar ----------
   q: 'cuerda' (dice cuál) · 'caricia' (cualquier golpe) · 'apagado'
   Ayudas: a los 5 s brilla más; a los 12 s la app lo muestra; a los 24 s lo muestra otra vez; a los 40 s se sigue con cariño. */
async function pide({q='cuerda',c=6,veces=1,luz=true,ej,hab,busca=false,muestra=true,alSonar}){const f=RegistroG.abrir({nino:S.quien,clase:'g1',escena:'g1.'+(S.act+1),ej,hab,guia:luz?'luz':'oido'});let ok=0,sellos=[],seguidas=0;
  const enciende=(fu=false)=>{if(!luz&&!fu)return;if(q==='cuerda'){G.pide([c],fu);G.animal('oso',c===6,c===6);G.animal('grillo',c===1,c===1)}else if(q==='caricia'){G.flecha('pide');G.pide([4,3,2,1],fu)}else G.palma(true)};
  const ensena=async()=>{Oreja.cierra();G.calla();await dorm(.15);if(q==='cuerda'){G.toca(c||3,now(),.85);await dorm(1.1)}else if(q==='caricia'){G.caricia(now());await dorm(1.1)}else{G.caricia(now());await dorm(.8);G.palma(true);G.apaga();await dorm(.6)}G.calla();await dorm(.3)};
  try{for(let v=0;v<veces;v++){f.pide();let ev=null,ayuda=0,mal=0,res=null;enciende();const T=now();
    const abre=()=>Oreja.abre({tipo:q==='cuerda'&&c?'cuerda':'ataque',cuerda:c||6,apagado:q==='apagado',/* una caricia en pantalla empieza por una cuerda: que la caricia gane */f:e=>{if(!ev||e.tipo==='caricia')ev=e}});abre();
    while(!res){/* si nadie viene tocando, se acompaña sin alargar la espera */const topes=S.callado?[4,10]:[5,12,24,40],ult=topes.length,falta=topes[Math.min(ayuda,ult-1)]-(now()-T);await cuando(()=>ev,Math.max(.05,falta));
      if(!ev){ayuda++;f.ayuda(ayuda);if(ayuda===1)enciende(true);if(!mide()||ayuda>=2)ya.classList.add('on');if((ayuda===2||ayuda===3)&&ayuda<ult&&muestra){await ensena();enciende(true);ev=null;abre()}if(ayuda>=ult){res='omitida';S.callado=true;f.anota(q==='cuerda'?c:q,null,'omitida','sin_comprobar')}continue}
      const e=ev;ev=null;S.callado=false;
      if(e.sello==='adulto'){res='ok';f.anota(q==='cuerda'?c:q,null,'ok','adulto');sellos.push('adulto')}
      else if(q==='caricia'){if(e.tipo==='apagado')continue;if(e.sello==='pantalla'&&e.tipo!=='caricia')continue;for(const n of[4,3,2,1])G.brilla(n,'oro');res='ok';f.anota('caricia',null,'ok',e.sello);sellos.push(e.sello)}
      else if(q==='apagado'){if(e.tipo!=='apagado')continue;for(const n in G.cuerdas)G.cuerdas[n].corta=true;res='ok';f.anota('apagado',null,'ok',e.sello);sellos.push(e.sello)}
      else if(!c){if(e.tipo==='apagado')continue;if(e.sello!=='pantalla')for(const n of[4,3,2])G.brilla(n,'oro',.6);res='ok';f.anota('libre',e.cuerda||null,'ok',e.sello);sellos.push(e.sello)}
      else if(e.tipo!=='cuerda')continue;
      else if(e.cuerda===c){if(e.sello!=='pantalla')G.brilla(e.cuerda||6,'oro');res='ok';f.anota(c,e.cuerda,'ok',e.sello);sellos.push(e.sello)}
      else if(!e.cuerda){/* sonó algo, pero no se pudo saber qué: no es un error del niño. A la segunda, se sigue */if(++seguidas>=2){G.brilla(c,'plata');res='dudosa';f.anota(c,null,'no_se_pudo_oir','ataque');sellos.push('sin_comprobar')}else{G.brilla(c,'plata',.6)}}
      else{mal++;f.anota(c,e.cuerda,'mal',e.sello);if(e.sello!=='pantalla')G.brilla(e.cuerda,'plata');if(mal<=2){Oreja.cierra();await dorm(.35);await di(e.cuerda===1&&c===6?'g1-fue-grillo':e.cuerda===6&&c===1?'g1-fue-oso':'g1-fue-otra',0);enciende(true);ev=null;abre()}else if(mal>=5){res='dudosa';sellos.push('sin_comprobar')}else enciende(true)}}
    if(res==='ok'){ok++;seguidas=0;if(alSonar)alSonar(v)}ya.classList.remove('on');G.pide();G.flecha();
    /* se oye hasta que casi se acaba: la guitarra también enseña a escuchar */if(v<veces-1&&res!=='omitida')await dorm(q==='caricia'?.75:.55);if(res==='omitida')break}
  }finally{Oreja.cierra();ya.classList.remove('on');G.pide();G.flecha();G.palma(false);G.animal('oso',q==='cuerda'&&c===6&&luz);G.animal('grillo',q==='cuerda'&&c===1&&luz);f.cerrar()}
  const k=S.act+1;hechos[k]=hechos[k]||[];hechos[k].push(...sellos);return{ok,sellos,veces}}
/* seguir el pulso: en silencio, para que la oreja oiga solo la guitarra */
async function pulso({compases=8,bpm=76}){const per=60/bpm,f=RegistroG.abrir({nino:S.quien,clase:'g1',escena:'g1.'+(S.act+1),ej:'pulso-'+bpm,hab:'r-pulso',guia:'tic'}),t0=await Banda.cuenta(per);let hits=Array(compases).fill(null);await hasta(t0-per*.55);
  Oreja.abre({tipo:'ataque',f:e=>{if(e.sello==='pantalla'&&e.tipo!=='caricia'&&e.tipo!=='cuerda')return;if(e.tipo==='apagado')return;const x=(e.t-t0)/(4*per),k=Math.max(0,Math.min(compases-1,Math.round(x))),des=Math.round((e.t-t0-k*4*per)*1000);if(hits[k]&&Math.abs(hits[k].des)<=Math.abs(des))return;const bien=Math.abs(des)<=(S.lento?330:260);if(bien||!hits[k])hits[k]={des,bien,sello:e.sello};if(bien){for(const n of[4,3,2,1])G.brilla(n,'oro');G.flecha('oro')}}});
  for(let k=0;k<compases;k++)for(let b=0;b<4;b++){const at=t0+(k*4+b)*per;programa(at,x=>late(x,per));if(!b){programa(at-per*.9,()=>G.flecha('pide'));rasgan(at)}if(b===1)programa(at+per*.4,()=>G.flecha())}
  await hasta(t0+(compases*4-.6)*per);Oreja.cierra();G.flecha();hits.forEach((h,k)=>{f.pide();f.anota('uno',null,h?(h.bien?'ok':'mal'):mide()?'omitida':'no_se_pudo_oir',h?h.sello:'sin_comprobar',h&&h.des)});f.cerrar();const n=hits.filter(h=>h&&h.bien).length,k=S.act+1;hechos[k]=(hechos[k]||[]).concat(hits.filter(h=>h&&h.bien).map(h=>h.sello));return n}
/* una canción con banda. La canción nunca se corta. Con parlante solo se escucha donde la banda calla;
   con audífonos, en cada golpe. Lo que no se pudo comprobar queda en plata */
async function cancion(id,{vueltas=1,bpm,cuenta=true}={}){const c=CANCIONES[id],b=bpm||c.bpm,per=60/b,k0=S.act+1,f=RegistroG.abrir({nino:S.quien,clase:'g1',escena:'g1.'+k0,ej:id,hab:id==='oso-grillo'?'g-entrada':'g-acompana',guia:'cancion'});let sellos=[],oidas=0,total=0;
  let t0=cuenta?await Banda.cuenta(per):now()+per;
  for(let v=0;v<vueltas;v++){Banda.limpiaMarcas();let cola=[];
    const fin=Banda.vuelta(id,t0,{bpm:b,alGolpe:(k,b,at,m)=>{const o={k,b,at,m,h:null};cola.push(o);total++;const solo=(c.solo||[]).includes(k),mic=mide()&&(solo||Oreja.E.audifonos);
      if(m.q==='cuerda'){G.pide([m.c],true);G.animal('oso',m.c===6,true);G.animal('grillo',m.c===1,true)}else{G.flecha('pide')}
      /* la oreja solo se abre si de verdad puede distinguir la guitarra; la pantalla se atiende siempre */
      Oreja.abre({tipo:mic&&m.q==='cuerda'&&solo?'cuerda':'ataque',cuerda:m.c||6,f:e=>{if(e.sello!=='pantalla'&&!mic)return;const o=cola.find(o=>!o.h&&Math.abs(e.t-o.at)<per*.95);if(!o||e.tipo==='apagado')return;if(o.m.q==='cuerda'&&e.cuerda&&e.cuerda!==o.m.c)return;o.h=e;oidas++;const dudo=o.m.q==='cuerda'&&!e.cuerda;sellos.push(dudo?'sin_comprobar':e.sello);Banda.marca(o.k,o.b,'oro');if(o.m.q==='caricia')G.flecha('oro');if(e.sello!=='pantalla')(o.m.q==='caricia'?[4,3,2,1]:[o.m.c]).forEach(n=>G.brilla(n,dudo?'plata':'oro'));f.pide();f.anota(o.m.q==='cuerda'?o.m.c:'caricia',e.cuerda||null,dudo?'no_se_pudo_oir':'ok',dudo?'sin_comprobar':e.sello,Math.round((e.t-o.at)*1000))}});
      if(m.q==='caricia')rasgan(at);programa(at+per*.95,()=>{if(!o.h){Banda.marca(k,b,'plata');f.pide();f.anota(m.q==='cuerda'?m.c:'caricia',null,mic?'omitida':'no_se_pudo_oir','sin_comprobar');if(!mic)sellos.push('sin_comprobar')}G.pide();if(m.q==='caricia')G.flecha();else{G.animal('oso',m.c===6);G.animal('grillo',m.c===1)}})}});
    await hasta(fin-.05);t0=fin;if(v<vueltas-1&&vueltas>1&&S.entreVueltas){const g=S.entreVueltas;S.entreVueltas=null;Oreja.cierra();await dorm(.9);await g();t0=await Banda.cuenta(per)}}
  await dorm(.9);Oreja.cierra();G.pide();G.flecha();f.cerrar();hechos[k0]=(hechos[k0]||[]).concat(sellos);return{oidas,total}}
/* la muestra: la app toca y canta con la flauta; el niño solo oye */
async function muestra(id){const per=60/CANCIONES[id].bpm;Oreja.cierra();const t0=now()+.4,fin=Banda.vuelta(id,t0,{guia:true,alGolpe:(k,b,at,m)=>{if(m.q==='caricia')rasgan(at)}});await hasta(fin+.3)}
/* una nota larga, y su dibujo mientras suena */
async function larga({cuerda=3,intentos=3}){const f=RegistroG.abrir({nino:S.quien,clase:'g1',escena:'g1.'+(S.act+1),ej:'nota-larga',hab:'g-sonido',guia:'luz'}),x=ondaC.querySelector('canvas').getContext('2d'),sr=()=>Oreja.mic.sampleRate;let sellos=[];
  for(let v=0;v<intentos;v++){let ev=null;f.pide();x.clearRect(0,0,600,150);pinta(x,v);G.pide([cuerda]);Oreja.abre({tipo:'cuerda',cuerda,f:e=>{if(!ev)ev=e}});await cuando(()=>ev,8);if(!ev){G.pide([cuerda],true);ya.classList.add('on');await cuando(()=>ev,14)}ya.classList.remove('on');G.pide();if(!ev){f.anota(cuerda,null,'omitida','sin_comprobar');Oreja.cierra();break}
    const e=ev,bien=e.cuerda===cuerda;if(e.sello!=='pantalla')G.brilla(e.cuerda||cuerda,bien?'oro':'plata');const T=now();let dur=0;pinta(x,v);
    /* con micrófono se dibuja el sonido de verdad; sin él, el de la cuerda grabada */const real=e.sello==='mic'&&mide(),piso=real?Oreja.cal.ruidoRms*2.4:0;let pmax=.001;
    while(now()-T<4.2){const t=now()-T,a=real?Oreja.E.nivel:.09*Math.exp(-t*.95);pmax=Math.max(pmax,a);const h=Math.min(1,a/pmax);x.fillStyle=t>2?'#c9971a':'#2f62dc';x.beginPath();x.arc(10+t/4.2*580,75,3,0,7);x.fill();x.fillRect(7+t/4.2*580,75-h*66,6,h*132);if(a>piso*1&&h>.06)dur=t;else if(real&&t>.6)break;await dorm(.045)}
    const s=e.sello==='adulto'||e.sello==='pantalla'?e.sello:bien?'mic':'sin_comprobar';f.anota(cuerda,e.cuerda||null,s==='sin_comprobar'?'no_se_pudo_oir':'ok',s,Math.round(dur*1000));sellos.push(s);Oreja.cierra();await dorm(.5)}
  f.cerrar();const k=S.act+1;hechos[k]=(hechos[k]||[]).concat(sellos)}
const pinta=(x)=>{x.fillStyle='rgba(120,80,30,.25)';x.fillRect(0,74,600,2)};
function limpia(){G.limpia();ya.textContent='Ya la tocó';esc.classList.remove('tic-habla','sin-tic');esc.classList.remove('abrazo');Banda.quita();Banda.calla();Oreja.cierra();ondaC.classList.remove('on');aire.classList.remove('on');aire.getAnimations().forEach(a=>a.cancel());ya.classList.remove('on');$('#oreja').classList.remove('on');S.entreVueltas=null}
return{linea(){const x=ondaC.querySelector('canvas').getContext('2d');x.clearRect(0,0,600,150);pinta(x)},di,pose,pp,rasgan,cantan,escena,pide,pulso,cancion,muestra,larga,limpia,mide,ondaC,aire,get hechos(){return hechos},nueva(){hechos={}}}})();

(()=>{
const {$,S,K,now,dorm,programa,ve,fondo,cam,volar,chispas,campanitas,padEntra,padSale,anim}=M,{di,pose,pide,pulso,cancion,muestra,larga,escena,cantan,hechos}=GUI;
const TICA=[800,300,.9];
/* sin Tic: en las canciones no cabe entero, así que sale volando */
const con=(b='casita-tarde-blur',tic=TICA)=>{fondo(b,.8);G.entra();K.casa=tic;if(!tic){if(K.on&&K.x>0)volar(800,-240,.7,.9);return}volar(...tic,K.on&&K.x>0?.8:0)};
const moms=[
['Primer sonido',async()=>{fondo('casita-tarde',.8);cam(800,450,1.02);cam(860,430,1.08,14);await dorm(1.2);G.entra();await dorm(.9);
  await di('g1-cualquiera',0);
  const hola=await pide({q:'cuerda',c:0,veces:1,ej:'primer-sonido',hab:'g-pulsa',luz:false,muestra:true});
  /* Tic sale volando de la guitarra con el primer sonido */
  K.estela=1;volar(900,640,.12,0);volar(...TICA,1.3,150);campanitas(now());chispas(900,640,34);await dorm(1.3);K.estela=0;if(hola.ok){K.pose='celebra';await di('g1-hola',.1);K.pose=null}else await di('g1-seguimos',.1);await di('F-soytic',.1);
  await pide({q:'cuerda',c:0,veces:2,ej:'primer-sonido-2',hab:'g-pulsa',luz:false})}],
['El abrazo',async()=>{fondo('casita-tarde',.8);cam(800,450,1.02);G.entra(false);volar(800,250,.9,.9);$('#esc').classList.add('abrazo');M.gente({s:{x:330,y:880,s:.86,pose:'p1'},d:{x:1270,y:880,s:.86,pose:'p1'}},1.2);await dorm(1.2);Banda.colchon([43,55,59,62],now()+.1,26,.035);
  await di('g1-abrazo',.7);await di('g1-pies',1.4);await di('g1-hombros',1.6);if(M.buf['F-caballero'])await di('F-caballero',.8);
  /* la postura la mira un adulto; si no está, la clase sigue */
  const b=$('#ya');b.textContent='Así está bien';b.classList.add('on');let vio=false;Oreja.abre({tipo:'ataque',f:e=>{if(e.sello==='adulto')vio=true}});await M.cuando(()=>vio,12);Oreja.cierra();b.classList.remove('on');b.textContent='Ya la tocó';
  const f=RegistroG.abrir({nino:S.quien,clase:'g1',escena:'g1.2',ej:'postura',hab:'g-postura',guia:'adulto'});f.pide();f.anota('postura',null,vio?'ok':'no_se_pudo_oir',vio?'adulto':'sin_comprobar');f.cerrar();Banda.calla(.8);$('#esc').classList.remove('abrazo');M.gente({},.7)}],
['Respira',async()=>{fondo('casita-tarde-blur',.8);G.entra();volar(330,250,.9,.8);const A=GUI.aire;A.classList.add('on');[55,59,64].forEach((n,i)=>G.toca([3,2,1][i],now()+.2+i*.55,.5));await dorm(1.9);G.calla(.3);await di('g1-respira',0);
  for(let v=0;v<2;v++){Banda.colchon([43,55,59,62],now(),6.4,.045);anim(A,[{transform:'scale(.45)'},{transform:'scale(1.05)'}],{d:3});await dorm(3.1);if(v===0)di('g1-suelta',0).catch(()=>{});anim(A,[{transform:'scale(1.05)'},{transform:'scale(.45)'}],{d:4});await dorm(4.2)}
  A.classList.remove('on');Banda.calla(.4);await dorm(.7);await di('g1-escucha-fin',0);await pide({q:'cuerda',c:0,veces:1,ej:'hasta-el-final',hab:'x-respira',luz:false});await dorm(2.4)}],
['El oso y el grillo',async()=>{con();await dorm(.7);
  G.animal('oso',true,true);await di('g1-gruesa',0);G.toca(6,now(),.9);await dorm(1.3);G.toca(6,now(),.9);await dorm(1.1);await di('g1-pulgar',0);G.calla();await dorm(.35);
  await pide({q:'cuerda',c:6,veces:S.lento?3:4,ej:'oso',hab:'g-pulsa'});await dorm(.8);G.animal('oso',false);
  G.animal('grillo',true,true);await di('g1-delgada',0);G.toca(1,now(),.8);await dorm(1.1);G.toca(1,now(),.8);await dorm(1);await di('g1-indice',0);G.calla();await dorm(.35);
  await pide({q:'cuerda',c:1,veces:S.lento?3:4,ej:'grillo',hab:'g-pulsa'});await dorm(.8);G.animal('grillo',false);
  await di('g1-mezcla',0);let r=0;for(const c of S.lento?[6,1,6]:[6,1,6,6,1]){const z=await pide({q:'cuerda',c,ej:'mezcla',hab:'g-cuerda'});r+=z.ok;await dorm(.35)}
  if(r>=3){K.pose='celebra';campanitas(now());chispas(800,300,26);await dorm(1.2);K.pose=null}}],
['¿Quién habló?',async()=>{con();await dorm(.6);let r=0;const Q=S.lento?[6,1,6]:[6,1,1,6];
  for(let i=0;i<Q.length;i++){const c=Q[i],luz=i<2;if(!i)await di('g1-quien',0);else await dorm(.4);G.animal('oso',false);G.animal('grillo',false);
    /* la app habla sin mostrar la cuerda: se responde de oído */
    G.toca(c,now(),.95,{ver:false});K.habla=now();await dorm(1.5);G.calla();await dorm(.35);if(!i)await di('g1-contesta',0);
    const z=await pide({q:'cuerda',c,ej:'quien-'+(c===6?'oso':'grillo'),hab:'e-altura',luz});r+=z.ok;G.animal(c===6?'oso':'grillo',true,true);await dorm(1)}
  if(r>=3){K.pose='celebra';campanitas(now());await dorm(1.1);K.pose=null}}],
['La canción del oso',async()=>{con('casita-tarde',null);pose('p1',.9);Banda.pinta('oso-grillo');await dorm(.8);await di('g1-cantar',0);cantan(true);await muestra('oso-grillo');cantan(false);await dorm(.4);await di('g1-brille',0);
  await cancion('oso-grillo',{vueltas:2,bpm:S.lento?68:80})}],
['La caricia',async()=>{con();await dorm(.5);await di('g1-caricia',0);G.flecha('pide');G.caricia(now()+.2);await dorm(1.5);G.caricia(now()+.1,{v:.4});await dorm(1.4);G.flecha();await di('g1-suene',0);G.calla();await dorm(.35);
  await pide({q:'caricia',veces:4,ej:'caricia',hab:'g-rasgueo'});await dorm(.9);
  G.caricia(now());await dorm(1);G.palma(true);G.apaga();await di('g1-mano',.2);G.palma(false);await di('g1-otra-mano',0);
  for(let i=0;i<(S.lento?2:3);i++){await pide({q:'caricia',veces:1,ej:'suena',hab:'g-rasgueo'});await dorm(.55);await pide({q:'apagado',veces:1,ej:'apaga',hab:'g-apaga'});await dorm(.5)}}],
['Con Tic',async()=>{con('casita-tarde',[800,262,1]);pose('p1',.9);await dorm(.7);await di('g1-uno',0);
  /* primero con el tic sonando y la app; después Tic se calla, para poder oír la guitarra */
  const per=60/(S.lento?66:76),t0=await Banda.cuenta(per);for(let k=0;k<2;k++){for(let b=0;b<4;b++){const at=t0+(k*4+b)*per;M.clic(at,!b);programa(at,x=>M.late(x,per))}G.caricia(t0+k*4*per);GUI.rasgan(t0+k*4*per);programa(t0+k*4*per-.3,()=>G.flecha('pide'));programa(t0+k*4*per+per,()=>G.flecha())}
  await M.hasta(t0+8*per);G.calla();await di('g1-sigue',0);let n=await pulso({compases:8,bpm:S.lento?66:76});if(n<6&&GUI.mide()){await dorm(.4);await di('F-otravez',0);n=await pulso({compases:4,bpm:66})}
  if(n>=4){K.pose='celebra';campanitas(now());await dorm(1.2);K.pose=null}}],
['Una nota hermosa',async()=>{con('casita-tarde-blur',[250,235,.85]);await dorm(.5);await di('g1-gusta',0);G.toca(3,now(),.9);await dorm(.16);G.apaga();await dorm(1.3);G.toca(3,now(),.85);await dorm(3);G.calla(.2);await dorm(.4);await di('g1-cantara',0);GUI.linea();GUI.ondaC.classList.add('on');await larga({cuerda:3,intentos:3});GUI.ondaC.classList.remove('on')}],
['Suena mi guitarra',async()=>{con('casita-tarde',null);pose('p1',.9);Banda.pinta('suena-mi-guitarra');await dorm(.7);await di('g1-necesita',0);await muestra('suena-mi-guitarra');await dorm(.3);await di('g1-uno',0);
  S.entreVueltas=()=>di('g1-otra-vuelta',0);const r=await cancion('suena-mi-guitarra',{vueltas:2,bpm:S.lento?66:76});S.acompano=r.oidas;await dorm(.6)}],
['Cierre',async()=>{Banda.quita();con('casita-tarde',TICA);pose('p1',.9);await dorm(.6);await di('g1-ultima',0);await pide({q:'caricia',veces:1,ej:'ultima',hab:'g-rasgueo'});await dorm(3);
  K.pose='celebra';chispas(800,320,44);campanitas(now());M.gente({s:{x:158,y:688,s:.62,pose:'celebra'},d:{x:1442,y:688,s:.62,pose:'celebra'}},.4);await di(S.acompano>=8?'g1-acompanaste':'g1-juntos',.3);K.pose=null;await di('g1-vuelve',.3);await di('g1-guarda',.2);await di('J-pronto',.3)}]];
window.CLASES=window.CLASES||{};CLASES.g1={id:'g1',reg:'g1',tit:'El oso y el grillo',packs:['g1'],fotos:['casita-tarde','casita-tarde-blur'],gente:['s','d'],moms,limpia(){GUI.limpia();S.acompano=0}};
})();
