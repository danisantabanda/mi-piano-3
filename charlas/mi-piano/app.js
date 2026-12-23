'use strict';
/* La app: junta la entrada, el cuaderno y las clases en una sola página, con un solo reloj de audio y un solo registro. */
const App=(()=>{
const $=q=>document.querySelector(q),S=M.S;let AC=null,cur=null,lista=null,turno=0,donde=null,deInicio=false,t0=0,modo='motor';
const ac=()=>{if(!AC){AC=new (window.AudioContext||webkitAudioContext)();M.abre(AC);M.pads=PADS}return AC};
/* ---------- la 1.1: sus diez escenas aprobadas, tal cual ---------- */
const T11=['Bienvenida','El eco','El libro','Estrellita','El pulso','DO, RE y MI','Hora del lápiz','Mozart','El final','El cierre'];
const guion={},trae=n=>guion[n]||(guion[n]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`e${n}.js`;s.onload=ok;s.onerror=()=>{delete guion[n];no(Error('No cargó el momento '+n))};document.head.appendChild(s)}));
let fila=null,filaK='',filaT=0;const cierraFila=f=>{if(fila)fila.cerrar(f||'completo');fila=null;filaK=''};
/* lo que tocan en una escena de la 1.1: {ped,n,luz,ej,tipo,guia,intento} */
function anota(num,r){if(S.mirar||S.prueba)return;const k=`${num}|${r.ej}|${r.intento||1}`;if(k!==filaK||performance.now()-filaT>30000){cierraFila();filaK=k;fila=Registro.abrir({nino:S.quien,clase:'u01-l001',escena:`1.1.${num}`,ej:r.ej,tipo:r.tipo||'libre',hab:r.hab||null,guia:r.guia||'voz',intento:r.intento||1})}filaT=performance.now();fila.nota(r.ped??null,r.n,{luz:r.luz,avanza:r.avanza,desfase:r.desfase,ok:r.ok})}
async function prepara(n){await trae(n);const h=document.createElement('div');h.className='esc';$('#sala').prepend(h);
  const R=h.attachShadow({mode:'open'}),E=CLASE.escena[n],ctl=new AbortController,rel=[];let g=null,cola=null;
  const C={num:n,h,vivo:false,quien:S.quien,ac,salida(){g=ac().createGain();g.connect(ac().destination);return g},
    oye:(t,f)=>window.addEventListener(t,e=>{if(cur===C)f(e)},{signal:ctl.signal}),siempre:(t,f)=>window.addEventListener(t,f,{signal:ctl.signal}),
    cada:(f,ms)=>{const i=setInterval(f,ms);rel.push(i);return i},raf:f=>{if(C.vivo)requestAnimationFrame(f);else cola=f},
    despierta(){C.vivo=true;if(cola){const f=cola;cola=null;requestAnimationFrame(f)}},sigue(){if(cur===C)pasa(n)},
    anotado:false,reg(r){if(cur!==C)return;C.anotado=true;anota(n,r)},libre(k){if(cur!==C)return;if(!C.anotado)anota(n,{n:k,ej:'libre'});C.anotado=false},suelta(k){if(fila&&cur===C)fila.suelta(k)},
    vete(d){if(C.ido)return;C.ido=true;if(g){const t=ac().currentTime;g.gain.setValueAtTime(1,t);g.gain.linearRampToValueAtTime(0,t+Math.max(.05,d))}setTimeout(()=>{C.vivo=false;C.calla();rel.forEach(clearInterval);ctl.abort();if(g)g.disconnect();h.remove()},d*1000+150)}};
  R.innerHTML=`<style>${E.css}</style>${E.html}`;E.pon(R,C);C.elige(S.quien,S.mirar);await C.carga();return C}
async function va(n,funde=.9){const mio=++turno;let C;modo='1.1';donde='1.1';
  try{if(lista&&lista.n===n){C=await lista.p}else{if(lista)lista.p.then(c=>c.vete(0),()=>{});C=await prepara(n)}}catch(e){lista=null;console.error(e);return}
  lista=null;if(mio!==turno){C.vete(0);return}
  const antes=cur;cur=C;C.elige(S.quien,S.mirar);C.h.classList.add('ve');$('#sala').classList.add('ve');C.despierta();if(!antes)t0=ac().currentTime;C.t0=ac().currentTime;
  if(antes){cierraFila();const m=antes.h;m.style.zIndex=2;m.animate([{opacity:1},{opacity:0}],{duration:funde*1000,fill:'forwards',easing:'ease-in-out'});antes.vete(funde)}
  else{/* del cuaderno a la clase, sin corte */C.h.animate([{opacity:0},{opacity:1}],{duration:900,easing:'ease-in-out'});setTimeout(()=>{if(cur===C){M.para();M.host.classList.remove('ve')}},950)}
  C.corre(0);if(deInicio&&!S.prueba)Inicio.avanza(S.quien,'1.1',n-1);pinta();
  if(n<10)setTimeout(()=>{if(mio===turno&&!lista){const p=prepara(n+1);p.catch(()=>{});lista={n:n+1,p}}},2500)}
