'use strict';
/* Canciones de Mi Guitarra como datos (las mismas de CANCIONES.md). ORIGINALES: propuesta para que Daniel apruebe de oído.
   «toca» es lo del niño: compás → {q:'cuerda'|'caricia', c:cuerda, en:[tiempos]}. «bajo» y «piano» son la banda, un acorde por compás.
   solo: compases donde la banda calla por completo; ahí sí se puede oír la guitarra. */
const CANCIONES={
'oso-grillo':{tit:'El oso y el grillo',bpm:80,compas:4,
  melodia:'E4:1 E4:1 G4:1 G4:1 | B4:2 G4:2 | R:4 | B4:1 B4:1 A4:1 A4:1 | G4:2 E4:2 | R:4 | E4:1 G4:1 A4:1 A4:0.5 G4:0.5 | E4:2 E4:2',
  letra:'Duer-me_el o-so | gran-de | | can-ta_el gri-llo | chi-co | | to-dos en mi gui- | ta-rra',
  bajo:[40,43,0,43,40,0,45,40],piano:[[55,59,64],[55,59,62],0,[55,59,62],[55,59,64],0,[57,60,64],[55,59,64]],
  toca:{3:{q:'cuerda',c:6,en:[1,3]},6:{q:'cuerda',c:1,en:[1,3]},8:{q:'cuerda',c:6,en:[1]}},solo:[3,6]},
'suena-mi-guitarra':{tit:'Suena mi guitarra',bpm:76,compas:4,
  melodia:'G4:1 G4:1 A4:1 A4:1 | B4:2 A4:1 R:1 | B4:1 A4:1 G4:1 A4:1 | G4:3 R:1 | D4:1 E4:1 G4:1 G4:1 | A4:2 G4:1 R:1 | B4:1 A4:1 G4:1 E4:1 | G4:3 R:1',
  letra:'Sue-na mi gui- | ta-rra, | sue-na_y no se | va. | Can-ta mi gui- | ta-rra, | can-ta pa-ra | Dios.',
  /* la voz de la canción sigue en SOL; el bajo camina para que no se quede quieta. Todas estas notas caben con las cuerdas al aire */
  bajo:[43,43,40,40,47,38,40,43],piano:[[55,59,62],[55,59,62],[55,59,64],[55,59,64],[55,59,62],[57,62,67],[55,59,64],[55,59,62]],
  toca:Object.fromEntries([1,2,3,4,5,6,7,8].map(k=>[k,{q:'caricia',en:[1]}])),shaker:true}};
