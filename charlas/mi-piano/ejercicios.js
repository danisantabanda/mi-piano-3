'use strict';
/* Componentes de ejercicio. Cada uno: la orden ya se dijo con voz; aquí se toca, se ayuda y se registra.
   Regla de ayuda: 2 s brilla · 4,5 s brilla fuerte · 9 s «Cuando quieras, toca.» una vez · la clase espera al niño: sin una tecla no avanza.
   Con Tic, si no entró casi nada, se repite una o dos veces; si no tocó nada, se espera a que toque. */
const E=(()=>{
const {$,S,now,hasta,dorm,cuando,programa,anim,ve,brilla,cual,turno,toca,piano,dice,abreFila,cierraFila,suelto,dedo,solo,llena,vacia,clic,late,son,K}=M;
const NOM={0:'DO',2:'RE',4:'MI',5:'FA',7:'SOL',9:'LA',11:'SI'},COL={DO:'#ff5a5a',RE:'#ff9a3c',MI:'#ffd046',FA:'#5fc36b',SOL:'#4fb3e8',LA:'#5a6be0',SI:'#a867d8'};
const nom=n=>NOM[n%12];
/* la ayuda hablada la dice quien lleva la clase: Tic en los Preludios, Bach desde la 1.1 */
const pideYa=()=>dice(S.tic?'F-quieras':'bb127',0);
/* nadie ha tocado: se invita con voz a los 9 s y otra vez a los 35 s. Después, silencio y luz */
const invita=()=>{let k=0;return async z=>{if(k<2&&z>[9,35][k]){k++;await pideYa()}}};
/* espera, sin prisa, a que el niño toque cualquier tecla */
async function llega(){if(S.mirar)return;let ya=false;const t0=now(),pide=invita();turno('nino');cual(true);M.oirYa(()=>{ya=true;cual(false)});await pideYa();while(!ya){await cuando(()=>ya,.3);if(!ya&&now()-t0>12)await pide(now()-t0)}M.oir(null);cual(false);await suelto();turno(null);await dorm(.3)}
/* lo que va con el pulso no puede esperar nota por nota: si no tocó, se espera y se empieza otra vez; si entró menos de la mitad, se repite hasta dos veces */
/* S.firme (Daniel, 25-dic: «está siguiendo la clase aunque se haga mal o no se haga»): solo cuentan las notas correctas, y si con Tic no sale, se toca sin pulso, con luz, hasta lograrlo */
async function conTic(una,cuenta,total,rescate,veces=S.firme&&rescate?1:2){for(let v=0;;){const r=await una(),n=cuenta(r);if(S.mirar||n>=total/2)return r;if(!n)await llega();if(++v>veces){if(S.firme&&rescate){await dice(S.tic?'F-otravez':'H-otravez',.1);await rescate()}return r}await dice(S.tic?'F-otravez':'H-otravez',.1)}}
/* el puño del niño: en el silencio la mano se cierra. Aparece y se va solo */
function puno(d=0){let e=$('#puno');if(!e||!e.isConnected){e=M.el($('#esc'),'suelto','<img alt="">');e.id='puno';e.firstChild.src=ruta(`a/${S.quien==='david'?'david':'sarah'}-puno.webp`);void e.offsetWidth}const n=e.v=(e.v||0)+1;e.classList.toggle('on',d>0);if(d>0)programa(now()+d-.05,()=>{if(e.v===n)e.classList.remove('on')});return e}
/* cualquier tecla, n veces. Devuelve lo tocado: [{n,t,v,d}] */
async function libres(n,{ej,hab=null,voz=true,cada}={}){const f=abreFila({ej,tipo:'libre',hab,guia:'voz'}),L=[],pide=invita();let ult=now();turno('nino');cual(true);
  M.oirYa((k,t,v,fz)=>{if(L.length>=n)return;ult=t;f.nota(null,k,{fuerza:fz});L.push({n:k,t,v,d:null});cada&&cada(L.length,k,t);if(L.length>=n){cual(false)}},(k,t)=>{const x=[...L].reverse().find(x=>x.n===k&&x.d===null);if(x)x.d=t-x.t});
  solo(async()=>{const q=[60,64,67,72,65,62,69,60];for(let i=0;i<n;i++){const t=now()+.5;await dedo(q[i%8],t,.4)}});
  while(L.length<n){await cuando(()=>L.length>=n,.5);if(!L.length){if(voz)await pide(now()-ult)}else if(now()-ult>6)break}
  cual(false);turno(null);await suelto(1.4);M.oir(null);cierraFila();return L}
/* paciencia (Daniel, 25-dic: que no avance si no lo hizo, y que tampoco se quede atrapado). Por cada nota: a la 2.ª equivocada se enciende la que es; a la 3.ª y a la 6.ª el maestro la toca, para que se vea y se oiga; y desde la 9.ª, si ya van 12 s, la tocan juntos y se sigue. Eso queda en el registro como ayuda 3: hecha con ayuda, no lograda */
function paciencia(f){let paso=-1,c=0,t0=0;return(i,e,t)=>{if(i!==paso){paso=i;c=0;t0=t}c++;if(c>1){brilla(e);f.ayuda(1)}if(c===3||c===6){f.ayuda(2);toca(e,now()+.3,.5,.6)}if(c>=9&&t-t0>12){f.ayuda(3);toca(e,now()+.02,.5,.7);return true}return false}}
/* ¿las largas duraron más que las cortas? Se mira por el paso del niño, no por Tic. null si la frase no mezcla */
function ritmoDe(seq,H){const c=[],l=[];for(let i=0;i+1<seq.length;i++){const d=Array.isArray(seq[i])?seq[i][1]:1;if(H[i]&&H[i+1])(d>=2?l:c).push(H[i+1]-H[i])}if(!c.length||!l.length)return null;const m=a=>a.sort((x,y)=>x-y)[a.length>>1];return m(l)>=1.4*m(c)}
/* sigue una secuencia, sin prisa. luz: 'todas' | 'primera' | 'compas' | 'no'. Con 'no' es una prueba de verdad: la luz solo llega de ayuda */
async function sigue(seq,{ej,hab=null,tipo='melodia',guia,luz='todas',alTocar,ayuda=[2,4.5],intento=1,marca,T=.7,vista=0}={}){
  const f=abreFila({vista,ej,tipo,hab,guia:guia||(luz==='todas'?'tecla':'partitura'),intento});let i=0,ult=now(),mal=0,ayudas=0;const prim=[],H=[],pide=invita(),juntos=paciencia(f);
  const N=k=>Array.isArray(seq[k])?seq[k][0]:seq[k],enc=k=>luz==='todas'||(luz==='primera'&&k===0);
  /* un silencio (nota 0) se espera con el puño: lo que suene ahí no cuenta */
  const calla0=()=>{const h=i;puno(T*(seq[h][1]||1));marca&&marca(h,'suena');brilla(-1);programa(now()+T*(seq[h][1]||1),()=>{if(i!==h)return;marca&&marca(h,'ya');f.silencio();i++;ult=now();if(i<seq.length)pon()})};
  const pon=()=>{ult=now();if(i<seq.length&&!N(i))return calla0();brilla(i<seq.length&&enc(i)?N(i):-1);marca&&marca(i,'tuya')};
  turno('nino');M.oirYa((k,t,v,fz)=>{if(i>=seq.length)return;const e=N(i);if(!e){f.nota(null,k,{fuerza:fz});return}const l=M.pide(e);f.nota(e,k,{luz:l,fuerza:fz});if(prim[i]===undefined)prim[i]=k===e&&!l;if(k!==e){mal++;if(!juntos(i,e,t))return}
    H[i]=t;marca&&marca(i,'ya');alTocar&&alTocar(i,t);brilla(-1);i++;ult=t;if(i<seq.length){const h=i;programa(t+(N(i)?.12:T*(Array.isArray(seq[i-1])?seq[i-1][1]:1)*.9),()=>{if(i===h)pon()})}},null,k=>k===N(0));
  pon();solo(async()=>{for(let k=0;k<seq.length;k++){await cuando(()=>i===k,8);if(N(k))await dedo(N(k),now()+.34,Array.isArray(seq[k])?seq[k][1]*.5:.4)}});
  while(i<seq.length){await cuando(()=>i>=seq.length,.15);const z=now()-ult;if(i>=seq.length)break;const e=N(i);if(!e){ult=now();continue}
    if(z>ayuda[0]&&!M.pide(e)){brilla(e);ayudas++;f.ayuda(1)}if(z>ayuda[1])brilla(e,true);await pide(z)}
  M.oir(null);brilla(-1);turno(null);await suelto();const ritmo=ritmoDe(seq,H);if(ritmo!==null)f.ritmo(ritmo);cierraFila();return{mal,ayudas,ritmo,solas:prim.filter(Boolean).length,todo:!mal&&!ayudas}}
/* eco: el maestro toca con la tecla encendida, el niño repite. Dos intentos; en el segundo la luz guía */
/* Tic canta la nota (ti-60…ti-72, canta-tic.py), junto con el piano. Todo suena en su octava: si la frase va arriba o abajo, `sube` la trae a su voz */
function ticCanta(n,d,at,sube=0){const k='ti-'+(n+sube);if(!M.buf[k])return null;const s=son(k,'voz',Math.max(now(),at-.1),.75);S.habla={k,q:'t',t0:at-.1};s.g.gain.setTargetAtTime(0,at+d*.95,.05);return s}
async function eco(seq,{ej,hab,T=.52,v=.8,luz=false,muestra=true,largo=false,canta=false,marca,respiro=null}={}){
  /* respiro [i,golpes]: en la muestra, una pausa después de la nota i, para que se oigan dos partes */
  /* canta: Bach dice tan, tan, taaan, afinado y junto con el piano */const bajo=Math.min(...seq.map(x=>x[0]).filter(Boolean)),sube=bajo>=72?-12:bajo<60?12:0;const voz=(n,d,at)=>{if(canta==='tic')return ticCanta(n,d*T,at,sube);const k=(d>=2?'taan-':'tan-')+n;if(!canta||!M.buf[k])return null;const s=son(k,'voz',at-.04,.8);if(d>=2)s.g.gain.setTargetAtTime(0,at+d*T*.97,.05);return s};
  let deNuevo=0;const T0=T;
  for(let vez=0;vez<2;vez++){
    /* la segunda vez va más despacio, y se dice */if(vez&&S.firme&&muestra){T=T0*1.25;await dice(S.tic?'N-despacio':'D-despacio',.05)}
    if(muestra||vez||deNuevo){turno('maestro');await dorm(.25);let t=now()+.05;seq.forEach(([n,d],i)=>{if(!n)programa(t,()=>puno(d*T));else{toca(n,t,d*T*(d>=2?.96:.9),v);voz(n,d,t)}if(largo&&d>=2){programa(t,()=>llena(n,d*T*.94));programa(t+d*T*1.02,vacia)}if(marca){programa(t,()=>marca(i,'suena'));programa(t+d*T*.9,()=>marca(i,''))}t+=d*T;if(respiro&&respiro[0]===i)t+=respiro[1]*T});await hasta(t-.08)}
    const f=abreFila({ej,tipo:'eco',hab:hab||`eco-${seq.length}`,guia:muestra?'eco':'oido',intento:vez+1});if(vez)f.ayuda(2);
    turno('nino');const juntos=paciencia(f);let i=0,bien=true,mal=0,fallos=0,ult=now(),pista=luz||vez===1,larga=true,t0=0,otra=false,cv=null;const pide=invita();const sig=()=>{if(i<seq.length&&!seq[i][0]){const h=i;brilla(-1);programa(ult+seq[h-1][1]*T*.9,()=>{if(i!==h)return;puno(seq[h][1]*T);marca&&marca(h,'suena');programa(now()+seq[h][1]*T,()=>{if(i!==h)return;marca&&marca(h,'ya');f.silencio();i++;ult=now();sig()})});return}/* la misma nota otra vez: la luz se apaga un instante, para que se vea que hay que tocarla de nuevo */if(i&&i<seq.length&&pista&&seq[i][0]===seq[i-1][0]){const h=i;brilla(-1);programa(now()+.13,()=>{if(i===h&&pista)brilla(seq[i][0])});return}brilla(i<seq.length&&pista?seq[i][0]:-1)};
    M.oirYa((k,t,vv,fz)=>{if(i>=seq.length)return;if(!seq[i][0]){f.nota(null,k,{fuerza:fz});return}ult=t;const e=seq[i][0],l=M.pide(e);if(k!==e&&(pista||S.firme)){/* firme: la equivocada no avanza; se enciende la que es */fallos++;if(!pista){f.nota(e,k,{luz:l,fuerza:fz});mal++;if(mal>1)bien=false;pista=true;sig();return}if(!juntos(i,e,t)){f.nota(e,k,{luz:l,fuerza:fz});return}k=e}else f.nota(e,k,{luz:l,fuerza:fz,avanza:true});if(k!==e)bien=false;marca&&marca(i,k===e?'ya':'');if(k===e)cv=voz(k,seq[i][1],t+.04);
      if(largo&&seq[i][1]>=2){t0=t;larga=false;const kk=k;llena(kk,seq[i][1]*T*.95,()=>{larga=true})}i++;if(!(luz||vez===1||mal>1))pista=false;sig()},(k,t,d)=>{if(largo&&t0&&!larga){vacia();if(cv)cv.g.gain.setTargetAtTime(0,now(),.06)}},k=>k===seq[0][0]);
    sig();solo(async()=>{let q=now()+.35;for(const [n,d] of seq){if(n)await dedo(n,q,d*T*(d>=2?1.02:.85));q+=d*T}});
    while(i<seq.length){await cuando(()=>i>=seq.length,.2);const z=now()-ult;if(i<seq.length){if(z>4.5&&!pista){pista=true;f.ayuda(1);sig()}/* si no tocó nada, el maestro lo muestra otra vez, hasta dos */if(!i&&z>13&&deNuevo<2){deNuevo++;otra=true;break}if(z>9&&(i||deNuevo<2))await pide(z)}}
    await suelto(largo?3.2:1.6);M.oir(null);brilla(-1);vacia();turno(null);cierraFila();await dorm(.25);if(otra){vez--;continue}
    /* si ni despacio sale, se parte en dos pedacitos */if(S.firme&&!S.mirar&&fallos>=4&&seq.length>=6&&(vez||luz)){const m=Math.ceil(seq.length/2);for(const [a,z] of [[0,m],[m,seq.length]])await eco(seq.slice(a,z),{ej:`${ej}-parte${a?2:1}`,hab,T:T0*1.25,v,luz:true,largo,canta,marca:marca&&((k,c)=>marca(k+a,c))});return false}
    if(bien)return true}
  return false}
/* leer a primera vista, sin muestra. Si algo falló, el maestro la toca más despacio, la hacen con luz, y la lee otra vez */
async function comprueba(seq,{ej,hab,marca,T=.72}){const una=k=>sigue(seq,{ej:ej+k,hab,luz:'no',guia:'partitura',vista:1,marca,ayuda:[4,7],T}),r=await una('');if(S.mirar||r.todo&&r.ritmo!==false)return true;seq.forEach((_,k)=>marca&&marca(k,''));await dice(S.tic?'N-despacio':'D-despacio',.05);await eco(seq,{ej:ej+'-ayuda',hab,T:T*1.3,luz:true,largo:true,marca});seq.forEach((_,k)=>marca&&marca(k,''));await dice(S.tic?'F-otravez':'H-otravez',0);const z=await una('-otra');return z.todo}
/* imita: el niño toca lo que quiera y el maestro lo repite igual, con sus tiempos y su fuerza */
async function imita({ej}={}){const L=await libresHasta(ej);if(!L.length)return;await dorm(.35);turno('maestro');const t=now()+.1,b=L[0].t;let fin=t;for(const x of L){const a=t+(x.t-b);toca(x.n,a,Math.max(.14,x.d||.4),x.v);fin=a+(x.d||.4)}await hasta(fin+.5);turno(null)}
async function libresHasta(ej,max=8){const f=abreFila({ej,tipo:'libre',hab:'al-reves',guia:'voz'}),L=[];let ult=now();const t0=now(),pide=invita();turno('nino');cual(true);
  M.oirYa((n,t,v,fz)=>{cual(false);ult=t;if(L.length<max){L.push({n,t,v,d:null});f.nota(null,n,{fuerza:fz})}},(n,t)=>{ult=t;const x=[...L].reverse().find(x=>x.n===n&&x.d===null);if(x)x.d=t-x.t});
  solo(async()=>{let q=now()+.7;for(const [n,d] of S.vezLibre++%2?[[67,.3],[67,.3],[64,.3],[60,.6]]:[[60,.35],[64,.35],[67,.6]]){await dedo(n,q,d*.85);q+=d}});
  while(!(L.length&&!Object.keys(M.viv).length&&now()-ult>1.05)&&!(L.length>=max&&now()-ult>.35)){await cuando(()=>false,.1);if(!L.length)await pide(now()-t0)}
  M.oir(null);cual(false);turno(null);cierraFila();return L}
/* Tic aprende el paso del niño: devuelve los segundos por golpe */
async function ticSigue(n,{ej}={}){const f=abreFila({ej,tipo:'libre',hab:'paso-propio',guia:'voz'}),T=[],pide=invita();let ult=now();turno('nino');cual(true);
  M.oir((k,t,v,fz)=>{if(T.length>=n)return;cual(false);ult=t;T.push(t);f.nota(null,k,{fuerza:fz});const p=T.length>1?t-T[T.length-2]:.55;clic(t+.005,T.length%2===1);late(t,Math.max(.3,Math.min(1,p)))});
  solo(async()=>{for(let i=0;i<n;i++)await dedo([60,62,64,62][i%4],now()+.2,.32)});
  while(T.length<n){await cuando(()=>T.length>=n,.3);if(!T.length)await pide(now()-ult);if(T.length&&now()-ult>2.5)cual(true);if(T.length>=4&&now()-ult>5||T.length&&now()-ult>11)break}
  await suelto();M.oir(null);cual(false);turno(null);cierraFila();const d=T.slice(1).map((t,i)=>t-T[i]).filter(x=>x>.25&&x<1.6).sort((a,b)=>a-b);const m=d.length?d[d.length>>1]:.56;return Math.max(60/130,Math.min(60/80,m))}
/* pulso: Tic va delante cuatro golpes y el niño toca con él. No hay error: se guarda el desfase */
const pulso=(n,per,o)=>conTic(()=>pulsoUna(n,per,o),r=>S.firme&&o.seq?r.ok:r.a,n,o.seq&&(()=>sigue(o.seq.slice(0,16).map(x=>[x,1]),{ej:o.ej+'-despacio',hab:'pulso',luz:'todas',marca:o.marca})));
async function pulsoUna(n,per,{ej,seq=null,luz='primera',cuenta=4,alDar,marca,antes=.45}={}){const f=abreFila({ej,tipo:'pulso',hab:'pulso',guia:seq?(luz==='no'?'voz':'tecla'):'voz'}),lag=(M.ac.outputLatency||0)+.015,t0=now()+.4+cuenta*per,ya=new Set,mal=new Set;let dados=0,ok=0;
  for(let k=-cuenta;k<n;k++)programa(t0+k*per,t=>{clic(t,(k+cuenta)%2===0);late(t,per);if(k<0)K.habla=t});
  if(seq)for(let k=0;k<n;k++)programa(t0+(k-antes)*per,()=>{const j=k%seq.length;if(marca){if(!j)seq.forEach((_,i)=>marca(i,''));marca(j,'tuya')}if(luz==='todas'||luz==='primera'&&k<seq.length)brilla(seq[k%seq.length]);else brilla(-1)});else cual(true);
  turno('nino');M.oir((x,t,v,fz)=>{const b=(t-lag-t0)/per;let q=Math.round(b);/* tocó apenas se encendió: cuenta para la que viene */if(seq&&ya.has(q)&&b>q&&x===seq[(q+1)%seq.length])q++;const des=Math.round((b-q)*per*1000);if(!dados)cual(false);dados++;if(q<0||q>=n||ya.has(q)){f.nota(null,x,{desfase:des,fuerza:fz});return}
    /* si se equivoca y corrige en el mismo golpe, vale; en el registro queda que no fue a la primera */if(seq){const e=seq[q%seq.length];if(mal.has(q))f.nota(null,x,{desfase:des,fuerza:fz});else f.nota(e,x,{desfase:des,luz:M.pide(e),fuerza:fz,avanza:true});if(x!==e)mal.add(q);else{ya.add(q);ok++;if(b-q<1-antes)brilla(-1);marca&&marca(q%seq.length,'ya')}}else{ya.add(q);f.nota('cualquier',x,{desfase:des,fuerza:fz,ok:Math.abs(b-q)<=.25,avanza:true})}alDar&&alDar(q,Math.abs(b-q)<=.25)});
  solo(async()=>{for(let k=0;k<n;k++)await dedo(seq?seq[k%seq.length]:[60,64,67,64][k%4],t0+k*per,per*.6)});
  await hasta(t0+(n-1)*per+per*.75);M.oir(null);cual(false);brilla(-1);await suelto();turno(null);for(let k=0;k<n;k++)if(!ya.has(k)&&!mal.has(k)&&seq)f.omitida(seq[k%seq.length]);cierraFila();return{dados,a:new Set([...ya,...mal]).size,ok}}
/* nota larga: la tecla se llena de luz mientras se sostiene. seg = lo que pide; barra=false para medir de verdad */
async function sosten(n,seg,{ej,barra=true,luz=true,guia='tecla',intentos=2,alSonar,alSoltar,voz='C-todavia',pideT}={}){
  for(let v=0;v<intentos;v++){const f=abreFila({ej,tipo:'eco',hab:'blanca',guia:barra?guia:guia==='tecla'?'voz':guia,intento:v+1});const pide=invita();let t0=0,fin=0,cumple=false,ult=now();turno('nino');if(luz)brilla(n);
    M.oir((k,t,vv,fz)=>{if(t0&&!fin)return;f.nota(n,k,{luz:M.pide(n),fuerza:fz});if(k!==n)return;ult=t0=t;brilla(-1);alSonar&&alSonar(t);if(barra)llena(n,seg);cumple=false;programa(t+seg*(barra?1:.7),()=>{if(M.viv[n]&&t0===t)cumple=true})},(k,t)=>{if(k!==n||!t0||fin)return;fin=t;alSoltar&&alSoltar(t-t0)});
    solo(async()=>dedo(n,now()+.5,seg+.25));
    while(!fin&&(!t0||now()-ult<9)){await cuando(()=>!!fin,.2);const z=now()-ult;if(!t0){if(z>4.5)brilla(n,true);await pide(z)}}
    M.oir(null);brilla(-1);if(!fin)await suelto(.3);await dorm(.15);vacia();turno(null);cierraFila();if(cumple||!t0||v===intentos-1)return{cumple,seg:fin-t0};await dice(voz,.1)}}
/* frase con Tic: cuenta cuatro y el pulso no espera. La nota y su tecla se encienden antes de que toque, para que alcance a buscarla */
const fraseTic=(seq,per,o)=>conTic(()=>fraseUna(seq,per,o),r=>r,seq.filter(x=>x[0]).length,()=>sigue(seq,{ej:o.ej+'-despacio',hab:'frase-pulso',luz:'todas',marca:o.marca,T:per}));
async function fraseUna(seq,per,{ej,luz='no',marca}={}){const f=abreFila({ej,tipo:'melodia',hab:'frase-pulso',guia:'partitura'}),lag=(M.ac.outputLatency||0)+.015,t0=now()+.35+4*per,P=[];let q=0;for(const [n,d] of seq){P.push([n,q,d]);q+=d}const ya=new Set;let enc=-1;seq.forEach((_,i)=>marca&&marca(i,''));
  for(let k=-4;k<q;k++)programa(t0+k*per,t=>{clic(t,(k+4)%2===0);late(t,per);if(k<0)K.habla=t});
  P.forEach(([n,b,d],i)=>{if(!n){programa(t0+b*per-.06,()=>{enc=i;brilla(-1);puno(d*per);marca&&marca(i,'suena')});programa(t0+(b+d-(i===P.length-1?.25:0))*per-.05,()=>{marca&&marca(i,'ya');f.silencio()})/* el último, antes de que cambie la hoja */;return}programa(t0+(i?b-Math.min(1,P[i-1][2]*.75)*(P[i-1][0]?1:.35):-2.5)*per,()=>{enc=i;marca&&marca(i,'tuya');if(luz==='todas'||luz==='primera'&&!i)brilla(n)});programa(t0+(b+.6)*per,()=>{if(!ya.has(i)){marca&&marca(i,'');f.omitida(n);if(enc===i)brilla(-1)}})});
  turno('nino');M.oir((k,t,v,fz)=>{const b=(t-lag-t0)/per;let m=-1,mj=.8;P.forEach(([n,x],i)=>{if(n&&!ya.has(i)&&Math.abs(b-x)<mj){mj=Math.abs(b-x);m=i}});if(m<0)return;const [n,x,d]=P[m];f.nota(n,k,{desfase:Math.round((b-x)*per*1000),luz:M.pide(n),fuerza:fz});if(k!==n)return;ya.add(m);if(enc===m)brilla(-1);marca&&marca(m,'ya')});
  solo(async()=>{for(const [n,b,d] of P)if(n)await dedo(n,t0+b*per,d*per*.88)});
  await hasta(t0+(q-.15)*per);await suelto();M.oir(null);brilla(-1);turno(null);cierraFila();return ya.size}
/* antes de leer: la nota del pentagrama y su tecla se encienden juntas, y se dice cuál es */
const VES={60:'I-esdo',64:'I-esmi',67:'I-essol',69:'T-vive'};
async function presenta(n,i=0){marca(i,'tuya');brilla(n);await dice(VES[n],.35);brilla(-1);marca(i,'');await dorm(.15)}
/* ---------- papeles: notación ---------- */
const paso={55:-5,57:-4,59:-3,60:-2,62:-1,64:0,65:1,66:1,67:2,69:3,71:4,72:5,74:6,76:7},TI='#4a3220';
const clave=(x,y,s)=>{const p=v=>v.map(q=>(q*s).toFixed(1)).join(' ');return`<g transform="translate(${x} ${y}) scale(.8)" fill="none" stroke="#2c1a0c" stroke-width="${s*.287}" stroke-linecap="round" stroke-linejoin="round"><path d="M${p([.1,3.2])}L${p([.1,-3.4])}C${p([.1,-5.6,1.9,-5.6,1.7,-3.6])}C${p([1.5,-1.9,-1.9,-1.4,-1.7,.8])}C${p([-1.5,2.3,.9,2.4,1.2,.6])}C${p([1.5,-1.2,-.6,-1.6,-.7,.2])}"/><path d="M${p([.1,3.2])}C${p([.1,4.4,-1.2,4.6,-1.2,3.5])}"/><circle cx="${-1.2*s}" cy="${3.5*s}" r="${.35*s}" fill="#2c1a0c" stroke="none"/></g>`};
/* una nota: la cabeza de la blanca queda hueca siempre, también cuando se enciende */
/* el silencio de negra, con su marca igual que una nota */
const callado=(x,y,s,i)=>`<g class="nt sil" data-i="${i}"><circle class="br" cx="${x}" cy="${y-2*s}" r="${s*1.7}" fill="#ffc84a" fill-opacity=".6"/><path transform="translate(${x} ${y-2*s}) scale(${s})" d="M-.34 -1.5L.42 -.55C-.12 -.02 -.06 .3 .55 1C-.12 .68 -.55 .92 -.02 1.62C-1 1.12 -.8 .3 .02 .52L-.5 -.2C.02 -.72 .04 -.98 -.34 -1.5Z" fill="currentColor" stroke="currentColor" stroke-width=".07" stroke-linejoin="round"/></g>`;
const nota=(x,y,s,n,d,i,{haz=0,top=null,plica=true}={})=>{if(!n)return callado(x,y,s,i);const yy=y-paso[n]*s/2,arr=paso[n]<4;return`<g class="nt" data-i="${i}"><circle class="br" cx="${x}" cy="${yy}" r="${s*1.3}" fill="#ffc84a" fill-opacity=".6"/>${[-2,-4].filter(p=>paso[n]<=p).map(p=>`<line x1="${x-s*1.15}" x2="${x+s*1.15}" y1="${y-p*s/2}" y2="${y-p*s/2}" stroke="${TI}" stroke-width="${s*.1}"/>`).join('')}<ellipse cx="${x}" cy="${yy}" rx="${s*.66}" ry="${s*.46}" transform="rotate(-20 ${x} ${yy})" ${d>=2?`class="tapa" stroke="currentColor" stroke-width="${s*.19}"`:'fill="currentColor"'}/>${!plica?'':arr?`<line x1="${x+s*.6}" x2="${x+s*.6}" y1="${yy-s*.13}" y2="${top??yy-s*3.2}" stroke="currentColor" stroke-width="${s*.17}"/>`:`<line x1="${x-s*.6}" x2="${x-s*.6}" y1="${yy+s*.13}" y2="${yy+s*3.2}" stroke="currentColor" stroke-width="${s*.17}"/>`}${d===.5&&arr&&plica?`<path d="M${x+s*.6} ${yy-s*3.2}q${s*.1} ${s*.75} ${s*.75} ${s*1.25}q${s*.3} ${s*.5} -${s*.05} ${s*1.1}q${s*.1} -${s*.75} -${s*.7} -${s*1.15}Z" fill="currentColor"/>`:''}${d===.75||d===1.5?`<circle cx="${x+s*1.15}" cy="${yy-(paso[n]%2?0:s/2)}" r="${s*.19}" fill="currentColor"/>`:''}</g>`};
const papel=(svg,{w=1374,h=584,y=20,x=800,k}={})=>{const p=$('#papel');if(k&&p.dataset.k===k)return p.classList.add('on');p.dataset.k=k||'';p.style.width=w+'px';p.style.height=h+'px';p.style.left=x+'px';p.style.marginLeft=-w/2+'px';p.style.top=y+'px';p.innerHTML=svg;p.classList.add('on')};
const sinPapel=()=>$('#papel').classList.remove('on');
/* las teclas que toca, como bolitas en el pentagrama: todavía sin compás ni figuras */
function bolitas(seq,op={}){const s=38,W=Math.max(700,330+seq.length*150),H=390,y=280,X=230,an=(W-X-50)/seq.length;let h='';for(let i=0;i<5;i++)h+=`<path d="M40 ${y-i*s}H${W-40}" stroke="${TI}" stroke-width="3"/>`;h+=clave(112,y-s,s);seq.forEach((n,i)=>{h+=nota(X+an*(i+.5),y,s,n,1,i,{plica:false})});papel(`<svg viewBox="0 0 ${W} ${H}">${h}</svg>`,{w:W,h:H,y:70,x:900,...op})}
const marca=(i,c)=>{const g=$(`#papel .nt[data-i="${i}"]`);if(g)g.setAttribute('class','nt '+c);const t=$(`#papel .tj[data-i="${i}"]`);if(t)t.setAttribute('class','tj '+(c==='suena'?'ya':c))};
/* una frase corta en un renglón, en 2/4 */
function frase(seq,op={}){const s=38,W=1080,H=430,y=300,X=250;let q=0,h='';const tot=seq.reduce((a,b)=>a+b[1],0),an=(W-X-50)/tot;
  for(let i=0;i<5;i++)h+=`<path d="M40 ${y-i*s}H${W-40}" stroke="${TI}" stroke-width="3"/>`;h+=clave(112,y-s,s);
  h+=`<g font-family="Georgia,serif" font-weight="700" font-size="${s*2.7}" text-anchor="middle" fill="#2c1a0c"><text x="200" y="${y-2.05*s}">2</text><text x="200" y="${y-.05*s}">4</text></g>`;
  seq.forEach(([n,d],i)=>{h+=nota(X+an*(q+.5),y,s,n,d,i);q+=d;if(q%2===0)h+=q===tot?`<path d="M${W-52} ${y-4*s}V${y}" stroke="${TI}" stroke-width="3"/><path d="M${W-42} ${y-4*s}V${y}" stroke="${TI}" stroke-width="8"/>`:`<path d="M${X+an*q} ${y-4*s}V${y}" stroke="${TI}" stroke-width="3"/>`});
  papel(`<svg viewBox="0 0 ${W} ${H}">${h}</svg>`,{w:W,h:H,y:62,x:884,...op})}
/* tarjetas con el nombre de la nota, del color de la hoja */
function tarjetas(seq,op={}){const w=190,g=28,W=seq.length*(w+g)+g+40,H=300;let h='';seq.forEach(([n],i)=>{const x=20+g+i*(w+g);h+=`<g class="tj" data-i="${i}"><rect x="${x}" y="40" width="${w}" height="220" rx="22" fill="#fffdf3" stroke="#3b2412" stroke-width="5"/><circle cx="${x+w/2}" cy="138" r="66" fill="${COL[nom(n)]}" stroke="#3b2412" stroke-width="5"/><text x="${x+w/2}" y="157" font-family="Andika,'Trebuchet MS',sans-serif" font-weight="700" font-size="54" text-anchor="middle" fill="#1b1626">${nom(n)}</text></g>`});papel(`<svg viewBox="0 0 ${W} ${H}">${h}</svg>`,{w:W,h:H,y:120,x:910,...op})}
/* ---------- Mozart, tema de las variaciones K. 265 (Breitkopf 1878), completo y sin cambios, una octava abajo ---------- */
const DER=[[60,0,1],[60,1,1],[67,2,1],[67,3,1],[69,4,1],[69,5,1],[67,6,1],[67,7,1],[65,8,1],[65,9,1],[64,10,1],[64,11,1],[62,12,1],[62,13,.75],[64,13.75,.25],[60,14,2],[67,16,1],[67,17,1],[65,18,1],[65,19,1],[64,20,1],[64,21,1],[62,22,1],[62,23,1],[67,24,1],[67,25,1],[65,26,1],[65,27,1],[64,28,1],[64,29,.75],[65,29.75,.25],[64,30,1],[62,31,1],[60,32,1],[60,33,1],[67,34,1],[67,35,1],[69,36,1],[69,37,1],[67,38,1],[67,39,1],[65,40,1],[65,41,1],[64,42,1],[64,43,1],[62,44,1],[62,45,.75],[64,45.75,.25],[60,46,2]];
const IZQ=[[36,0,1],[48,1,1],[52,2,1],[48,3,1],[53,4,1],[48,5,1],[52,6,1],[48,7,1],[50,8,1],[47,9,1],[48,10,1],[45,11,1],[41,12,1],[43,13,1],[36,14,2],[52,16,1],[43,17,1],[50,18,1],[43,19,1],[48,20,1],[43,21,1],[47,22,1],[43,23,1],[52,24,1],[43,25,1],[50,26,1],[43,27,1],[48,28,1],[48,29,.75],[50,29.75,.25],[48,30,1],[47,31,1],[36,32,1],[48,33,1],[52,34,1],[48,35,1],[53,36,1],[48,37,1],[52,38,1],[48,39,1],[50,40,1],[47,41,1],[48,42,1],[45,43,1],[41,44,1],[43,45,1],[36,46,2]];
const K265={k:'k265',mel:DER,acc:IZQ,fin:48,met:2,vuelta:24,doble:null,hab:'estrellita'};
let OB=K265;/* la obra que suena ahora. Sin nada, vuelve Estrellita */const obra=o=>{OB=o||K265;hojaN=-1};
/* los silencios de una obra: los huecos entre una nota y la siguiente, negra por negra */
const huecos=O=>O.mel.flatMap(([n,q,d],i)=>{const z=i+1<O.mel.length?O.mel[i+1][1]:O.fin,r=[];for(let k=q+d;k<z-.74;k++)r.push([k,i,r.length]);return r});
/* partitura general: dos renglones por página y cuatro compases por renglón */
/* O.pares: las corcheas van de a dos, unidas por su barra (en Haydn, siempre la misma nota repetida) */
function partituraDe(O,op){const s=30,X0=34,X1=1330,XN=196,W=(X1-XN)/4,pie=[190,458],nc=O.fin/O.met,nr=nc/4;let h='';const H=huecos(O);
  for(let k=0;k<nr;k++){const y=pie[k%2];if(k%2===0)h+=`${k?'</g>':''}<g class="pag" id="pag${k/2}"><text x="1330" y="562" text-anchor="end" font-family="Georgia,serif" font-size="26" fill="#7a5a30">${k/2+1} de ${nr/2}</text>`;
    for(let i=0;i<5;i++)h+=`<line x1="${X0}" x2="${X1}" y1="${y-i*s}" y2="${y-i*s}" stroke="${TI}" stroke-width="2.4"/>`;h+=clave(84,y-s,s);/* octava: suena una más abajo, con el 8 debajo de la clave */if(O.octava)h+=`<text x="77" y="${y+s*3.55}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="34" fill="#2c1a0c">8</text>`;
    if(!k)h+=`<g font-family="Georgia,serif" font-weight="700" font-size="${s*2.7}" text-anchor="middle" fill="#2c1a0c"><text x="154" y="${y-2.05*s}">${O.met}</text><text x="154" y="${y-.05*s}">4</text></g>`;
    for(let c=1;c<=4;c++){const x=XN+c*W;h+=c===4&&k===nr-1?`<path d="M${x-12} ${y-4*s}V${y}" stroke="${TI}" stroke-width="2.6"/><path d="M${x-3} ${y-4*s}V${y}" stroke="${TI}" stroke-width="8"/>`:`<path d="M${x} ${y-4*s}V${y}" stroke="${TI}" stroke-width="2.6"/>`}
    const X=q0=>{if(O.pares){const c=Math.floor(q0/O.met);return XN+(c%4+.14+(q0%O.met)/O.met*.9)*W}/* la corchea se arrima a su nota con puntillo, para no pegarse a la que sigue */const q=q0%1===.5?q0-.3:q0%1===0&&O.mel.some(m=>m[1]===q0-.5)?q0+.4:q0,c=Math.floor(q/O.met);return XN+(c%4+.13+(q%O.met)/O.met*.93)*W};
    O.mel.forEach(([n0,q,d],i)=>{if(Math.floor(q/O.met/4)!==k)return;const L=O.mel,n=n0+(O.octava?12:0),par=O.pares&&d===.5&&(q%1===0?L[i+1]&&L[i+1][1]===q+.5&&L[i+1][2]===.5:L[i-1]&&L[i-1][1]===q-.5);h+=nota(X(q),y,s,n,par?1:d,i);if(n===66&&q%1===0)h+=`<text x="${X(q)-s*1.35}" y="${y-paso[n]*s/2+s*.42}" font-family="Georgia,serif" font-size="${s*1.5}" text-anchor="middle" fill="#2c1a0c">♯</text>`;
      if(par&&q%1===0){const yy=y-paso[n]*s/2,arr=paso[n]<4,a=arr?s*.6:-s*.6,t=yy+(arr?-3.2:3.2)*s;h+=`<path d="M${X(q)+a-2.5} ${t}H${X(q+.5)+a+2.5}" stroke="#1b1626" stroke-width="${s*.42}"/>`}});H.forEach(([q,i,j])=>{if(Math.floor(q/O.met/4)===k)h+=callado(X(q),y,s,`s${i}-${j}`)})}
  papel(`<svg viewBox="0 0 1364 574">${h}</g></svg>`,{k:O.k,...op});hojaN=-1;pagina(0)}
function partitura(op){if(OB!==K265)return partituraDe(OB,op);const s=23,X0=34,X1=1330,XN=200,W=(X1-XN)/4;let h='',id=0;const pie=[128,316,504];
  for(let k=0;k<6;k++){const y=pie[k%3];if(k%3===0)h+=`${k?'</g>':''}<g class="pag" id="pag${k/3}"><text x="1330" y="560" text-anchor="end" font-family="Georgia,serif" font-size="26" fill="#7a5a30">${k/3+1} de 2</text>`;for(let i=0;i<5;i++)h+=`<line x1="${X0}" x2="${X1}" y1="${y-i*s}" y2="${y-i*s}" stroke="${TI}" stroke-width="2"/>`;h+=clave(80,y-s,s);
    if(!k)h+=`<g font-family="Georgia,serif" font-weight="700" font-size="${s*2.7}" text-anchor="middle" fill="#2c1a0c"><text x="150" y="${y-2.05*s}">2</text><text x="150" y="${y-.05*s}">4</text></g>`;
    for(let c=1;c<=4;c++){const x=XN+c*W;h+=c===4&&k===5?`<line x1="${x-10}" x2="${x-10}" y1="${y-4*s}" y2="${y}" stroke="${TI}" stroke-width="2.4"/><line x1="${x-2}" x2="${x-2}" y1="${y-4*s}" y2="${y}" stroke="${TI}" stroke-width="7"/>`:`<line x1="${x}" x2="${x}" y1="${y-4*s}" y2="${y}" stroke="${TI}" stroke-width="2.4"/>`}
    for(let c=0;c<4;c++){const N=DER.filter(n=>n[1]>=k*8+c*2&&n[1]<k*8+c*2+2),pos=[[],[.3],[.27,.72],[.2,.55,.8]][N.length],cab=[];
      N.forEach(([n,q,d],i)=>{const x=XN+(c+pos[i])*W;cab.push(x+s*.6);h+=nota(x,y,s,n,d,id++,N.length===3&&i?{top:y-s*3.8}:{})});
      if(N.length===3){const a=cab[1],b=cab[2],t=y-s*3.8;h+=`<path d="M${a-1.7} ${t}H${b+1.7}V${t+8.5}H${a-1.7}ZM${b-s*.9} ${t+13}H${b+1.7}V${t+20}H${b-s*.9}Z" fill="#1b1626"/>`}}}
  papel(`<svg viewBox="0 0 1364 574">${h}</g></svg>`,{k:'k265'});hojaN=-1;pagina(0)}
let hojaN=-1;const pagina=n=>{if(n===hojaN)return;if(n===1&&hojaN===0)M.son('pagina','fx',0,.13);hojaN=n;for(const k of [0,1,2]){const e=$('#pag'+k);e&&e.classList.toggle('on',k===n)}};
const limpiaPartitura=()=>document.querySelectorAll('#papel .nt').forEach(g=>marca(g.dataset.i,''));
const grave=(n,at,d,v)=>programa(at,t=>{const s=piano(n,v);s.g.gain.setTargetAtTime(0,t+d*.96,.12);s.stop(t+d+.9)});
/* la canción a su paso: el niño lleva la melodía y el maestro lo sigue con la mano izquierda y la octava. [i0,i1) en notas */
async function cancion(i0,i1,{ej,b0=.72,luz='compas',hoja=true,doble=OB.doble??.2,dura=false,tipo='obra',hab=OB.hab,cierra=true,ayuda=[2,4.5]}={}){const f=abreFila({ej,tipo,hab,guia:hoja?'partitura':'tecla'});const juntos=paciencia(f);let i=i0,b=b0,ant=null,ult=now()+.3;const dt=[],L=OB.mel,IZQ=OB.acc,VU=OB.vuelta;let desde=0,fin=0;
  const da=k=>luz!=='no'&&(luz==='todas'||luz==='compas'&&L[k][1]%2===0||k===i0);
  turno('nino');if(hoja){marca(i,'tuya');pagina(Math.floor(L[i][1]/VU))}if(luz!=='no')M.brilla(L[i][0]);
  M.oirYa((n,t,v,fz)=>{if(i>=i1)return;const [e,q,d]=L[i];/* todavía es silencio: no cuenta */if(t<desde){f.nota(null,n,{fuerza:fz});return}f.nota(e,n,{luz:M.pide(e),fuerza:fz});if(n!==e){if(!juntos(i,e,t))return;n=e}ult=t;if(ant&&q-ant.q>.7){const x=(t-ant.t)/(q-ant.q);dt.push(x);if(x<1.6)b=Math.max(.42,Math.min(1.1,b*.6+x*.4))}ant={t,q};
    const sig=i+1<L.length?L[i+1][1]:OB.fin;for(const [m,p,l,w] of IZQ)if(p>=q&&p<sig)grave(m,t+(p-q)*b,l*b,w||.4);if(doble)grave(n+12,t,d*b,doble);
    if(dura&&d>=2)M.llena(n,d*b*.9);if(hoja){marca(i,'suena');const h=i;programa(t+Math.max(.22,d*b*.85),()=>marca(h,'ya'))}
    const hu=Math.round(sig-q-d),fs=t+(q+d-q)*b;if(hu>0){/* el silencio dura lo suyo: puño, y la música sigue debajo */const h=i;for(let k=0;k<hu;k++){programa(fs+k*b,()=>{if(!k)puno(hu*b);f.silencio();if(hoja)marca(`s${h}-${k}`,'suena')});programa(fs+(k+1)*b-.04,()=>hoja&&marca(`s${h}-${k}`,'ya'))}desde=fs+(hu-.4)*b;ult=fs+hu*b}
    i++;brilla(-1);if(i<i1){const esp=hu>0?fs-t+(hu-.4)*b:0;programa(t+esp,()=>{if(hoja)marca(h1,'tuya')});const h1=i;if(hoja&&L[i][1]&&L[i][1]%VU===0){const g=L[i][1]/VU;programa(t+Math.max(.3,esp-.5*b),()=>pagina(g))}if(da(i)){const k=i;programa(t+Math.max(.13,esp),()=>{if(i===k)brilla(L[k][0])})}}else if(hu>0)fin=fs+hu*b},(n,t)=>{if(dura&&M.barra&&M.barra.n===n)M.vacia()},n=>n===L[i0][0]);
  solo(async()=>{let u=now()+.5;for(let k=i0;k<i1;k++){const [n,q,d]=L[k];await dedo(n,u,d*b0*.88,.75);u+=((k+1<L.length?L[k+1][1]:q+d)-q)*b0}});
  const pide=invita();while(i<i1){await cuando(()=>i>=i1,.1);const z=now()-ult;if(i>=i1)break;const e=L[i][0];if(z>ayuda[0]&&!M.pide(e)){brilla(e);f.ayuda(1)}if(z>ayuda[1])brilla(e,true);await pide(z)}
  brilla(-1);await cuando(()=>!Object.keys(M.viv).length,Math.max(1.2,2*b));if(fin>now())await hasta(fin);M.vacia();M.oir(null);turno(null);cierraFila();if(cierra)await dorm(.3);dt.sort((x,y)=>x-y);return dt[dt.length>>1]||b0}
/* a tempo con Tic: el pulso no espera; el niño se vuelve a subir cuando pueda */
const aTempo=(b,o)=>conTic(()=>aTempoUna(b,o),r=>S.firme?r:r?99:0,S.firme?OB.mel.filter(x=>!(o.maestro&&o.maestro(x[1]))).length:1,o.maestro?null:()=>cancion(0,OB.mel.length,{ej:o.ej+'-despacio',b0:b*1.15,luz:'todas',dura:o.dura}));
async function aTempoUna(b,{ej,doble=OB.doble??.22,dura=false,maestro=()=>false,luz='compas',descansa=0}={}){const f=abreFila({ej,tipo:'obra',hab:OB.hab+'-pulso',guia:'partitura'}),L=OB.mel,IZQ=OB.acc,FI=OB.fin,ME=OB.met,hecho=new Set,fuera=new Set,VO=[0,.168,.175];let seg=0,nm=0;limpiaPartitura();pagina(0);turno('nino');marca(0,'tuya');const c=now()+.7,t0=c+4*b;
  for(let k=0;k<4;k++){M.son('t'+(k%2+1),'tic',c+k*b-VO[k%2+1],1.5);programa(c+k*b,at=>{K.habla=at})}
  for(let k=0;k<FI+4;k++)programa(c+k*b,at=>{clic(at,k%ME===0);late(at,b)});
  for(const [n,q,d,w] of IZQ)grave(n,t0+q*b,d*b,w||.4);if(doble)for(const [n,q,d] of L)grave(n+12,t0+q*b,d*b,doble);
  huecos(OB).forEach(([q,i,j])=>{programa(t0+q*b,()=>{if(!j&&!maestro(L[i][1]))puno((i+1<L.length?L[i+1][1]:FI)*b-q*b);if(!maestro(L[i][1]))f.silencio();marca(`s${i}-${j}`,'suena')});programa(t0+(q+1)*b-.04,()=>marca(`s${i}-${j}`,'ya'))});
  L.forEach(([n,q,d],k)=>{if(maestro(q)){hecho.add(k);nm++;toca(n,t0+q*b,d*b*.92,.72);programa(t0+q*b,()=>{marca(k,'suena');if(!k||!maestro(L[k-1][1])){turno('maestro');/* el niño descansa contando, con el puño */if(descansa){puno(descansa*b);for(let z=0;z<descansa;z++)f.silencio()}}});programa(t0+(q+d*.9)*b,()=>{marca(k,'ya');if(k+1<L.length&&!maestro(L[k+1][1]))turno('nino')});return}const antes=Math.min(.7*b,k?(q-L[k-1][1])*b*.7:.7*b);programa(t0+q*b-antes,()=>{if(hecho.has(k))return;marca(k,'tuya');if(luz==='todas'||q%2===0||seg>=2)brilla(n)});
    programa(t0+(q+Math.min(.5,d*.8))*b,()=>{if(!hecho.has(k)){fuera.add(k);f.omitida(n);marca(k,'');seg++;if(M.pide(n)&&!(k+1<L.length&&L[k+1][0]===n))brilla(-1)}})});
  for(let g=1;g*OB.vuelta<FI;g++)programa(t0+(g*OB.vuelta-.45)*b,()=>pagina(g));
  M.oir((n,t,v,fz)=>{let m=-1,mj=.5;L.forEach(([p,q],k)=>{const x=Math.abs((t-t0)/b-q);if(p===n&&!hecho.has(k)&&!fuera.has(k)&&x<mj){mj=x;m=k}});if(m<0){f.nota(null,n,{fuerza:fz});return}f.nota(n,n,{desfase:Math.round(((t-t0)/b-L[m][1])*b*1000),luz:M.pide(n),fuerza:fz});
    hecho.add(m);seg=0;marca(m,'suena');brilla(-1);const d=L[m][2];if(dura&&d>=2)M.llena(n,d*b*.86);programa(t+Math.max(.22,d*b*.8),()=>marca(m,'ya'))},n=>{if(dura&&M.barra&&M.barra.n===n)M.vacia()});
  solo(async()=>{for(const [n,q,d] of L)if(!maestro(q))await dedo(n,t0+q*b,d*b*.88,.75)});
  await hasta(t0+FI*b+.1);brilla(-1);await suelto(2);M.vacia();M.oir(null);turno(null);cierraFila();return hecho.size-nm}
/* el maestro toca un trozo de la melodía con su bajo. Devuelve cuándo termina */
function trozo(i0,i1,b,{at=now()+.2,hoja=true,v=.72,luz=true}={}){const L=OB.mel,q0=L[i0][1],q1=i1<L.length?L[i1][1]:OB.fin;for(let k=i0;k<i1;k++){const [n,q,d]=L[k];toca(n,at+(q-q0)*b,d*b*.92,v,luz);if(hoja){programa(at+(q-q0)*b,()=>{marca(k,'suena');if(q>=OB.vuelta)pagina(Math.floor(q/OB.vuelta))});programa(at+(q-q0+d*.9)*b,()=>marca(k,'ya'))}}
  if(hoja)for(const [q,i,j] of huecos(OB))if(i>=i0&&i<i1){programa(at+(q-q0)*b,()=>marca(`s${i}-${j}`,'suena'));programa(at+(q-q0+.95)*b,()=>marca(`s${i}-${j}`,'ya'))}
  for(const [n,q,d,w] of OB.acc)if(q>=q0&&q<q1)grave(n,at+(q-q0)*b,d*b,w||.38);return at+(q1-q0)*b}
/* ---------- la postura, en el medallón ---------- */
/* respirar, como en la 1.1: la burbuja crece al tomar aire y se achica al soltarlo, y se vuelve el medallón */
async function respira(v,veces=2){const b=M.el($('#esc'),'suelto');b.id='burb';b.style.cssText='position:absolute;left:800px;top:310px;z-index:3';const z=(a,c,d,o=1)=>anim(b,[{transform:`scale(${a})`,opacity:o},{transform:`scale(${c})`,opacity:1}],{d,easing:'ease-in-out',fill:'both'});z(.3,1.3,1.1,0);await dice(v,.15);
  for(let i=0;i<veces;i++){son('in','fx',0,1.1);z(1.3,3.3,3);await dorm(3.1);son('out','fx',0,1);z(3.3,1.3,3);await dorm(3.1)}
  anim(b,[{transform:'scale(1.3)',opacity:1},{transform:'scale(4.4)',opacity:0}],{d:.9,fill:'both'});await dorm(.45);$('#med').classList.add('on');await dorm(.6);b.remove()}
async function postura(partes){await dice(S.tic?'F-prepara':'H-prepara',.1);const q=S.quien==='david'?'david':'sarah',N=$('#vN');N.innerHTML=[0,1,2,3,4].map(i=>`<img src="a/${q}-e${i}.webp" style="left:104px;top:36px;width:352px;opacity:${i?0:1}">`).join('')+`<img src="a/banco.webp" style="left:226px;top:376px;width:156px;z-index:-1"><i style="position:absolute;left:120px;top:484px;width:300px;height:30px;border-radius:50%;background:radial-gradient(closest-side,rgba(110,66,20,.42),transparent);z-index:-2"></i>`;$('#vM').innerHTML=`<img src="a/${q}-mano.webp" style="left:60px;top:150px;width:420px">`;$('#vN').classList.add('on');$('#vM').classList.remove('on');if(partes[0][0]!=='respira'){$('#med').classList.add('on');await dorm(.6)}
  for(const [k,v] of partes){if(k==='respira'){await respira(v);continue}if(k==='espalda'){const t=now()+.7,I=[...N.children];[1,2,3,4].forEach(i=>programa(t+i*.13,()=>I.forEach((e,j)=>{if(j<5)e.style.opacity=j===i?1:0})));programa(t+.7,()=>M.campanitas(now()))}
    if(k==='mano'){N.classList.remove('on');$('#vM').classList.add('on');const b=M.el($('#vM'),'');b.id='burb';b.style.cssText=q==='david'?'left:400px;top:372px;z-index:-1':'left:404px;top:338px;z-index:-1';anim(b,[{transform:'scale(.1)',opacity:0},{transform:'scale(1)',opacity:1}],{d:.8,delay:700,easing:'cubic-bezier(.2,.9,.3,1.2)',fill:'both'})}
    await dice(v,.7)}
  $('#med').classList.remove('on');await dorm(.5)}
/* ---------- hora del lápiz: la hoja grande, un bloque a la vez ---------- */
async function lapiz(svg,partes){/* partes: [voz, [x%,y%,escala] ] */const g=$('#guia');g.innerHTML=svg;anim(g,[{opacity:0,transform:'translateY(60px)'},{opacity:1,transform:'none'}],{d:.8});await dorm(.8);let u='none';
  for(const [v,z,f] of partes){const t=z?`translate(${z[0]}px,${z[1]}px) scale(${z[2]})`:'none';anim(g,[{transform:u},{transform:t}],{d:1.1});u=t;await dorm(.7);f&&f(g);await dice(v,.6)}
  /* al final la hoja queda entera, encima del teclado */anim(g,[{transform:u},{transform:'translateY(-130px) scale(.7)'}],{d:1.1})}
/* espera a que el niño avise con una tecla; mientras, pad y silencio */
async function avisa({espera=3}={}){let ok=false;await dorm(S.mirar?.1:1);cual(true);M.teclas(true);turno('nino');M.oir(()=>{ok=true});solo(async()=>dedo(60,now()+espera,.4));while(!ok)await cuando(()=>ok,1);M.oir(null);cual(false);turno(null);await suelto(1)}
const ORLA=(x,y)=>`<g transform="translate(${x} ${y})" fill="none" stroke="#c9971a" stroke-width="3" stroke-linecap="round"><path d="M-120 0C-80 -14 -50 14 -16 0M120 0C80 -14 50 14 16 0"/><path d="M0 -9L9 0L0 9L-9 0Z" fill="#a3283c" stroke="none"/></g>`;
/* pluma: escribe siguiendo puntos [x,y,t] del cuaderno */
const pluma=(P,at)=>{const pl=([x,y])=>`translate(${x-3}px,${y-226}px)`,t0=P[0][2],T=P[P.length-1][2]-t0;const a=anim('#pluma',P.map(p=>({transform:pl(p),opacity:p[3]??1,offset:(p[2]-t0)/T})),{d:T,easing:'linear'});return a};
S.vezLibre=0;
return{comprueba,K265,respira,ticCanta,puno,presenta,llega,invita,NOM,COL,nom,libres,sigue,eco,imita,ticSigue,pulso,sosten,fraseTic,papel,sinPapel,marca,frase,bolitas,tarjetas,DER,IZQ,obra,get mel(){return OB.mel},callado,abreYa:pideYa,partitura,pagina,limpiaPartitura,cancion,aTempo,trozo,postura,lapiz,avisa,ORLA,pluma,nota,clave,grave}})();
