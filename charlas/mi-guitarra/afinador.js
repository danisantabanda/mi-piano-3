'use strict';
/* El afinador. Lo maneja un adulto; el niño escucha y conoce las seis cuerdas. Una cuerda a la vez, de la gruesa a la delgada.
   Seguridad: si una cuerda queda más de dos semitonos por encima, avisa que pare (se puede reventar). */
const Afinador=(()=>{
const {$,now}=M,todo=$('#todo'),p=document.createElement('div');p.className='pan';p.id='afi';
const NOM={6:['MI','la más gruesa'],5:['LA',''],4:['RE',''],3:['SOL',''],2:['SI',''],1:['MI','la más delgada']},HZ={6:82.4069,5:110,4:146.832,3:195.998,2:246.942,1:329.628};
p.innerHTML=`<img class="fo" src="${ruta('a/salita-blur.webp')}" alt="" style="filter:brightness(.55)">
<div class="clavos">${[6,5,4,3,2,1].map(n=>`<button class="cl" data-n="${n}">${NOM[n][0]}<small>${n}</small></button>`).join('')}</div>
<svg class="arco" viewBox="0 0 800 410"><defs><radialGradient id="lu"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd35c"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient></defs>
<path d="M70 360A330 330 0 0 1 730 360" fill="none" stroke="#f8eccb" stroke-width="30" stroke-linecap="round"/><path d="M70 360A330 330 0 0 1 730 360" fill="none" stroke="#c9971a" stroke-width="3"/>
<path id="af-c" d="M371 31.3A330 330 0 0 1 429 31.3" fill="none" stroke="#2f62dc" stroke-width="42"/>
<text x="50" y="405" font-size="26" fill="#f8eccb" text-anchor="middle" font-family="Andika,Trebuchet MS">floja</text><text x="750" y="405" font-size="26" fill="#f8eccb" text-anchor="middle" font-family="Andika,Trebuchet MS">tensa</text>
<text id="af-n" x="400" y="270" text-anchor="middle" font-size="150" font-weight="700" font-style="italic" fill="#fff7dc" font-family="Georgia,serif">MI</text><text id="af-s" x="400" y="326" text-anchor="middle" font-size="32" fill="#f3d9a0" font-family="Andika,Trebuchet MS"></text>
<g id="af-l" style="transition:transform .16s linear,opacity .3s;transform-origin:400px 360px;opacity:0"><circle cx="400" cy="30" r="52" fill="url(#lu)"/><circle cx="400" cy="30" r="13" fill="#fff"/></g></svg>
<div class="que"></div><svg class="cuer" viewBox="0 0 1600 90"><path id="af-h" d="M0 45H1600" stroke="#2f62dc" stroke-width="30" opacity=".7"/><path id="af-q" d="M0 45H1600" stroke="#d9b778" stroke-width="10" fill="none"/></svg>
<div class="pie"><button class="bt" data-a="oir">Oír cómo suena</button><button class="bt" data-a="sig">Otra cuerda</button><button class="bt az" data-a="fin">Terminar</button></div>`;
todo.appendChild(p);
let viejo=0,n=6,lista={},bucle=null,ult=[],bien=0,mudo=0,alFin=null,vistas=0,pasa=null;
const que=t=>{const q=p.querySelector('.que');if(q.textContent!==t)q.textContent=t};
const luz=(c,v=1)=>{const l=p.querySelector('#af-l');l.style.opacity=v;l.style.transform=`rotate(${Math.max(-88,Math.min(88,c*.88))}deg)`};
function elige(k){n=k;viejo=Oreja.E.nivel||0;ult=[];bien=0;clearTimeout(pasa);pasa=null;p.querySelector('#af-n').textContent=NOM[n][0];p.querySelector('#af-s').textContent=NOM[n][1];p.querySelector('#af-c').setAttribute('stroke','#2f62dc');p.querySelector('#af-q').setAttribute('stroke-width',4+n*1.4);p.querySelectorAll('.cl').forEach(b=>{b.classList.toggle('on',+b.dataset.n===n);b.classList.toggle('ya',!!lista[b.dataset.n]&&+b.dataset.n!==n)});luz(0,0);que(Oreja.mic?`Toca la cuerda ${n}, sola, y déjala sonar.`:'Sin micrófono: compara de oído. Oye cómo suena y busca que suenen igual.')}
/* qué decir según lo que se oyó. Separado del dibujo para poder probarlo */
function juicio(c){if(Math.abs(c)<=8)return['lista','¡Así! Esa cuerda está lista.'];if(c>900||c<-400)return['otra','Eso suena muy lejos. Revisa que sea la cuerda que está en azul.'];if(c>350)return['alto','¡Alto! ¿Es la cuerda azul? Si lo es, está demasiado tensa: afloja la clavija.'];if(c>200)return['alto','¡Alto! Está demasiado tensa. Afloja la clavija antes de seguir.'];if(c>0)return['tensa',c>50?'Está tensa. Afloja la clavija, poquito a poco.':'Casi. Afloja una pizca.'];return['floja',c<-50?'Está floja. Tensa la clavija, poquito a poco.':'Casi. Tensa una pizca.']}
function mira(){if(!Oreja.mic||!Oreja.cal||now()<mudo||pasa)return;const sr=Oreja.mic.sampleRate,b=Oreja.mic.ultimo(Math.round(sr*.32));let s=0;for(const x of b)s+=x*x;const r=Math.sqrt(s/b.length);if(r<Math.max(.0025,Oreja.cal.ruidoRms*2.5)){ult=[];bien=0;viejo=0;return}
  /* lo que todavía suena de la cuerda anterior no cuenta para esta */if(viejo){if(r>viejo*1.5||r<viejo*.25)viejo=0;else return}
  const q=Oido.f0(b,sr,{fmin:55,fmax:700});if(!q.hz||q.claridad<.82)return;let c=1200*Math.log2(q.hz/HZ[n]);if(Math.abs(c)<300){const a=Oido.afinar(b,sr,G.ID[n],{calibracion:Oreja.cal});if(a.cents!==null)c=a.cents}
  ult.push(c);ult=ult.slice(-5);if(ult.length<3)return;const m=[...ult].sort((a,b)=>a-b)[ult.length>>1];if(Math.max(...ult)-Math.min(...ult)>90)return;const [e,t]=juicio(m);luz(m);que(t);p.querySelector('#af-q').animate([{transform:'translateY(-5px)'},{transform:'translateY(5px)'},{transform:'none'}],{duration:130});
  if(e==='lista'){if(++bien>=5)suelta()}else bien=0}
function suelta(){lista[n]=Date.now();p.querySelector('#af-c').setAttribute('stroke','#ffc02e');mudo=now()+1.4;M.campanitas(now()+.05);const sig=[6,5,4,3,2,1].find(k=>!lista[k]);pasa=setTimeout(()=>{pasa=null;if(sig)elige(sig);else{luz(0,1);que('¡Tu guitarra está afinada! Toca las seis, despacio, y escucha.');p.querySelectorAll('.cl').forEach(b=>b.classList.add('ya'))}},1500)}
p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.n)return elige(+b.dataset.n);const a=b.dataset.a;if(a==='oir'){mudo=now()+2.6;ult=[];G.calla();G.toca(n,now(),.95,{ver:false})}else if(a==='sig')elige(n>1?n-1:6);else if(a==='fin')cierra()});
function abre(fin){alFin=fin;lista={};p.classList.add('ve');escala();elige(6);clearInterval(bucle);bucle=setInterval(mira,110)}
function cierra(){clearInterval(bucle);clearTimeout(pasa);pasa=null;G.calla();p.classList.remove('ve');alFin&&alFin(Object.keys(lista).length)}
return{abre,cierra,juicio,get lista(){return lista},get cuerda(){return n},get dice(){return p.querySelector('.que').textContent}}})();
