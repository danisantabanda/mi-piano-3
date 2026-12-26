'use strict';
/* Arranque: portada, quién toca, micrófono, afinador y clase. */
const {$:$q}=M,todoEl=$q('#todo');
/* las pantallas de la app usan el mismo lienzo de 1600×900 que la clase */
function escala(){const W=todoEl.clientWidth,H=todoEl.clientHeight,k=Math.min(W/1600,H/900);document.querySelectorAll('.pan').forEach(p=>{p.style.left=(W-1600*k)/2+'px';p.style.top=(H-900*k)/2+'px';p.style.transform=`scale(${k})`})}
addEventListener('resize',escala);
const App=(()=>{const {S}=M,p=document.createElement('div');p.className='pan';p.id='menu';todoEl.appendChild(p);
let listo=false,estado='';
const fo=(b='casita-tarde')=>`<img class="fo" src="${ruta('a/'+b+'.webp')}" alt="">`;
const ninos=`<img src="${ruta('a/sarah-piano-7.webp')}" alt="" style="position:absolute;left:-60px;bottom:-20px;height:640px"><img src="${ruta('a/david-piano-7.webp')}" alt="" style="position:absolute;right:-60px;bottom:-20px;height:640px">`;
const ve=h=>{M.para();GUI.limpia();M.host.classList.remove('ve');p.innerHTML=h;p.classList.add('ve');barra(false);escala()};
async function arranca(){if(!listo){const ctx=new(window.AudioContext||window.webkitAudioContext);await ctx.resume();M.abre(ctx);await M.carga(['g1']);listo=true}Casa.completa()}
function portada(){ve(`${fo()}${ninos}<h1>Mi Guitarra</h1><div class="sub">Clase 1 · El oso y el grillo</div>
<div style="position:absolute;left:480px;width:640px;top:380px;display:flex;flex-direction:column;gap:26px"><button class="bt az" data-a="quien">Empezar la clase<small>unos 15 minutos</small></button></div><button class="bt" data-a="adulto" style="position:absolute;left:660px;width:280px;bottom:34px;min-height:0;padding:12px 20px;font-size:25px;border-width:3px">Para un adulto</button>`)}
function adulto(){ve(`${fo('salita-blur')}<div class="hoja" style="left:330px;top:170px;width:940px"><h2>Para un adulto</h2><div class="fila" style="flex-direction:column"><button class="bt" data-a="afinar">Afinar la guitarra<small>una cuerda a la vez</small></button><button class="bt" data-a="prueba">Medir mi guitarra<small>cuánto entiende la app de esta guitarra, dos minutos</small></button><button class="bt" data-a="inicio">Volver</button></div></div>`)}
function quien(){ve(`${fo('casita-tarde-blur')}<h1 style="font-size:84px">¿Quién toca hoy?</h1><div style="position:absolute;left:0;right:0;top:230px;display:flex;justify-content:center;gap:40px">
${[['sarah','Sarah'],['david','David']].map(([k,n])=>`<button class="bt" data-q="${k}" style="width:380px;height:470px;padding:0 0 18px;overflow:hidden"><img src="${ruta(`a/${k}-piano-1.webp`)}" alt="" style="height:370px;display:block;margin:4px auto 6px;pointer-events:none">${n}</button>`).join('')}
<button class="bt" data-q="prueba" style="width:300px;height:470px">Solo estoy probando<small>no guarda nada</small></button></div>`)}
const op=(a,v,t,s)=>`<button class="bt ${v?'sel':''}" data-a="${a}">${t}<small>${s}</small></button>`;
function oreja(sig,error=''){const f=()=>{ve(`${fo('salita-blur')}<div class="hoja" style="left:230px;top:110px;width:1140px"><h2>¿Puedo escuchar tu guitarra?</h2><p>Para un adulto. Si dices que sí, la app oye la guitarra con el micrófono de este aparato. El sonido se analiza aquí: no se guarda ni se envía.</p>
<div class="fila" style="margin:18px 0">${op('sin-aud',!Oreja.E.audifonos,'Con parlante','oigo solo cuando la banda calla')}${op('con-aud',Oreja.E.audifonos,'Con audífonos de cable','también oigo durante la canción')}</div>
<p>Sin micrófono también funciona: se toca igual, y un adulto confirma con un botón.</p><p style="color:#a3283c;min-height:38px">${error}</p>
<div class="fila"><button class="bt az" data-a="mic-si">Sí, escúchala</button><button class="bt" data-a="mic-no">Sin micrófono</button><button class="bt" data-a="inicio">Volver</button></div></div>`)};App.sig=sig;f()}
async function mic(){try{ve(`${fo('salita-blur')}<div class="hoja" style="left:330px;top:250px;width:940px"><h2>Un momento de silencio…</h2><p>Estoy oyendo cómo suena el cuarto. No toques todavía.</p></div>`);await Oreja.conecta();await Oreja.calibra();if(Oreja.cal.ruidoRms>.02)return ve(`${fo('salita-blur')}<div class="hoja" style="left:330px;top:200px;width:940px"><h2>Hay mucho ruido</h2><p>Puede que no oiga bien la guitarra. Si se puede, apaguen el televisor o el ventilador.</p><div class="fila"><button class="bt az" data-a="mic-si">Medir otra vez</button><button class="bt" data-a="igual">Seguir así</button></div></div>`);App.sig()}
  catch(e){console.warn(e);await Oreja.suelta();oreja(App.sig,/NotAllowed|Permission|denied/i.test(e.name+e.message)?'El navegador no dio permiso. Puedes darlo en el candado de la dirección, o seguir sin micrófono.':'No encontré un micrófono. Puedes seguir sin él.')}}
const ofrece=()=>ve(`${fo('salita-blur')}<div class="hoja" style="left:330px;top:210px;width:940px"><h2>¿La guitarra está afinada?</h2><p>Si suena desafinada, no voy a reconocer las cuerdas.</p><div class="fila"><button class="bt az" data-a="afina-ya">Afinarla ahora</button><button class="bt" data-a="clase">Ya está afinada</button></div></div>`);
async function clase(i=0){p.classList.remove('ve');barra(true);S.prueba=S.quien==='prueba';S.lento=S.quien==='david';S.callado=false;if(!i)GUI.nueva();await M.corre(CLASES.g1,i,{alMomento:k=>document.querySelectorAll('#moms button').forEach((b,j)=>b.classList.toggle('on',j===k)),fin:final,corta:amable})}
async function amable(){try{Banda.quita();if(M.buf['F-amable'])await M.dice('F-amable',.2,'t')}catch(e){}final()}
/* el cierre dice la verdad: qué se oyó, qué vio un adulto y qué no se pudo comprobar */
function cuentas(){const t={mic:0,ataque:0,adulto:0,pantalla:0,sin_comprobar:0};for(const k in GUI.hechos)for(const s of GUI.hechos[k])t[s]=(t[s]||0)+1;return t}
function final(){const t=cuentas(),f=(n,c,i,x)=>n?`<div class="sello"><i class="${c}">${i}</i><span><b>${n}</b> ${x}</span></div>`:'';
  ve(`${fo()}<img src="${ruta(`a/${S.quien==='david'?'david':'sarah'}-celebra.webp`)}" alt="" style="position:absolute;left:-40px;bottom:-20px;height:720px"><div class="hoja" style="left:600px;top:80px;width:900px"><h2>Lo que hicimos hoy</h2>${f(t.mic,'','♪','veces oí la cuerda correcta')}${f(t.ataque,'','♫','veces oí que tocaste')}${f(t.adulto,'ad','✓','cosas las vio un adulto')}${f(t.pantalla,'pl','☝','toques fueron en la pantalla')}${f(t.sin_comprobar,'pl','~','no los pude comprobar: los hicimos juntos')}${Object.values(t).some(Boolean)?'':'<p>Hoy escuchamos. La guitarra espera.</p>'}<div class="fila" style="margin-top:24px"><button class="bt az" data-a="inicio">Terminar</button><button class="bt" data-a="quien">Otra vez</button></div></div>`)}
function barra(v){document.body.classList.toggle('conmom',v);const m=$q('#moms');if(v&&!m.children.length)m.innerHTML=CLASES.g1.moms.map(([n],i)=>`<button data-m="${i}">${i+1}. ${n}</button>`).join('');dispatchEvent(new Event('resize'))}
document.addEventListener('click',async e=>{const b=e.target.closest('#menu button,#barra button');if(!b||b.dataset.cor)return;const a=b.dataset.a;
  if(b.dataset.m)return clase(+b.dataset.m);if(a==='pausa'){await M.pausar();b.textContent=S.pausa?'Seguir':'Pausa';return}
  if(a==='salir'){if(S.pausa)await M.pausar(false);$q('#barra [data-a=pausa]').textContent='Pausa';return portada()}
  if(a==='mic-si'){await arranca();return mic()}
  await arranca();
  if(b.dataset.q){S.quien=b.dataset.q;return Oreja.hay&&Oreja.cal?ofrece():oreja(ofrece)}
  const A={quien,adulto,inicio:portada,clase:()=>clase(0),'afina-ya':()=>{p.classList.remove('ve');Afinador.abre(()=>clase(0))},
    afinar:()=>{const f=()=>{p.classList.remove('ve');Afinador.abre(portada)};Oreja.hay&&Oreja.cal?f():oreja(f)},prueba:()=>{const f=()=>{p.classList.remove('ve');Prueba.abre(portada)};Oreja.hay&&Oreja.cal?f():oreja(f)},
    'con-aud':()=>{Oreja.audifonos(true);oreja(App.sig)},'sin-aud':()=>{Oreja.audifonos(false);oreja(App.sig)},'mic-no':async()=>{await Oreja.suelta();App.sig()},igual:()=>App.sig()};if(A[a])A[a]()});
return{portada,clase,final,cuentas,arranca,sig:null}})();
App.portada();
