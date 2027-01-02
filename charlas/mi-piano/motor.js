'use strict';
/* Motor de clases de Mi Piano. Sale del piloto 1.1: el tiempo es el del reloj de audio, las esperas se cancelan,
   y cada clase es solo una lista de momentos (ver equipo/estudios/como-se-hace-una-clase.md). */
const M=(()=>{
const $=s=>document.querySelector(s),el=(p,c,h)=>{const e=document.createElement('div');if(c)e.className=c;if(h)e.innerHTML=h;p.appendChild(e);return e};
const host=$('#motor');
host.innerHTML=`<div id="esc"><div class="capa" id="cF"></div><div class="capa" id="cP"></div><div id="vin"></div><canvas id="motas" width="800" height="450"></canvas>
<div id="plano"></div><div id="libro"><div id="cam"><svg id="sL" viewBox="0 0 1600 900"></svg><img id="pluma" src="a/pluma.webp" alt=""></div></div><div id="guia"></div><div id="sol"></div><div id="papel"></div>
<div id="med"><div class="v" id="vN"></div><div class="v" id="vM"></div></div><canvas id="estela" width="800" height="450"></canvas><div id="tic"></div><div id="noche"></div>
<div id="cart"><i></i><span></span></div><div id="teclado"><div id="kb"></div></div><div id="velo"></div><div id="negro"></div><div id="marcaM"><img src="a/logo-m.webp" alt=""><p></p></div></div>`;
const S={timbre:null,quien:'sarah',mirar:false,pausa:false,habla:null,cara:'b',organo:false,clase:null,act:-1,tocadas:0};
function medir(){const W=host.clientWidth,H=host.clientHeight,k=Math.min(W/1600,H/900),w=Math.floor(1600*k),h=Math.floor(900*k),e=$('#esc').style;e.left=Math.round((W-w)/2)+'px';e.top=Math.round((H-h)/2)+'px';e.transform=`scale(${w/1600},${h/900})`}
addEventListener('resize',medir);
/* ---------- audio ---------- */
let ac=null,bus={},buf={},niv={},fuentes=new Set,eco=null;
const now=()=>ac?ac.currentTime:0;
function abre(ctx){if(ac)return;ac=ctx;const fin=ac.createDynamicsCompressor();fin.connect(ac.destination);bus.fin=fin;
  for(const [n,g] of [['voz',1],['piano',.85],['tic',.55],['fx',.45],['organo',.5]]){bus[n]=ac.createGain();bus[n].gain.value=g;bus[n].connect(fin)}
  /* la iglesia: una sala larga para el órgano */
  const L=ac.sampleRate*2.6,b=ac.createBuffer(2,L,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let a=0;for(let i=0;i<L;i++){a+=((Math.random()*2-1)-a)*.35;d[i]=a*Math.pow(1-i/L,2.6)}}
  eco=ac.createConvolver();eco.buffer=b;const g=ac.createGain();g.gain.value=.9;bus.organo.connect(eco);eco.connect(g);g.connect(fin)}
const packs={};
/* un paquete de sonidos es un archivo au-<nombre>.js con AUDIO[nombre]={clave:base64} */
/* pide un archivo y comprueba que llegó de verdad: si la red falla o contesta otra cosa, lo pide otra vez, hasta cuatro */
function trae(src,llego=()=>true){const pide=k=>new Promise((ok,no)=>{const s=document.createElement('script'),mal=()=>{s.remove();if(k<3)setTimeout(()=>pide(k+1).then(ok,no),500*(k+1));else{delete packs[src];no(Error('No cargó '+src))}};{const u=ruta(src);s.src=u+(k?(u.includes('?')?'&':'?')+'otra='+k:'')};s.onload=()=>llego()?ok():mal();s.onerror=mal;document.head.appendChild(s)});return packs[src]||(packs[src]=pide(0))}
async function carga(lista){await Promise.all(lista.map(async p=>{await trae(`au-${p}.js`,()=>AUDIO[p]);await Promise.all(Object.entries(AUDIO[p]).map(async([k,b])=>{if(buf[k])return;const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);buf[k]=await ac.decodeAudioData(u.buffer)}))}))}
const fotos={};
const foto=f=>fotos[f]||(fotos[f]=new Promise(ok=>{const i=new Image;i.onload=()=>{(i.decode?i.decode():Promise.resolve()).then(()=>ok(i),()=>ok(i))};i.onerror=()=>{console.error('No cargó',f);ok(i)};i.src=ruta(`a/${f}.webp`)}));
function nivel(k){if(niv[k])return niv[k];const d=buf[k].getChannelData(0),p=Math.floor(buf[k].sampleRate*.05),a=[];let mx=1e-6;for(let i=0;i<d.length;i+=p){let s=0;for(let j=i;j<Math.min(d.length,i+p);j++)s+=d[j]*d[j];const r=Math.sqrt(s/p);a.push(r);mx=Math.max(mx,r)}return niv[k]=a.map(x=>x/mx)}
function son(k,b,at,vol=1,rate=1,off=0){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[k];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g);g.connect(bus[b]);s.start(Math.max(at||0,now()),off);fuentes.add(s);s.onended=()=>fuentes.delete(s);s.g=g;return s}
function tono(b,f,at,d,v,tipo='sine',f2){const o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f,at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,at+d);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.002);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g);g.connect(bus[b]);o.start(at);o.stop(at+d+.02);fuentes.add(o);o.onended=()=>fuentes.delete(o)}
const ZP=[36,39,42,45,48,51,54,57,60,63,66,69,72,75];
/* suave de verdad: otra grabación del mismo piano, tocada pasito (q36…q75). La usan las clases que lo piden (S.fino) y el piano MIDI */
function piano(n,v=.85,at=0,fino=S.fino){const z=ZP.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a);return son((fino&&v<.45&&buf['q'+z]?'q':'p')+z,'piano',at,v,2**((n-z)/12))}
/* órgano: registros de 8, 4, 2⅔ y 2 pies; dura mientras la tecla esté abajo */
function organo(n){const t=now(),g=ac.createGain(),f=440*2**((n-69)/12),O=[];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.09);g.connect(bus.organo);
  for(const [h,v] of [[.5,.10],[1,.30],[2,.16],[3,.07],[4,.08],[6,.02],[8,.025]])for(const d of [-1.5,1.5]){const o=ac.createOscillator(),q=ac.createGain();o.type=h<=1?'triangle':'sine';o.frequency.value=f*h;o.detune.value=d*(h>1?1.3:1);q.gain.value=v*.5;o.connect(q);q.connect(g);o.start(t);O.push(o)}
  const x={g,stop(at){for(const o of O)try{o.stop(at)}catch(e){}},corta(){g.gain.cancelScheduledValues(now());g.gain.setTargetAtTime(0,now(),.09);x.stop(now()+.7)}};O.forEach(o=>{fuentes.add(o);o.onended=()=>fuentes.delete(o)});return x}
