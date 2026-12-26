'use strict';
/* La oreja de Mi Guitarra: convierte el micrófono (oido.js), la pantalla y el botón del adulto en los mismos eventos.
   Cada evento lleva su sello, y los sellos nunca se mezclan:
     mic      se midió la altura de una cuerda sola      ataque   se oyó un golpe, sin saber cuál nota
     adulto   lo confirmó un adulto                       pantalla se tocó en la pantalla, no en una guitarra
   La oreja está cerrada mientras suena la app. El audio se analiza aquí y no se guarda ni sale del aparato. */
const Oreja=(()=>{
const {now,$}=M,LAT='mi-guitarra-aparato-v1';
let mic=null,cal=null,det=null,abierta=false,desde=0,modo='ataque',meta=null,oye=null,pend=null,cuenta=0,base=0,hist=[],pico=0,esperaApagado=false,errores=0;
const E={audifonos:false,golpesMic:0};
try{E.audifonos=!!JSON.parse(localStorage.getItem(LAT)||'{}').audifonos}catch(e){}
const guardaAud=v=>{E.audifonos=v;try{localStorage.setItem(LAT,JSON.stringify({audifonos:v}))}catch(e){}};
const emite=e=>{if(oye&&abierta)oye(e)};
const HZ=Object.fromEntries(Oido.CUERDAS.map(c=>[c.num,c.hz])),ID=Object.fromEntries(Oido.CUERDAS.map(c=>[c.num,c.id]));
/* qué cuerda al aire es, si se parece de verdad a una */
function cualEs(b,sr){for(const n of[1,2,3,4,5,6]){const r=Oido.verificarCuerda(b,sr,ID[n],{calibracion:cal});if(r.resultado==='si')return n}return 0}
function bloque(b){cuenta+=b.length;const sr=mic.sampleRate,tb=cuenta/sr;
  let s=0;for(let i=0;i<b.length;i++)s+=b[i]*b[i];const r=Math.sqrt(s/b.length);E.nivel=r;hist.push([tb,r]);while(hist.length&&hist[0][0]<tb-.5)hist.shift();
  const golpes=det.procesar(b);
  if(!abierta||now()<desde){pend=null;return}
  /* la mano que apaga: el sonido cae de golpe, mucho más rápido que una cuerda sola */
  if(esperaApagado){pico=Math.max(pico,r);const v=hist.find(h=>h[0]>=tb-.32);if(v&&pico>cal.ruidoRms*8&&v[1]>pico*.12&&r<v[1]*.2){esperaApagado=false;emite({tipo:'apagado',sello:'ataque',t:now()})}}
  for(const g of golpes){if(pend)break;const t=now()-(tb-g.t);if(t<desde)continue;E.golpesMic++;
    if(modo==='cuerda'){pend={m:cuenta+Math.round(sr*.42),t}}else{pico=0;emite({tipo:'caricia',sello:'ataque',t,fuerza:g.fuerza})}}
  if(pend&&cuenta>=pend.m){const p=pend;pend=null;const z=mic.ultimo(Math.round(sr*.5)),v=Oido.verificarCuerda(z,sr,ID[meta],{calibracion:cal});let n=v.resultado==='si'?meta:cualEs(z,sr);
    emite({tipo:'cuerda',cuerda:n||null,sello:n?'mic':'ataque',t:p.t,cents:v.cents})}}
/* lo que suena por el parlante al tocar la pantalla no puede contar como guitarra */const pant=e=>{pend=null;desde=now();emite({...e,sello:'pantalla'});desde=now()+1.2};
return{E,get hay(){return!!mic},get cal(){return cal},get mic(){return mic},audifonos:guardaAud,
  async conecta(){if(mic)return true;const m=await Oido.abrir({eco:false});mic=m;cal=null;det=Oido.detectorAtaques(m.sampleRate,{});cuenta=0;m.alBloque(b=>{if(cal)bloque(b);else{let s=0;for(const x of b)s+=x*x;E.nivel=Math.sqrt(s/b.length)}});return true},
  /* dos segundos y medio de cuarto en silencio */
  async calibra(){await new Promise(r=>setTimeout(r,2700));const sr=mic.sampleRate;cal=Oido.calibrar(mic.ultimo(Math.round(sr*2.3)),sr);det=Oido.detectorAtaques(sr,{calibracion:cal,sensibilidad:.6});cuenta=0;hist=[];pend=null;return cal},
  async suelta(){if(mic){const m=mic;mic=null;cal=null;await m.cerrar().catch(()=>{})}},
  /* tipo 'cuerda' mide la altura (necesita saber cuál se pidió); 'ataque' solo oye golpes */
  abre({tipo='ataque',cuerda=6,f,apagado=false}){modo=tipo;meta=cuerda;oye=f;pend=null;esperaApagado=apagado;pico=0;abierta=true;desde=now()+.12;G.alTocar=pant;$('#oreja').classList.add('on');$('#oreja').classList.toggle('abierta',!!(mic&&cal))},
  pideApagado(){esperaApagado=true;pico=0},cambia(c){meta=c;pend=null},
  cierra(){abierta=false;oye=null;pend=null;G.alTocar=null;$('#oreja').classList.remove('abierta')},adulto(){emite({tipo:'adulto',sello:'adulto',t:now()})}}})();
