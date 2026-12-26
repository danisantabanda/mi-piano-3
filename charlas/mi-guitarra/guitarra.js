'use strict';
/* La guitarra en pantalla. Se ve como en un espejo: el brazo a la izquierda y la cuerda gruesa hacia el techo,
   para que «una caricia hacia el suelo» baje también en la pantalla. Cuerda 6 = gruesa … cuerda 1 = delgada. */
const G=(()=>{
const {$,el,now,programa}=M,esc=$('#esc');
const ID={6:'E2',5:'A2',4:'D3',3:'G3',2:'B3',1:'E4'},GR={6:9,5:7.6,4:6.2,3:5.2,2:4.2,1:3.2};
const Y=n=>76+(6-n)*57,X0=0,X1=1428;
const trastes=[96,226,349,465,575,678].map(x=>`<rect x="${x}" y="40" width="9" height="354" fill="url(#tr)"/>`).join('');
const veta=[...Array(26)].map((_,i)=>{const y=6+i*17;return`<path d="M730 ${y}C980 ${y-5+i%3*4} 1240 ${y+6-i%4*3} 1600 ${y+(i%5)-2}" stroke="#a8641e" stroke-opacity="${.10+i%3*.05}" stroke-width="${1.5+i%3}" fill="none"/>`}).join('');
const roseta=[...Array(40)].map((_,i)=>{const a=i*Math.PI/20;return`<path transform="translate(${900+206*Math.cos(a)} ${218+206*Math.sin(a)}) rotate(${i*9})" d="M-8 0L0 -7L8 0L0 7Z" fill="${i%2?'#f3dba0':'#8c2f1c'}"/>`}).join('');
const caja=el(esc,'',`<svg viewBox="0 0 1600 436"><defs>
<linearGradient id="ma" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f0b45c"/><stop offset=".5" stop-color="#e39a3e"/><stop offset="1" stop-color="#c77a28"/></linearGradient>
<linearGradient id="di" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5a3420"/><stop offset=".5" stop-color="#472717"/><stop offset="1" stop-color="#331a0e"/></linearGradient>
<linearGradient id="tr" x1="0" x2="1"><stop offset="0" stop-color="#8d8573"/><stop offset=".45" stop-color="#fbf4dc"/><stop offset="1" stop-color="#7c725e"/></linearGradient>
<radialGradient id="bo" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#1a0c06"/><stop offset=".8" stop-color="#2d160b"/><stop offset="1" stop-color="#4a2715"/></radialGradient></defs>
<path d="M0 26H560C640 26 690 10 760 0H1600V436H760C690 426 640 410 560 410H0Z" fill="url(#ma)"/><path d="M0 26H560C640 26 690 10 760 0H1600" fill="none" stroke="#5c2f12" stroke-width="7"/>${veta}
<circle cx="900" cy="218" r="222" fill="#7a3c1a"/><circle cx="900" cy="218" r="190" fill="#7a3c1a"/>${roseta}<circle cx="900" cy="218" r="186" fill="url(#bo)" stroke="#f3dba0" stroke-width="5"/>
<rect x="-10" y="34" width="742" height="366" rx="6" fill="url(#di)" stroke="#1f0f07" stroke-width="4"/>${trastes}
<g fill="#f3e6c4"><circle cx="410" cy="218" r="13"/><circle cx="630" cy="218" r="13"/></g>
<rect x="1396" y="34" width="86" height="366" rx="16" fill="#4a2715" stroke="#26120a" stroke-width="5"/><rect x="1422" y="48" width="14" height="338" rx="6" fill="#fbf4dc"/>
${[6,5,4,3,2,1].map(n=>`<path d="M0 ${Y(n)+9}H1428" stroke="#1b0c04" stroke-opacity=".32" stroke-width="${GR[n]}"/>`).join('')}
${[6,5,4,3,2,1].map(n=>`<g class="cu" data-n="${n}"><path class="halo" stroke-width="${GR[n]+19}" d="M0 ${Y(n)}H1428"/><path stroke="#4b3a24" stroke-width="${GR[n]+3}" d="M0 ${Y(n)}H1428"/><path class="alma" stroke="${n>3?'#d9b778':'#f6efdd'}" stroke-width="${GR[n]}" ${n>3?'':''} d="M0 ${Y(n)}H1428"/></g>`).join('')}</svg>
<div class="animal" id="oso" style="left:160px;top:86px"></div><div class="animal" id="grillo" style="left:160px;top:350px"></div>
<div id="flecha"><svg viewBox="0 0 120 250"><path class="fle" d="M44 12H76V140H108L60 218L12 140H44Z" stroke-linejoin="round"/></svg></div>
<div id="palma"><svg viewBox="0 0 330 320"><path d="M96 300C58 262 44 214 16 172C4 152 28 134 48 150L88 192L78 62C76 34 112 30 118 58L132 150L138 30C140 4 176 4 178 32L180 150L200 46C206 20 240 26 236 54L222 162L252 96C264 72 294 84 286 110C272 160 264 220 236 300Z" fill="#f4c9a0" stroke="#7a4524" stroke-width="7" stroke-linejoin="round"/><path d="M100 226C140 208 190 208 226 232" fill="none" stroke="#c98d62" stroke-width="5" stroke-linecap="round"/></svg></div>`);caja.id='guit';
/* el oso y el grillo, dibujados con código (provisionales: el dibujo final lo decide Diseño) */
const OSO=`<svg viewBox="0 0 148 148"><g stroke="#4a2611" stroke-width="4"><circle cx="38" cy="46" r="18" fill="#9a5f33"/><circle cx="110" cy="46" r="18" fill="#9a5f33"/><circle cx="74" cy="82" r="48" fill="#ad6f3f"/><ellipse cx="74" cy="101" rx="25" ry="19" fill="#ecc897"/></g><circle cx="38" cy="47" r="8" fill="#ecc897"/><circle cx="110" cy="47" r="8" fill="#ecc897"/><path d="M46 74q8 8 17 0M85 74q8 8 17 0" stroke="#2b1408" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="74" cy="93" rx="9" ry="6.5" fill="#2b1408"/><path d="M74 99v7q-7 7-13 2M74 106q7 7 13 2" stroke="#2b1408" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
const GRI=`<svg viewBox="0 0 148 148"><g stroke="#24451a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M96 60C112 34 122 28 134 30M88 56C94 34 104 20 118 16" fill="none"/><path d="M52 98L30 60L18 112M66 100L52 122M86 100L92 124M100 94L114 116" fill="none" stroke-width="6"/><path d="M20 92C26 68 62 62 98 72L96 98C66 110 34 108 20 92Z" fill="#7cb342"/><path d="M28 88C44 70 72 68 90 76C74 94 48 98 28 88Z" fill="#c5e39a"/><circle cx="102" cy="78" r="23" fill="#8bc34a"/></g><circle cx="109" cy="73" r="7.5" fill="#fff"/><circle cx="111" cy="74" r="4.5" fill="#1b2a12"/><path d="M103 90q8 5 14-2" stroke="#24451a" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;
$('#oso').innerHTML=OSO;$('#grillo').innerHTML=GRI;
const oreja=el(esc,'',`<svg viewBox="0 0 40 40" fill="none" stroke="#3b2412" stroke-width="3.4" stroke-linecap="round"><path d="M10 16C10 7 30 5 30 17C30 25 22 25 21 31C20 37 12 36 12 30M16 17C16 12 24 12 24 17C24 20 19 20 19 24"/></svg>`);oreja.id='oreja';
const C={};for(const g of caja.querySelectorAll('.cu')){const n=+g.dataset.n;C[n]={g,ps:[...g.querySelectorAll('path')],a:0,t:0,f:0}}
/* ---------- la vibración: gruesa, ancha y lenta; delgada, angosta y rápida ---------- */
let corre=false;
function vibra(n,fz=1){const c=C[n];c.a=(5+n*1.5)*fz;c.t=performance.now();c.f=.021-n*.0017;if(!corre){corre=true;requestAnimationFrame(cuadro)}}
function cuadro(t){let hay=false;for(const n in C){const c=C[n];if(!c.a)continue;const d=(t-c.t)/1000,a=c.a*Math.exp(-d*(c.corta?9:1.5)),y=Y(n);if(a<.35){c.a=0;c.corta=false;for(const p of c.ps)p.setAttribute('d',`M0 ${y}H1428`);c.g.classList.remove('suena','plata');continue}
    hay=true;const k=a*Math.sin((t-c.t)*c.f*2.2);const s=`M0 ${y}Q800 ${(y+k*2).toFixed(1)} 1428 ${y}`;for(const p of c.ps)p.setAttribute('d',s)}
  if(hay)requestAnimationFrame(cuadro);else corre=false}
/* cómo se ve lo que sonó: 'oro' si se oyó; 'plata' si no se pudo comprobar */
function brilla(n,como='oro',fz=1){const c=C[n];c.corta=false;c.g.classList.remove('suena','plata');c.g.classList.add(como==='oro'?'suena':'plata');vibra(n,fz)}
/* ---------- el sonido de la app: guitarra de nailon grabada (ver CREDITOS.md) ---------- */
let mias=[];
function toca(n,at=now(),v=.8,{ver=true}={}){const s=M.son('g-'+ID[n],'piano',at,v);mias.push(s);mias=mias.slice(-24);if(ver)programa(at,()=>brilla(n,'oro',v+.2));return s}
/* caricia hacia el suelo: de la cuerda «desde» a la «hasta» */
function caricia(at=now(),{desde=4,hasta=1,v=.55,paso=.028,ver=true}={}){for(let n=desde,i=0;n>=hasta;n--,i++)toca(n,at+i*paso,v,{ver})}
/* se apagan las cuerdas de la app: antes de escuchar al niño no puede quedar nada sonando */
function calla(d=.05){for(const s of mias)try{s.g.gain.cancelScheduledValues(now());s.g.gain.setTargetAtTime(0,now(),d);s.stop(now()+d*8)}catch(e){}mias=[]}
const apaga=()=>{calla(.03);for(const n in C)C[n].corta=true};
function pide(l=[],fuerte=false){for(const n in C){C[n].g.classList.toggle('pide',l.includes(+n));C[n].g.classList.toggle('fuerte',fuerte&&l.includes(+n))}}
const animal=(q,on=true,habla=false)=>{const e=$('#'+q);e.classList.toggle('on',on);e.classList.toggle('habla',habla)};
const flecha=(m)=>{const e=$('#flecha');e.className=m?'on '+m:''};
const palma=v=>$('#palma').classList.toggle('on',v);
function entra(v=true){caja.classList.toggle('on',v);esc.classList.toggle('cg',v)}
function limpia(){pide();for(const n in C){C[n].a=.1;C[n].corta=true;C[n].g.classList.remove('suena','plata')}mias=[];animal('oso',false);animal('grillo',false);flecha();palma(false);entra(false)}
/* ---------- tocar en la pantalla: sirve para probar sin guitarra. Nunca cuenta como «lo oí» ---------- */
let alTocar=null,tr=null;
const cual=e=>{const r=caja.getBoundingClientRect(),y=(e.clientY-r.top)/r.height*436;let m=null,d=40;for(let n=1;n<=6;n++){const q=Math.abs(y-Y(n));if(q<d){d=q;m=n}}return m};
const pulsa=n=>{if(!M.ac||M.S.pausa)return;toca(n,now(),.75);if(alTocar)alTocar({tipo:'cuerda',cuerda:n,t:now()})};
caja.addEventListener('pointerdown',e=>{e.preventDefault();try{caja.setPointerCapture(e.pointerId)}catch(x){}const n=cual(e);tr={u:n,h:[]};if(n){tr.h.push(n);pulsa(n)}});
caja.addEventListener('pointermove',e=>{if(!tr)return;const n=cual(e);if(!n||n===tr.u)return;const p=n<tr.u?-1:1;for(let k=(tr.u||n-p)+p;;k+=p){tr.h.push(k);pulsa(k);if(k===n)break}tr.u=n;if(tr.h.length>=3&&!tr.car&&(tr.car=1)&&alTocar)alTocar({tipo:'caricia',t:now()})});
for(const x of['pointerup','pointercancel'])caja.addEventListener(x,()=>tr=null);
/* teclas 1 a 6: una cuerda; espacio: caricia; punto: apagar con la mano */
addEventListener('keydown',e=>{if(e.repeat||!M.host.classList.contains('ve')||!caja.classList.contains('on'))return;if(e.key>='1'&&e.key<='6')pulsa(+e.key);else if(e.key===' '){e.preventDefault();caricia(now());if(alTocar)alTocar({tipo:'caricia',t:now()})}else if(e.key==='.'){apaga();if(alTocar)alTocar({tipo:'apagado',t:now()})}});
return{ID,OSO,GRI,toca,caricia,calla,apaga,pide,brilla,vibra,animal,flecha,palma,entra,limpia,set alTocar(f){alTocar=f},cuerdas:C}})();