/* marimba: la lámina de madera y su cuarto armónico; se apaga sola, aunque la tecla siga abajo */
function marimba(n,v=.8,at=0,CA){const t=Math.max(at||0,now()),g=ac.createGain(),f=440*2**((n-69)/12),O=[],z=Math.min(1.5,Math.max(.5,1.15*2**((60-n)/24)));g.gain.value=v*.95;g.connect(bus.piano);
  for(const [h,a,d] of CA?[[1,.8,1.9],[2.76,.2,.9],[5.4,.09,.35]]:[[1,.95,z],[4,.26,z*.32],[9.9,.09,.07]]){const o=ac.createOscillator(),q=ac.createGain();o.type='sine';o.frequency.value=f*h;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(a,t+.003);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q);q.connect(g);o.start(t);o.stop(t+d+.05);O.push(o);fuentes.add(o);o.onended=()=>fuentes.delete(o)}
  return{g,stop(at){for(const o of O)try{o.stop(at)}catch(e){}},corta(){}}}
/* con qué suena el teclado ahora (Daniel, 25-dic: que haya cambios de sonido). S.organo, S.timbre='marimba' o 'cajita' (de música), o el piano */
const voz=(n,v,at,fino)=>S.organo?organo(n):S.timbre?marimba(n,v,at,S.timbre==='cajita'):piano(n,v,at,fino);
/* sorpresitas para recuperar la atención: tocan a la puerta, y el resorte de un salto */
function golpes3(at,k=3){for(let i=0;i<k;i++){const t=at+i*.27;tono('fx',170,t,.13,1.5,'sine',85);tono('fx',420,t,.05,.6,'triangle',190);tono('fx',1300,t,.014,.35,'square')}return at+k*.27}
const resorte=(at=now())=>{tono('fx',260,at,.24,.4,'sine',900);tono('fx',520,at+.02,.18,.12,'triangle',1500)};
/* pad de fondo: bucle sin costura */
let pad=null;
function padEntra(k,v=.1,bajo=900){padSale(1.4);const t=now(),g=ac.createGain(),f=ac.createBiquadFilter(),s=ac.createBufferSource();s.buffer=buf[k];s.loop=true;s.loopStart=.2;s.loopEnd=.2+(PADS[k]||buf[k].duration-.25);f.type='lowpass';f.frequency.setValueAtTime(bajo,t);f.frequency.exponentialRampToValueAtTime(9000,t+2.4);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+1.8);s.connect(f);f.connect(g);g.connect(bus.voz);s.start(t,.2);pad={g,s,f,k}}
function padSale(d=2){if(!pad)return;const p=pad,t=now();pad=null;const v=p.g.gain.value;p.g.gain.cancelScheduledValues(t);p.g.gain.setValueAtTime(v,t);p.g.gain.setTargetAtTime(0,t,d/4);p.s.stop(t+d+.1)}
let PADS={};
/* ---------- esperas cancelables ---------- */
let vuelta=0,esp=[],prog=[];
class Fuera extends Error{}
const hasta=t=>new Promise((ok,no)=>esp.push({t,ok,no,v:vuelta})),dorm=s=>hasta(now()+s);
const cuando=(f,tope=1e9)=>new Promise((ok,no)=>{const fin=now()+tope;esp.push({f:()=>f()||now()>=fin,ok,no,v:vuelta})});
const programa=(at,f)=>prog.push({at,f,v:vuelta});
setInterval(()=>{if(!ac)return;const t=now();for(const e of [...esp])if(e.v!==vuelta){esp.splice(esp.indexOf(e),1);e.no(new Fuera)}else if(e.f?e.f():t>=e.t){esp.splice(esp.indexOf(e),1);e.ok()}
  if(S.pausa)return;for(const p of [...prog])if(p.v!==vuelta)prog.splice(prog.indexOf(p),1);else if(p.at<t+.03){prog.splice(prog.indexOf(p),1);p.f(Math.max(p.at,t))}},12);