const Banda=(()=>{
const {$,el,S,now,programa,hasta,late,clic,son}=M,esc=$('#esc');
const NOM={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=t=>{const m=t.match(/^([A-G])([#b]?)(\d)$/);return 12*(+m[3]+1)+NOM[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
function lee(c){const Lc=c.letra.split('|').map(x=>x.trim());return c.melodia.split('|').map((x,k)=>{let t=0;const ns=x.trim().split(/\s+/).map(z=>{const[a,b]=z.split(':'),o={n:a==='R'?null:midi(a),t,d:+b};t+=+b;return o});if(t!==c.compas)throw Error('compás '+(k+1)+' mide '+t);
  const sil=[];if(Lc[k])for(const w of Lc[k].split(/\s+/)){const p=w.split('-');p.forEach((s,i)=>{if(s!=='')sil.push({s:s.replace(/_/g,' '),fin:i===p.length-1,guion:i===p.length-2&&p[p.length-1]===''})})}
  const can=ns.filter(z=>z.n!==null);if(sil.length!==can.length)throw Error(`letra del compás ${k+1}: ${sil.length} sílabas, ${can.length} notas`);can.forEach((z,i)=>z.sil=sil[i]);return ns})}
for(const k in CANCIONES)CANCIONES[k].c=lee(CANCIONES[k]);
const pan=el(esc,'');pan.id='canc';let dib=null;
const FL='<svg viewBox="0 0 28 42"><path d="M10 3H18V22H27L14 40L1 22H10Z" fill="currentColor"/></svg>';
function pinta(id,toca=true){dib=id;const c=CANCIONES[id];pan.innerHTML=c.c.map((ns,k)=>{const t=toca&&c.toca[k+1];
    return`<div class="co" data-k="${k}">${ns.filter(z=>z.sil).map((z,i,L)=>`<span data-t="${z.t}">${z.sil.s}</span>${z.sil.fin?' ':L[i+1]?'':'-'}`).join('')}<div class="ti">${[1,2,3,4].map(b=>t&&t.en.includes(b)?`<b data-b="${b}"${t.q==='cuerda'?' class="ani"':''}>${t.q==='caricia'?FL:t.c===6?G.OSO:G.GRI}</b>`:`<i data-b="${b}"></i>`).join('')}</div></div>`}).join('');pan.classList.add('on')}
const quita=()=>{pan.classList.remove('on');dib=null};
/* ---------- instrumentos ---------- */
const Z=[36,39,42,45,48,51,54,57,60,63,66,69,72,75];
let vivos=[];const guarda=s=>{vivos.push(s);vivos=vivos.slice(-40);return s};
function piano(n,at,d,v=1){const z=Z.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a),s=guarda(son('q'+z,'piano',at,v,2**((n-z)/12)));s.g.gain.setTargetAtTime(0,at+d,.12);s.stop(at+d+.7);return s}
function onda(n,at,d,v,partes,ataque=.02){const ac=M.ac,g=ac.createGain(),f=440*2**((n-69)/12);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+ataque);g.gain.setTargetAtTime(v*.55,at+ataque,d*.35);g.gain.setTargetAtTime(0,at+d,.07);g.connect(M.bus.piano);const O=partes.map(([h,a,ti])=>{const o=ac.createOscillator(),q=ac.createGain();o.type=ti||'sine';o.frequency.value=f*h;q.gain.value=a;o.connect(q);q.connect(g);o.start(at);o.stop(at+d+.5);return o});return guarda({g,stop(t){for(const o of O)try{o.stop(t)}catch(e){}}})}
/* contrabajo redondo; y la melodía: una flauta de madera suave, mientras llega la voz cantada */
const bajo=(n,at,d,v=.34)=>onda(n,at,d,v,[[1,1],[2,.42],[3,.14],[4,.05]],.012);
const flauta=(n,at,d,v=.15)=>onda(n,at,d,v,[[1,1],[2,.16],[3,.07]],.045);
let ruido=null;function shaker(at,v){const ac=M.ac;if(!ruido){ruido=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruido;f.type='highpass';f.frequency.value=6200;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+.09);s.connect(f);f.connect(g);g.connect(M.bus.fx);s.start(at);s.stop(at+.12)}
/* colchón de fondo de un acorde, para respirar y para la caricia */
const colchon=(ns,at,d,v=.05)=>ns.forEach((n,i)=>{const s=onda(n,at,d,v,[[1,1,'triangle'],[1.003,.7,'triangle'],[2,.12]],1.1);return s});
const calla=(d=.06)=>{for(const s of vivos)try{s.g.gain.cancelScheduledValues(now());s.g.gain.setTargetAtTime(0,now(),d);s.stop(now()+d*8)}catch(e){}vivos=[]};
/* ---------- cuenta y canción ---------- */
/* «un, dos, tres, cuá», con la voz de Tic */
async function cuenta(per,voz=true){const t0=now()+.15;for(let i=0;i<4;i++){const t=t0+i*per;clic(t,!i);programa(t,x=>late(x,per));if(voz&&M.buf['cu'+(i+1)])son('cu'+(i+1),'voz',t-.02,.9)}return t0+4*per}
/* toca una vuelta desde t0. guia: la app también toca lo del niño (la muestra). Devuelve cuándo termina */
function vuelta(id,t0,{bpm,guia=false,melodia=1,banda=1,alCompas,alGolpe,silencioso=false}={}){const c=CANCIONES[id],per=60/(bpm||c.bpm),fin=t0+c.c.length*4*per;
  c.c.forEach((ns,k)=>{const T=t0+k*4*per,solo=(c.solo||[]).includes(k+1);
    programa(T,()=>{pan.querySelectorAll('.co').forEach((e,i)=>e.classList.toggle('va',i===k));if(alCompas)alCompas(k+1,T)});
    for(let b=0;b<4;b++){const at=T+b*per;programa(at,x=>{late(x,per);pan.querySelectorAll('.ti .va').forEach(e=>e.classList.remove('va'));const e=pan.querySelector(`.co[data-k="${k}"] [data-b="${b+1}"]`);if(e)e.classList.add('va')});
      if(banda&&!solo&&c.shaker){programa(at,x=>{shaker(x,b%2?.13:.07)});programa(at+per/2,x=>shaker(x,.05))}}
    for(const z of ns)if(z.n!==null)programa(T+z.t*per,x=>{if(melodia)flauta(z.n,x,z.d*per*.92,.15*melodia);const co=pan.querySelector(`.co[data-k="${k}"]`);pan.querySelectorAll('.si').forEach(e=>e.classList.remove('si'));const s=co&&co.querySelector(`[data-t="${z.t}"]`);if(s)s.classList.add('si')});
    if(banda&&!solo){/* antes de un compás en silencio, la banda suelta temprano */const corta=(c.solo||[]).includes(k+2)?.35:0;
      if(c.bajo[k])programa(T,x=>{bajo(c.bajo[k],x,per*1.8,.3*banda);if(!corta)programa(x+2*per,y=>bajo(c.bajo[k],y,per*1.7,.2*banda))});
      if(c.piano[k])[0,2].forEach(b=>programa(T+b*per,x=>c.piano[k].forEach((n,i)=>piano(n,x+i*.012,per*(b&&corta?1.1:1.9),(b?.75:1)*banda))))}
    const m=c.toca[k+1];if(m)for(const b of m.en){const at=T+(b-1)*per;if(alGolpe)programa(at-.28,()=>alGolpe(k+1,b,at,m));if(guia)programa(at,x=>{m.q==='caricia'?G.caricia(x,{v:.42}):G.toca(m.c,x,.8)})}});
  return fin}
const marca=(k,b,como)=>{const e=pan.querySelector(`.co[data-k="${k-1}"] b[data-b="${b}"]`);if(e){e.classList.remove('oro','plata');e.classList.add(como)}};
const limpiaMarcas=()=>pan.querySelectorAll('b.oro,b.plata').forEach(e=>e.classList.remove('oro','plata'));
return{pinta,quita,cuenta,vuelta,marca,limpiaMarcas,colchon,calla,piano,bajo,flauta}})();