const quita11=()=>{turno++;cierraFila('cortado');if(lista){lista.p.then(c=>c.vete(0),()=>{});lista=null}if(cur){const c=cur;cur=null;c.vete(.5);c.h.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'})}$('#sala').classList.remove('ve')};
function pasa(n){cierraFila();if(n<10)return va(n+1);fin('1.1')}
/* ---------- abrir una clase, venga de donde venga ---------- */
async function clase(id,m=0,{deInicio:d=false,repite=false}={}){deInicio=d;S.prueba=!d;S.repite=repite;donde=id;pinta();if(!d)Inicio.demo=null;
  if(id==='1.1'){if(cur)quita11();return va(m+1,.5)}
  modo='motor';if(cur)quita11();const velo=App.velo;App.velo=false;t0=ac().currentTime;let quita=null;/* la luz del cuaderno se queda hasta que la clase está lista */
  if(velo){const v=document.createElement('div');v.style.cssText='position:absolute;inset:0;z-index:12;pointer-events:none;background:radial-gradient(circle at 50% 42%,#fff6d2,#ffd977 45%,#e9a93a)';$('#todo').appendChild(v);quita=()=>{quita=null;setTimeout(()=>v.animate([{opacity:1},{opacity:0}],{duration:1100,fill:'forwards'}).onfinish=()=>v.remove(),650)}}
  return M.corre(CLASES[id],m,{alMomento(k){quita&&quita();if(deInicio&&!S.prueba&&!repite)Inicio.avanza(S.quien,id,k);pinta()},fin(){fin(id)}})}
function fin(id){const q=S.quien;App.fin={id,q,seg:ac().currentTime-t0};if(deInicio&&!S.prueba)Inicio.hecha(q,id);if(S.unico){pinta();return}inicio(5,q,!deInicio)}
/* i: 0 entrada de verdad · 1 a 5, partes sueltas para revisar */
const DE=[null,'primera','dia','paginas','costura','dia'];
async function inicio(i=0,q,suelta){App.velo=false;if(cur)quita11();modo='motor';donde='inicio';deInicio=false;if(q)S.quien=q;const real=i===0||(i===5&&!suelta&&!S.revisa);S.prueba=!real;Inicio.demo=real?null:DE[i];if(!real&&i===5){const e=Inicio.lee();e.ninos.sarah.hechas={'1.1':Inicio.hoy()};if(S.quien==='david'){e.ninos.sarah.hechas={'1.1':'2000-01-01'};e.ninos.david.hechas={'0.1':Inicio.hoy()}}}
  t0=ac().currentTime;S.muestra=i;const c={...CLASES.inicio,moms:CLASES.inicio.moms.slice(0,i+1)};M.corre(c,i);pinta()}
function reposo(){M.para();M.host.classList.remove('ve');muestraM().then(()=>{if(donde==='reposo')$('#logo').classList.add('pide')});donde='reposo';pinta()}
/* ---------- el piano de verdad ---------- */
M.midi=false;M.hayMidi=!!navigator.requestMIDIAccess;
const cable=()=>$('#cable').classList.toggle('ve',M.hayMidi&&!M.midi&&donde==='inicio');
if(M.hayMidi)navigator.requestMIDIAccess().then(m=>{const c=()=>{let k=0;m.inputs.forEach(i=>{k++;i.onmidimessage=e=>{const [s,n,v]=e.data,t=s&240;if(t!==144&&t!==128)return;const on=t===144&&v>0;if(donde==='reposo'||donde===null){if(on)despierta();return}if(modo==='1.1'){if(cur)cur.midi(n,on?v:0)}else if(!S.mirar){if(on)M.baja(n,.35+v/127*.65,v);else M.sube(n)}}});M.midi=k>0;cable()};c();m.onstatechange=c}).catch(()=>{M.hayMidi=false;cable()});
/* ---------- barra de papá, para revisar ---------- */
const bar=$('#barra'),bt=(t,f,p=bar)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{b.blur();if(AC)AC.resume();f()};p.appendChild(b);return b},sep=(p=bar)=>{const e=document.createElement('div');e.className='sep';p.appendChild(e)};
let pausa=false;const abre=f=>{despertado=true;$('#logo').classList.add('no');$('#logo').classList.remove('pide');ac().resume();pausa=false;S.pausa=false;f()};
const repite=()=>{if(donde==='inicio')inicio(S.muestra||0);else if(donde==='1.1')clase('1.1',cur?cur.num-1:0);else if(donde&&donde!=='reposo')clase(donde,Math.max(0,S.act))};
const bP=bt('Pausa',()=>{if(!donde||donde==='reposo')return;pausa=!pausa;if(modo==='1.1')cur&&cur.pausa();else M.pausar(pausa);pinta()}),bV=bt('Solo mirar',()=>{S.mirar=!S.mirar;abre(repite)});sep();
const bS=bt('Sarah',()=>{S.quien='sarah';abre(repite)}),bD=bt('David',()=>{S.quien='david';abre(repite)});sep();
const BC={inicio:bt('Inicio',()=>abre(()=>inicio(0))),'0.1':bt('0.1 Llega Tic',()=>{S.quien='david';abre(()=>clase('0.1'))}),'1.1':bt('1.1 El cuaderno',()=>abre(()=>clase('1.1'))),'1.2':bt('1.2 El sonido largo',()=>abre(()=>clase('1.2')))};sep();
const cm=document.createElement('div');cm.id='moms';bar.appendChild(cm);const rel=document.createElement('span');rel.id='reloj';bar.appendChild(rel);let hecho='';
function pinta(){bP.textContent=pausa?'Seguir':'Pausa';bV.classList.toggle('on',S.mirar);bS.classList.toggle('on',S.quien==='sarah');bD.classList.toggle('on',S.quien==='david');for(const k in BC)BC[k].classList.toggle('on',k===donde);cable();
  if(hecho!==donde){hecho=donde;cm.innerHTML='';const L=donde==='inicio'?CLASES.inicio.moms.map(m=>m[0]).slice(1):donde==='1.1'?T11:CLASES[donde]?CLASES[donde].moms.map(m=>m[0]):[];L.forEach((t,i)=>bt(donde==='inicio'?t:`${i+1}. ${t}`,()=>abre(()=>donde==='inicio'?inicio(i+1):clase(donde,i)),cm))}
  const a=donde==='inicio'?(S.muestra||0)-1:donde==='1.1'?(cur?cur.num-1:0):S.act;[...cm.children].forEach((b,i)=>{b.classList.toggle('on',i===a);if(i===a)b.scrollIntoView({block:'nearest',inline:'nearest'})})}
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;setInterval(()=>{rel.textContent=AC&&donde&&donde!=='reposo'?mmss(AC.currentTime-t0):''},500);
/* ---------- panel de papá: sello de la esquina, tres segundos ---------- */
let ap=null;const sl=$('#sello'),suelta=()=>{clearTimeout(ap);sl.classList.remove('apr')};sl.addEventListener('pointerdown',()=>{sl.classList.add('apr');ap=setTimeout(()=>{suelta();panel()},3000)});for(const x of ['pointerup','pointerleave','pointercancel'])sl.addEventListener(x,suelta);sl.addEventListener('keydown',e=>{if(e.key==='Enter')panel()});
/* pulsaciones que pide cada clase, contadas sin repeticiones (equipo/estudios/progresion-musical.md) */
const PIDE={'0.1':120,'0.2':75,'0.3':100,'0.4':125,'0.5':150,'0.6':180,'0.7':210,'0.8':240,'1.1':295,'1.2':305};
function panel(aviso=''){const P=$('#panel'),nm=n=>`${E.nom(n)}${n>=72?' agudo':n<60?' grave':''}`;if(!pausa&&donde&&donde!=='reposo')bP.onclick();
  /* el camino: lo que cada clase pide (contorno) y lo que ha tocado (relleno) */
  const camino=q=>{const L=Inicio.RUTA[q].filter(c=>PIDE[c]),mx=360;return`<div class="cam">${L.map(c=>{const r=Inicio.REG[c]?Registro.clase(q,Inicio.REG[c]).tocadas:0;return`<div><b>${r||''}</b><i style="height:${PIDE[c]/mx*120}px"><u style="height:${Math.min(100,r/PIDE[c]*100)}%"></u></i><span>${c}</span><small>${PIDE[c]}</small></div>`}).join('')}</div><p class="ley">Cada barra es una clase. El número de abajo son las notas que pide; lo dorado y el número de arriba, las que ya tocó.</p>`};
  const nino=q=>{const p=Registro.perfil(q),C=Object.keys(Inicio.REG).map(c=>[c,Registro.clase(q,Inicio.REG[c])]).filter(([,r])=>r.filas.length);let ac=0;
    return`<h3>${q==='david'?'David':'Sarah'}</h3>${camino(q)}${C.length?`<div class="tw"><table><tr><th>Clase</th><th>Notas tocadas</th><th>Acumuladas</th><th>Bien a la primera</th><th>Solas, sin luz ni muestra</th><th>En eco</th><th>Con luz</th><th>Más notas seguidas</th><th>Nuevas</th></tr>${C.map(([c,r])=>{ac+=r.tocadas;return`<tr><td>${c} · ${Inicio.TIT[c]}</td><td>${r.tocadas}</td><td>${ac}</td><td>${r.primerIntento}</td><td>${r.solas?`${r.solasOk} de ${r.solas}`:'0'}</td><td>${r.eco}</td><td>${r.conLuz}</td><td>${r.cadena}</td><td>${r.nuevas.map(nm).join(', ')||'ninguna'}</td></tr>`}).join('')}</table></div>
    <p style="margin-top:12px">${Object.keys(p.porNota).map(Number).filter(n=>p.porNota[n].solas).map(n=>`<span class="pt" style="background:${E.COL[E.nom(n)]||'#999'}"></span>${nm(n)}: ${p.porNota[n].solasOk} de ${p.porNota[n].solas} sola${p.porNota[n].dominada?', dominada':p.porNota[n].diasLograda?', lograda un día':', en camino'}`).join(' &nbsp; ')||'Todavía no se le ha pedido ninguna nota sin ayuda.'}</p>${p.aReforzar.length?`<p>Para repasar en la próxima clase: ${p.aReforzar.map(nm).join(' y ')}.</p>`:''}`:'<p>Aún no ha tocado una clase desde el Inicio.</p>'}`};
  P.innerHTML=`<div><h2>Lo que han tocado</h2><p>Tocar una nota no es lo mismo que saberla. Solo cuenta como «sola» la que se pidió con la voz, con el nombre o con la partitura, sin tecla azul y sin que Bach la mostrara. Queda lograda con 8 de cada 10 en al menos 4 pedidos, y dominada si lo repite otro día.</p>${nino('sarah')}${nino('david')}
  <h3>Guardar y revisar</h3><p>Todo vive en este aparato. Lo que se toca saltando desde la barra de abajo no se guarda, porque es de prueba.</p><p>${aviso}</p><button class="pri" data-a="cierra">Volver</button><button data-a="copia">Guardar copia</button><label>Unir copia<input type="file" accept=".json,application/json" hidden></label><button data-a="borra">Empezar de cero</button><button data-a="hojas">Hojas para imprimir</button></div>`;P.classList.add('ve');
  P.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='cierra'){P.classList.remove('ve');if(pausa)bP.onclick()}if(a==='copia'){const u=URL.createObjectURL(new Blob([Registro.copia()],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=`mi-piano-${Inicio.hoy()}.json`;l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
    if(a==='hojas')open('imprimir.html','_blank');if(a==='borra'){if(b.dataset.si){Registro.borrar();Inicio.borrar();panel('Listo. Todo quedó como el primer día.')}else{b.dataset.si=1;b.textContent='Sí, borrar todo lo tocado'}}};
  P.querySelector('input').onchange=async e=>{try{const n=Registro.unir(await e.target.files[0].text());panel(`Se unieron ${n} ejercicios.`)}catch(x){panel(x.message)}}}
/* ---------- el logo ---------- */
let despertado=false;
/* la M aparece y se va siempre en disolvencia; nunca antes de que el dibujo esté cargado */
let desdeM=0;async function muestraM(){const l=$('#logo'),i=l.querySelector('img');if(l.classList.contains('no'))l.classList.remove('hay');l.classList.remove('no');await i.decode().catch(()=>{});if(l.classList.contains('hay'))return;void i.offsetWidth;l.classList.add('hay');desdeM=performance.now();await new Promise(r=>setTimeout(r,1500))}
function quitaM(){$('#logo').classList.add('no')}muestraM();
async function despierta(){if(despertado&&donde!=='reposo')return;despertado=true;$('#logo').classList.remove('pide');await ac().resume();inicio(0)}
$('#logo').onclick=despierta;ac();M.prepara(CLASES.inicio).then(()=>trae(1)).catch(e=>console.error(e));
/* si el navegador deja sonar sin gesto (la app instalada), entra solo a los dos segundos */
setTimeout(()=>{if(despertado)return;if(AC.state==='running')despierta();else $('#logo').classList.add('pide')},2100);
pinta();window.__a={abre,get cur(){return cur},get donde(){return donde},get t(){return AC.currentTime-t0},M,S,clase,inicio,panel,get lista(){return lista}};
return{clase,inicio,pinta,reposo,panel,muestraM,quitaM,get desdeM(){return performance.now()-desdeM},velo:false,fin:null}})();