const suave=u=>u<=0?0:u>=1?1:u*u*u*(u*(u*6-15)+10);
const anim=(e,k,o)=>(typeof e==='string'?$(e):e).animate(k,{fill:'forwards',easing:'ease-in-out',...o,duration:(o.d||.01)*1000});
const ve=(e,a,d=.5)=>anim(e,[{opacity:a}],{d});
/* ---------- fondos y cámara ---------- */
let fondoN=null;const bgs={};
function fondo(k,d=.8){if(fondoN===k)return;const a=fondoN&&bgs[fondoN];fondoN=k;let b=bgs[k];if(!b){b=new Image;b.className='bg';b.decoding='sync';b.src=ruta(`a/${k}.webp`);b.alt='';bgs[k]=b}$('#cF').appendChild(b);b.getAnimations().forEach(x=>x.cancel());anim(b,[{opacity:0},{opacity:1}],{d});if(a)programaR(()=>{if(fondoN!==k)return;for(const q in bgs)if(q!==k)bgs[q].remove()},d)}
const programaR=(f,d)=>setTimeout(f,d*1000+60);
let CAM={x:800,y:450,z:1},viaje=null;
const cam=(x,y,z,d=0)=>{const a={x,y,z};if(!d){CAM=a;viaje=null}else viaje={de:{...CAM},a,t:now(),d}};
/* plano de cine a pantalla completa: de y a = [x%, y%, escala] */
function plano(k,{de=[0,0,1.04],a=[0,0,1.12],d=6,funde=.9}={}){const i=new Image;i.src=ruta(`a/${k}.webp`);i.alt='';$('#plano').appendChild(i);ve('#plano',1,.01);const t=q=>`translate(${q[0]}%,${q[1]}%) scale(${q[2]})`;anim(i,[{opacity:0},{opacity:1}],{d:funde});anim(i,[{transform:t(de)},{transform:t(a)}],{d,easing:'cubic-bezier(.3,.1,.4,1)'});const v=[...$('#plano').children].slice(0,-1);programaR(()=>v.forEach(x=>x.remove()),funde)}
const sinPlano=(d=.8)=>{ve('#plano',0,d);const v=[...$('#plano').children];programaR(()=>v.forEach(x=>x.remove()),d)};
/* ---------- personajes: la caja mide 1000×960 y el pie cae en (500,930) ---------- */
const BOCAS=['cerrada','media','abierta'].flatMap(b=>[b,b+'-ojos-cerrados']);
const GENTE={},T=$('#tic'),timg={};
function actor(q,frames){const e=el($('#cP'),'pj','<div class="som"></div>'),g=GENTE[q]={q,el:e,img:{},oj:[3+Math.random()*2,0],a:{x:800,y:830,s:.76,o:0},de:null,z:{x:800,y:830,s:.76,o:0},n:''};g.oj[1]=g.oj[0]+.14;e.style.width='1000px';e.style.height='960px';for(const [n,f] of frames){const i=new Image;i.dataset.f=f;i.alt='';i.decoding='sync';e.appendChild(i);g.img[n]=i}return g}
actor('b',[...BOCAS.map(n=>[n,'b-'+n]),...['aplaude','escucha','senala','perfil'].map(n=>[n,'b-'+n])]);
actor('m',[...BOCAS.map(n=>[n,'m-'+n]),['celebra','m-celebra'],['venia','m-venia']]);
for(const [q,k] of [['s','sarah'],['d','david']])actor(q,[...[1,2,3,4,5,6,7,8].map(n=>['p'+n,`${k}-piano-${n}`]),['saluda',k+'-saluda'],['celebra',k+'-celebra']]);
/* los dibujos se piden cuando el personaje va a salir */
const viste=q=>Promise.all(Object.values(GENTE[q].img).map(async i=>{if(i.src)return;await foto(i.dataset.f);i.src=ruta(`a/${i.dataset.f}.webp`)}));
for(const n of [...BOCAS,'celebra']){const i=new Image;i.decoding='sync';i.src=ruta(`a/t-${n}.webp`);i.alt='';T.appendChild(i);timg[n]=i}
/* quién está y dónde. Si no se nombra, se va */
function gente(o={},d=.9){for(const q in GENTE){const g=GENTE[q],a=o[q];if(a&&g.a.o<.02&&!a.desde){Object.assign(g.a,{x:a.x??g.z.x,y:a.y??830,s:a.s??.76})}if(a&&a.desde){Object.assign(g.a,{x:a.desde,y:a.y??830,s:a.s??.76,o:1})}
    g.de={...g.a};g.t=now();g.d=a&&a.d||d;g.z=a?{x:a.x??g.z.x,y:a.y??830,s:a.s??.76,o:1}:{...g.a,o:0};g.pose=a&&a.pose||null;g.flip=!!(a&&a.flip);if(d===0)Object.assign(g.a,g.z,g.de=null)}}
