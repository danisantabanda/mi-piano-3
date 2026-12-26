'use strict';
/* La prueba del oído: Daniel toca su guitarra real y la app mide cuánto entiende. Es lo único que nos dice si los umbrales sirven.
   La grabación se queda en su aparato; solo sale si él aprieta «Guardar» y la comparte. */
const Prueba=(()=>{
const {$}=M,p=document.createElement('div');p.className='pan';p.id='pru';$('#todo').appendChild(p);
const cu=(n,t)=>({t:`Toca tres veces ${t}, sola. Deja que suene.`,q:'cuerda',c:n,s:7});
const PASOS=[cu(6,'la cuerda 6, la más gruesa'),cu(5,'la cuerda 5'),cu(4,'la cuerda 4'),cu(3,'la cuerda 3'),cu(2,'la cuerda 2'),cu(1,'la cuerda 1, la más delgada'),
 {t:'Cuatro caricias suaves con las cuerdas al aire, sin pisar.',q:'golpes',s:8,n:4},{t:'LA mayor: tres rasgueos, dejando sonar.',q:'acorde',a:'La',s:8,n:3},{t:'MI mayor: tres rasgueos, dejando sonar.',q:'acorde',a:'Mi',s:8,n:3},{t:'MI menor: tres rasgueos, dejando sonar.',q:'acorde',a:'Mim',s:8,n:3},
 {t:'Tu ritmo de balada en LA.',q:'libre',s:14}];
let i=-1,rec=[],tomas=[],res=[],vu=null,corta=false;
const espera=s=>new Promise(r=>setTimeout(r,s*1000));
function pinta(cuerpo,pie){p.innerHTML=`<img class="fo" src="${ruta('a/salita-blur.webp')}" alt="" style="filter:brightness(.6)"><div class="hoja" style="left:210px;top:60px;width:1180px;height:690px">${cuerpo}</div><div class="pie">${pie}</div>`}
const boton=(a,t,z='')=>`<button class="bt ${z}" data-a="${a}">${t}</button>`;
/* mide una toma: cuántos golpes oyó y qué entendió en cada uno */
function analiza(paso,b,sr,cal){const g=Oido.ataques(b,sr,{calibracion:cal,sensibilidad:.6}).filter((x,k,L)=>!k||x.t-L[k-1].t>.25),v=g.map(x=>{const z=b.subarray(Math.max(0,Math.round((x.t-.03)*sr)),Math.min(b.length,Math.round((x.t+.47)*sr)));if(paso.q==='cuerda'){const r=Oido.verificarCuerda(z,sr,G.ID[paso.c],{calibracion:cal});return[r.resultado,r.cents===null?'—':Math.round(r.cents)]}if(paso.q==='acorde'){const r=Oido.comprobarAcorde(z,sr,paso.a,{calibracion:cal});return[r.resultado,r.motivo]}return['golpe','']});return{golpes:g.map(x=>+x.t.toFixed(3)),v}}
async function corre(){corta=false;tomas=[];res=[];const m=Oreja.mic,sr=m.sampleRate;let on=false;m.alBloque(b=>{if(on)rec.push(b)});
  pinta('<h2>Un momento de silencio</h2><p>Voy a medir el ruido del cuarto. No toques todavía.</p>','');const cal=await Oreja.calibra();if(corta)return;
  for(i=0;i<PASOS.length;i++){const x=PASOS[i];pinta(`<h2>${i+1} de ${PASOS.length}</h2><p style="font-size:40px">${x.t}</p><p id="cd" style="font-size:34px;color:#7a2013">Prepárate…</p><div class="vu"><i></i></div>`,boton('salta','Saltar'));await espera(2.2);if(corta)return;rec=[];on=true;const T=performance.now();salta=false;
    while(performance.now()-T<x.s*1000&&!salta&&!corta){const q=p.querySelector('#cd'),u=p.querySelector('.vu i');if(q)q.textContent='Toca · '+Math.ceil(x.s-(performance.now()-T)/1000);if(u)u.style.width=Math.min(100,(Oreja.E.nivel||0)*600)+'%';await espera(.06)}on=false;if(corta)return;
    let L=0;for(const b of rec)L+=b.length;const o=new Float32Array(L);L=0;for(const b of rec){o.set(b,L);L+=b.length}tomas.push(o);res.push({paso:x.t,tipo:x.q,meta:x.c||x.a||null,saltado:salta,...analiza(x,o,sr,cal)})}
  final(cal,sr)}
let salta=false;
const nom={si:'sí',no:'no',no_seguro:'no sabe',golpe:'golpe'};
function informe(cal,sr){return{fecha:new Date().toISOString(),aparato:navigator.userAgent,sr,ruido:cal,ajustes:Oreja.mic.ajustes,avisos:Oreja.mic.avisos,pasos:res}}
let ultimo=null;
function final(cal,sr){ultimo={cal,sr};pinta(`<h2>Lo que entendió</h2><div class="caja"><table><tr><th>Paso</th><th>Golpes que oyó</th><th>Qué entendió</th></tr>${res.map(r=>`<tr><td>${r.paso}</td><td>${r.golpes.length}</td><td>${r.v.map(v=>nom[v[0]]+(typeof v[1]==='number'?` (${v[1]>0?'+':''}${v[1]})`:'')).join(' · ')||'nada'}</td></tr>`).join('')}</table></div><p style="margin-top:12px;font-size:23px">Entre paréntesis, qué tan lejos está de la nota, en centésimas de semitono. Guarda los dos archivos y mándalos en el hilo: con eso ajustamos la escucha a tu guitarra.</p>`,boton('wav','Guardar grabación')+boton('json','Guardar resultados')+boton('fin','Terminar','az'))}
function wav(){const sr=ultimo.sr,L=tomas.reduce((a,b)=>a+b.length,0),d=new DataView(new ArrayBuffer(44+L*2)),w=(o,s)=>[...s].forEach((c,k)=>d.setUint8(o+k,c.charCodeAt(0)));w(0,'RIFF');d.setUint32(4,36+L*2,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);w(36,'data');d.setUint32(40,L*2,true);let o=44;for(const t of tomas)for(const x of t){d.setInt16(o,Math.max(-1,Math.min(1,x))*32767,true);o+=2}return new Blob([d.buffer],{type:'audio/wav'})}
const baja=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)};
let alFin=null;
p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='ya')corre().catch(x=>{console.error(x);pinta(`<h2>Algo falló</h2><p>${String(x.message||x).replace(/[<&]/g,'')}</p>`,boton('fin','Volver','az'))});if(a==='salta')salta=true;if(a==='wav')baja(wav(),'mi-guitarra-prueba.wav');if(a==='json'){const o=informe(ultimo.cal,ultimo.sr);let q=0;o.pasos=o.pasos.map((r,k)=>{const z={...r,desde:+(q/ultimo.sr).toFixed(3)};q+=tomas[k].length;return z});baja(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}),'mi-guitarra-prueba.json')}if(a==='fin'){corta=true;p.classList.remove('ve');alFin&&alFin()}});
function abre(f){alFin=f;p.classList.add('ve');escala();pinta(`<h2>¿Me oyes bien, guitarra?</h2><p>Con esto sabemos cuánto entiende la app de una guitarra de verdad. Son ${PASOS.length} pasos cortos, unos dos minutos.</p><p>Tócala afinada, a un metro del aparato, en el cuarto donde estudiarían los niños.</p><p>La grabación se queda en este aparato. Al final tú decides si la guardas.</p>`,boton('fin','Volver')+(Oreja.mic?boton('ya','Empezar','az'):''))}
return{abre,analiza,get res(){return res},PASOS}})();