const K={x:-250,y:200,z:.9,de:null,a:{x:-250,y:200,z:.9},t:0,d:1,pose:null,habla:-9,lat:-9,per:.72,n:0,oj:[2,2.12],on:false,estela:0,alto:60};
const volar=(x,y,z=.9,d=1.5,alto=60)=>{K.on=true;if(d){K.de={x:K.x,y:K.y,z:K.z};K.a={x,y,z};K.t=now();K.d=d;K.alto=alto}else Object.assign(K,{x,y,z,de:null,a:{x,y,z}})};
/* Tic salta a una tecla y la hace sonar; K.casa es donde espera, quieto, mientras toca el niño */
const salta=(n,at)=>{if(!K.casa||!tec[n])return;programa(at-.2,()=>{const e=$('#esc').getBoundingClientRect(),r=tec[n].getBoundingClientRect(),z=e.width/1600;volar((r.left+r.width/2-e.left)/z,(r.top-e.top)/z+44,.6,.2,46)});programa(at,t=>late(t,.45))};
const aCasa=(d=.35)=>{if(K.casa&&(K.a.x!==K.casa[0]||K.a.y!==K.casa[1]))volar(...K.casa,d,40)};
const late=(at,per)=>{K.lat=at;K.per=per;K.n++};
const clic=(at,uno)=>{tono('tic',uno?1568:1175,at,.07,uno?.5:.38,'triangle');tono('tic',2800,at,.018,.3)};
const campanitas=at=>[1047,1319,1568].forEach((f,i)=>tono('fx',f,at+i*.12,.2,.35,'triangle'));
/* ---------- dibujo ---------- */
const cx=$('#motas').getContext('2d'),motas=[...Array(46)].map(()=>({x:Math.random()*800,y:Math.random()*450,r:.6+Math.random()*1.7,v:3+Math.random()*7,f:Math.random()*6})),ce=$('#estela').getContext('2d');let chis=[];
function chispas(x,y,n=30,f=1){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=(40+Math.random()*150)*f;chis.push({x:x/2,y:y/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40*f,r:1+Math.random()*2.4,t:0,d:.5+Math.random()*.7})}}
function capa(q,d){const c=CAM,z=1+(c.z-1)*d,x=800+(c.x-800)*d,y=450+(c.y-450)*d;let tx=800-x*z,ty=450-y*z;tx=Math.min(0,Math.max(1600-1600*z,tx));ty=Math.min(0,Math.max(900-900*z,ty));$(q).style.transform=`translate(${tx}px,${ty}px) scale(${z})`}
let prev=0,sucio=false;
/* la boca dura al menos una décima en cada forma: más rápido se ve como un parpadeo */
const boca=(g,a,t)=>{const b=a>.5?'abierta':a>.16?'media':'cerrada';if(!g.bo||t-g.boT>=.1||t<g.boT)if(b!==g.bo){g.bo=b;g.boT=t}return g.bo};
function cuadro(){requestAnimationFrame(cuadro);if(!host.classList.contains('ve'))return;
  const r=performance.now()/1000,t=ac?now():0,rt=ac?t:r,dt=Math.min(.05,Math.max(0,t-prev));prev=t;
  if(viaje){const u=suave((t-viaje.t)/viaje.d);for(const k of ['x','y','z'])CAM[k]=viaje.de[k]+(viaje.a[k]-viaje.de[k])*u;if(u>=1)viaje=null}
  capa('#cF',.86);capa('#cP',1);
  if(S.habla&&t>=S.habla.t0+buf[S.habla.k].duration)S.habla=null;
  for(const q in GENTE){const g=GENTE[q];if(g.de){const u=suave((t-g.t)/g.d);for(const k in g.z)g.a[k]=g.de[k]+(g.z[k]-g.de[k])*u;if(u>=1)g.de=null}
    g.el.style.opacity=g.a.o;const habla=S.habla&&S.habla.q===q;if(g.a.o<.01&&!habla)continue;
    if(rt>g.oj[1]){const z=rt+2.4+Math.random()*3;g.oj=[z,z+.14]}
    let n='cerrada';if(g.pose&&!habla)n=g.pose;else if(habla){const a=nivel(S.habla.k)[Math.max(0,Math.floor((t-S.habla.t0)/.05))]||0;n=boca(g,a,t)}
    if(!g.img[n])n=Object.keys(g.img)[0];if(rt>g.oj[0]&&g.img[n+'-ojos-cerrados'])n+='-ojos-cerrados';
    if(n!==g.n){g.n=n;for(const k in g.img)g.img[k].classList.toggle('on',k===n);if(!g.pose&&S.cara===q)CARA($('#cart i'),`a/${q}-${n}.webp`)}
    g.el.style.transform=`translate(${g.a.x-500}px,${g.a.y-930}px) scale(${g.flip?-g.a.s:g.a.s},${g.a.s*(1+Math.sin(rt*1.7+(q==='b'?1:0))*.004)})`}
  if(K.de){const u=suave((t-K.t)/K.d),A=K.de,Z=K.a;K.x=A.x+(Z.x-A.x)*u;K.y=A.y+(Z.y-A.y)*u-Math.sin(u*Math.PI)*K.alto;K.z=A.z+(Z.z-A.z)*u;if(K.estela&&Math.random()<.9)for(let i=0;i<3;i++)chis.push({x:K.x/2+(Math.random()-.5)*24,y:K.y/2+(Math.random()-.5)*24,vx:(Math.random()-.5)*20,vy:14+Math.random()*24,r:.8+Math.random()*2.2,t:0,d:.6+Math.random()*.8});if(u>=1){K.x=Z.x;K.y=Z.y;K.de=null}}
  T.style.opacity=K.on?1:0;T.style.zIndex=S.salta?3:'';
  if(K.on){if(rt>K.oj[1]){const z=rt+1.8+Math.random()*3;K.oj=[z,z+.12]}
    const fa=(t-K.lat)/K.per,vivo=fa>=0&&fa<1.6,gol=fa>=0?Math.exp(-fa*6):0;let m=K.pose;if(!m){if(S.habla&&S.habla.q==='t'){const a=nivel(S.habla.k)[Math.max(0,Math.floor((t-S.habla.t0)/.05))]||0;m=boca(K,a,t)}else m=t>=K.habla&&t-K.habla<.3?'abierta':gol>.55?'media':'cerrada'}
    if(m!=='celebra'&&rt>K.oj[0])m+='-ojos-cerrados';if(m!==K.m){K.m=m;for(const k in timg)timg[k].classList.toggle('on',k===m)}
    const pen=vivo?(K.n%2?1:-1)*Math.cos(Math.min(1,fa)*Math.PI)*9:Math.sin(rt*1.3)*2.5;
    T.style.transform=`translate(${K.x-146}px,${K.y-140+Math.sin(rt*2.1)*6-(K.pose==='celebra'?Math.abs(Math.sin(rt*6))*24:0)}px) scale(${K.z}) rotate(${pen+(K.de?(K.a.x-K.de.x)*.008:0)}deg)`}
  cx.clearRect(0,0,800,450);for(const p of motas){p.y-=p.v/60;p.x+=Math.sin(rt*.5+p.f)*.12;if(p.y<-5){p.y=455;p.x=Math.random()*800}cx.globalAlpha=.22+.3*(.5+.5*Math.sin(rt+p.f));cx.fillStyle='#fff0c0';cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill()}
  if(chis.length||sucio){ce.clearRect(0,0,800,450);sucio=chis.length>0;for(const c of chis){c.t+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=60*dt;const a=1-c.t/c.d;if(a>0){ce.globalAlpha=a;ce.fillStyle=c.r>2.2?'#fff6d0':'#ffcf5a';ce.beginPath();ce.arc(c.x,c.y,c.r*(.5+a*.5),0,7);ce.fill()}}chis=chis.filter(c=>c.t<c.d)}
  if(barra){const p=Math.min(1,(t-barra.t)/barra.d);barra.i.style.height=p*100+'%';if(p>=1&&!barra.ya){barra.ya=true;barra.e.classList.add('ya');barra.lista&&barra.lista()}}
}
/* ---------- teclado ---------- */
const kb=$('#kb'),NEG=[1,3,6,8,10];let tec={},rang='';
function rango(a=60,b=72,nombres){const q=a+'-'+b+(nombres||'');if(rang===q)return;rang=q;kb.innerHTML='';tec={};const bl=[];for(let n=a;n<=b;n++)if(!NEG.includes(n%12))bl.push(n);const w=100/bl.length;
  bl.forEach((n,i)=>{const e=el(kb,'bl','<div class="dura"><i></i><b></b></div>');e.style.left=i*w+'%';e.style.width=w+'%';tec[n]=e;if([0,2,5,7,9].includes(n%12)&&n<b){const g=el(kb,'ng');g.style.left=(i+1)*w-w*.3+'%';g.style.width=w*.6+'%';tec[n+1]=g}});
  for(const n in tec){const e=tec[n];e.addEventListener('pointerdown',ev=>{ev.preventDefault();try{e.setPointerCapture(ev.pointerId)}catch(x){}if(!S.mirar)baja(+n)});for(const x of ['pointerup','pointercancel','lostpointercapture'])e.addEventListener(x,()=>{if(!S.mirar)sube(+n)})}}
let oye=null,oyeS=null,barra=null,golpes=[],sordo=0;const viv={};
/* un aporreo no es tocar: cinco teclas en un tercio de segundo suenan suaves, se cuentan aparte y no llegan al ejercicio */
function baja(n,v=.85,fz=null){if(!ac||S.pausa)return;/* algunos pianos mandan la nota otra vez antes de soltarla: se suelta y suena de nuevo */if(viv[n]){if(fz===null)return;sube(n)}/* sin un piano que mida la fuerza, suena como lo pide el ejercicio */if(fz===null&&S.toque)v=S.toque;const t=now();golpes=golpes.filter(g=>t-g<.33);golpes.push(t);const apo=golpes.length>=5;
  viv[n]=voz(n,apo?.3:v,0,S.fino||fz!==null);viv[n].t=t;if(tec[n])tec[n].classList.add('abajo');S.tocadas++;if(S.alTocar)S.alTocar(n);
  if(apo){if(t>sordo&&fila)fila.aporreo();sordo=t+.6;return}if(t<sordo)return;if(oye)oye(n,t,v,fz);else previa={n,t,v,fz,voz:!!S.habla}}
/* la nota que llegó un poquito antes de empezar a escuchar (mientras la voz todavía habla, o justo al cambiar de turno) no se pierde: se entrega al abrir (Daniel, 25-dic: «toca como hacer dos veces») */
let previa=null;const oirYa=(f,g,vale=()=>true)=>{const p=previa;previa=null;oye=f;oyeS=g||null;if(p&&now()-p.t<(p.voz?1.6:.35)&&vale(p.n))setTimeout(()=>{if(oye===f)f(p.n,p.t,p.v,p.fz)},0)};
function sube(n){const s=viv[n];if(!s)return;delete viv[n];if(tec[n])tec[n].classList.remove('abajo');if(fila)fila.suelta(n);if(oyeS)oyeS(n,now(),now()-s.t);if(s.corta)s.corta();else{s.g.gain.setTargetAtTime(0,now(),.14);s.stop(now()+.9)}}
const suelto=(d=1.8)=>cuando(()=>!Object.keys(viv).length,d);
const PC={z:59,a:60,w:61,s:62,e:63,d:64,f:65,t:66,g:67,y:68,h:69,u:70,j:71,k:72,o:73,l:74,p:75,'ñ':76,';':76};
const activo=()=>host.classList.contains('ve');
addEventListener('keydown',e=>{if(!activo()||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const n=PC[e.key.toLowerCase()];if(n&&!S.mirar)baja(n)});
addEventListener('keyup',e=>{const n=PC[e.key.toLowerCase()];if(n&&!S.mirar)sube(n)});addEventListener('blur',()=>{if(!S.mirar)Object.keys(viv).forEach(n=>sube(+n))});
const brilla=(n,f)=>{for(const k in tec){tec[k].classList.toggle('pide',Array.isArray(n)?n.includes(+k):+k===n);tec[k].classList.toggle('fuerte',!!f&&+k===n);tec[k].classList.remove('leve')}};
const pide=n=>!!(tec[n]&&tec[n].classList.contains('pide'));
const cual=v=>kb.classList.toggle('cual',v);
const turno=q=>{const k=$('#teclado').classList;k.toggle('mio',q==='maestro');k.toggle('tuyo',q==='nino');if(q!=='maestro')aCasa()};
/* teclado: false, 'medio' (con partitura) o 'grande' */
function teclas(v,g='medio'){const k=$('#teclado').classList;k.toggle('on',!!v);k.toggle('grande',v&&g==='grande');k.toggle('chico',v?g==='chico':k.contains('chico'));$('#cart').classList.toggle('mini',!!v&&g==='chico');$('#cart').classList.toggle('bajo',!v);$('#cart').classList.toggle('alto',!!v&&g==='grande')}
/* los números de los dedos sobre las teclas: {nota:dedo}. Sin nada, se quitan */
function numeros(o={}){for(const n in tec){let e=tec[n].querySelector('.ded');if(o[n]){if(!e){e=el(tec[n],'ded');void e.offsetWidth}e.textContent=o[n]}if(e)e.classList.toggle('on',!!o[n])}}
/* la barra que dura en una tecla */
function llena(n,d,lista){vacia();if(!tec[n])return;const e=tec[n].querySelector('.dura');if(!e)return;e.classList.add('on');barra={e,i:e.querySelector('i'),t:now(),d,lista,n}}
function vacia(){barra=null;for(const e of kb.querySelectorAll('.dura.on')){e.classList.remove('on','ya');e.querySelector('i').style.height=0}}
/* el que toca solo en «Solo mirar» */
async function dedo(n,t,d=.5,v=.75){await hasta(t);baja(n,v);await hasta(t+d);sube(n)}
const solo=f=>{if(S.mirar)f().catch(e=>{if(!(e instanceof Fuera))console.error(e)})};
/* el maestro toca: la tecla se enciende dorada con el sonido */
function toca(n,at,d,v=.8,luz=true){if(luz&&S.salta)salta(n,at);programa(at,t=>{const s=voz(n,v);if(s.corta)programa(t+d,()=>s.corta());else{s.g.gain.setTargetAtTime(0,t+d,.14);s.stop(t+d+.9)}if(luz&&tec[n])tec[n].classList.add('abajo')});if(luz)programa(at+d-.07,()=>{if(tec[n]&&!viv[n])tec[n].classList.remove('abajo')})}
/* ---------- voces ---------- */
const TX={},GAN={};let turnoVoz=0;
/* el letrero nunca tapa una cara (Daniel, 25-dic): si la caja cae sobre la cabeza de alguien, se corre a un lado */
const caras=()=>{const L=[];for(const q in GENTE){const z=GENTE[q].z;if(z.o)L.push([z.x-145*z.s,z.y-905*z.s,z.x+145*z.s,z.y-580*z.s])}if(K.on){const a=K.de?K.a:K;L.push([a.x-112*a.z,a.y-120*a.z,a.x+112*a.z,a.y+95*a.z])}return L};
function aparta(){const c=$('#cart'),e=c.style;e.transition='none';e.left=e.maxWidth='';void c.offsetWidth;const F=caras(),caja=()=>[c.offsetLeft-40,c.offsetTop,c.offsetLeft+c.offsetWidth,c.offsetTop+c.offsetHeight],pisa=()=>{const [a,b,x,y]=caja();return F.filter(f=>a<f[2]&&x>f[0]&&b<f[3]&&y>f[1])};
  const t=pisa();if(t.length){/* los huecos entre caras, el más ancho primero */const H=[];let u=4;for(const f of [...F].sort((p,q)=>p[0]-q[0]).concat([[1596,0,1596,0]])){if(f[0]-u>520)H.push([u+62,f[0]-u-84]);u=Math.max(u,f[2])}let ok=false;for(const [l,w] of H.sort((p,q)=>q[1]-p[1])){e.left=l+'px';e.maxWidth=Math.min(1080,w)+'px';if(!pisa().length){ok=true;break}}if(!ok){e.left=e.maxWidth='';(window.__tapa=window.__tapa||[]).push([S.act+1,$('#cart span').textContent])}}
  void c.offsetWidth;e.transition=''}
async function dice(k,extra=.25,q){q=q||(/^[FJLN]-/.test(k)||k==='yuju'?'t':k.startsWith('mz-')?'m':'b');S.cara=q;const i=$('#cart i');i.className=q==='t'?'t':'';CARA(i,`a/${q}-cerrada.webp`);const h=S.habla={k,q,t0:now()+.05,n:++turnoVoz};h.s=son(k,'voz',h.t0,GAN[k]||1);if(TX[k]){$('#cart span').textContent=TX[k];aparta();$('#cart').classList.add('on')}await hasta(h.t0+buf[k].duration+extra);if(h.n===turnoVoz)$('#cart').classList.remove('on')}
/* si el niño ya tocó, la voz se retira con suavidad */
function calla(){const h=S.habla;S.habla=null;turnoVoz++;$('#cart').classList.remove('on');if(h)try{h.s.g.gain.setTargetAtTime(0,now(),.07);h.s.stop(now()+.4)}catch(e){}}
/* ---------- registro ---------- */
let fila=null;const nadie={nota(){},suelta(){},omitida(){},silencio(){},ritmo(){},ayuda(){},aporreo(){},cerrar(){}};
function abreFila(o){if(fila)fila.cerrar('completo');fila=S.mirar||S.prueba||!S.clase?nadie:Registro.abrir({nino:S.quien,clase:S.clase.reg,escena:`${S.clase.id}.${S.act+1}`,intento:1,...o});return fila}
const cierraFila=(f='completo')=>{if(fila)fila.cerrar(f);fila=null};
/* ---------- limpiar ---------- */
function limpia(){vuelta++;$("#esc").classList.remove("velas","letrero-alto");prog=[];cierraFila('cortado');for(const s of fuentes)try{s.stop()}catch(e){}fuentes.clear();padSale(.05);for(const k in viv)delete viv[k];vacia();oye=oyeS=null;S.habla=null;S.organo=false;S.timbre=null;S.fino=false;S.alTocar=null;S.toque=0;for(const k in tec)tec[k].classList.remove('abajo','pide','fuerte');cual(false);turno(null);$('#cart').classList.remove('on');
  for(const q of ['#plano','#libro','#guia','#sol','#noche','#velo','#negro','#marcaM','#cam','#pluma'])$(q).getAnimations().forEach(a=>a.cancel());$('#plano').innerHTML='';$('#sL').innerHTML='';$('#cam').querySelectorAll('.bk,.ex').forEach(e=>e.remove());$('#papel').classList.remove('on');$('#med').classList.remove('on');$('#papel').dataset.k='';
  S.tic=S.salta=false;K.casa=null;K.pose=null;K.lat=-9;K.on=false;K.estela=0;K.de=null;K.x=-250;gente({},0);document.querySelectorAll('#esc .suelto').forEach(e=>e.remove());chis=[];CAM={x:800,y:450,z:1};viaje=null;numeros();rango(60,72)}
/* ---------- correr una clase ---------- */
/* Daniel, 25-dic: «hacia los 20 minutos cerramos amable, y si algo, le toca repetirla» */const TOPE=20*60;
let pedido=0;
async function prepara(c){await Promise.all([carga(c.packs),...(c.fotos||[]).map(foto),...(c.gente||[]).map(viste)]);Object.assign(TX,c.tx||{})}
async function corre(c,i=0,{alMomento,fin,corta}={}){const mio=++pedido;S.clase=c;await prepara(c);if(mio!==pedido)return;S.pausa=false;limpia();S.firme=!!c.firme;c.limpia&&c.limpia();S.ini=now();host.classList.add('ve');medir();await new Promise(r=>setTimeout(r,30));if(mio!==pedido)return;
  try{for(let k=i;k<c.moms.length;k++){S.act=k;S.salto=k===i;alMomento&&alMomento(k);await c.moms[k][1](S.salto);cierraFila();/* cierre amable: la clase se corta entre dos momentos, nunca en medio de uno */if(corta&&k<c.moms.length-2&&now()-S.ini>TOPE){S.act=-1;return corta()}}S.act=-1;fin&&fin()}catch(e){if(!(e instanceof Fuera))throw e}}
function para(){pedido++;limpia();S.act=-1;S.clase=null}
async function pausar(v=!S.pausa){if(!ac)return;S.pausa=v;host.getAnimations({subtree:true}).forEach(a=>v?a.playState==='running'&&(a.pause(),a.p=1):a.p&&(a.p=0,a.play()));if(v)await ac.suspend();else await ac.resume()}
rango();medir();cuadro();
return{TOPE,golpes3,resorte,numeros,$,el,S,K,GENTE,TX,GAN,buf,bus,viv,host,medir,abre,carga,trae,foto,viste,son,tono,piano,padEntra,padSale,get pad(){return pad},set pads(p){PADS=p},Fuera,hasta,dorm,cuando,programa,anim,ve,fondo,cam,plano,sinPlano,gente,volar,late,clic,campanitas,chispas,rango,baja,sube,suelto,brilla,pide,cual,turno,teclas,llena,vacia,dedo,solo,toca,dice,calla,abreFila,cierraFila,limpia,prepara,corre,para,pausar,now,
  get ac(){return ac},get tec(){return tec},get fila(){return fila},oirYa,oir(f,g){oye=f;oyeS=g||null;previa=null},get barra(){return barra},get oye(){return oye}}})();
