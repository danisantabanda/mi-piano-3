{
const $=s=>document.querySelector(s),crea=(t,p={},...h)=>{const e=document.createElement(t);for(const k in p)k in e?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...h);return e};
const C=DATOS.claves,P=DATOS.peldanos.map(([id,area,nombre,siembra,nombra,solo,req])=>({id,area,nombre,siembra,nombra,solo,req}));
const num=c=>{if(!c)return 1e9;const[n,k]=c.split('.').map(Number);return n?5+(n-1)*24+k:k},niv=c=>c?+c.split('.')[0]:99;
$('#cuantos').textContent=P.length;
/* el camino: catorce puntos, cada uno con su partitura y su sonido */
let suena=null,cual='7.1';const calla=()=>{if(suena){suena.a.pause();suena.b.textContent='Oír';suena=null}};
function pintaCamino(){$('#camino').replaceChildren(...C.map((c,i)=>{const b=crea('button',{type:'button',textContent:c.id==='0'?'0':c.id==='12.24'?'✦':c.n,style:`height:${34+i*12}px`});b.setAttribute('aria-pressed',c.id===cual);b.setAttribute('aria-label',(c.id==='0'?'Preludio':c.id)+', '+c.nombre);b.onclick=()=>{cual=c.id;calla();pintaCamino();pintaNivel();$('#camino').children[i].focus({preventScroll:true})};return b}))}
function pintaNivel(){const c=C.find(c=>c.id===cual),f=[['Toca',c.toca],['Lee',c.lee],['Las manos',c.manos],['Canta y acompaña',c.canta],['Calienta con',c.caliente],['Ya le sale solo',c.solo],['Cómo lo comprobamos',c.prueba],['Si tiene 4 o 5 años',c.cuatro]];
  const izq=crea('div',{},crea('h3',{textContent:`${c.id==='0'?'Preludio':c.id} · ${c.titulo}`}),crea('em',{textContent:c.corazon}),crea('dl',{},...f.slice(0,4).map(par)));
  const der=crea('dl',{},...f.slice(4).map(par));
  if(c.nuevas.length)der.append(crea('div',{},crea('dt',{textContent:`Música que entra en el nivel ${c.id==='0'?'del Preludio':c.n}`}),crea('dd',{},crea('ul',{className:'nue'},...c.nuevas.map(musica)))));
  if(c.img){const h=crea('div',{className:'hoja'},crea('img',{src:c.img==='mk2'?'mk2a.png':c.img+'.png',alt:'Partitura: '+c.pie}));if(c.img==='mk2'&&!c.corta)h.append(crea('img',{src:'mk2b.png',alt:''}));h.append(crea('p',{textContent:c.pie}));
    const b=crea('button',{type:'button',textContent:'Oír'});b.onclick=()=>{if(suena?.b===b)return calla();calla();const a=new Audio(c.img+(c.corta?'-8':'')+'.mp3');suena={a,b};b.textContent='Parar';a.onended=calla;a.play().catch(()=>{calla();b.textContent='No sonó. Toca otra vez'})};h.append(b);izq.append(h)}
  $('#nivel').replaceChildren(izq,der)}
const par=([a,b])=>crea('div',{},crea('dt',{textContent:a}),crea('dd',{textContent:b}));
const musica=([t,v])=>crea('li',{},t+' ',...(v==='PV'?[crea('small',{textContent:'por verificar'})]:[]));
pintaCamino();pintaNivel();
/* curvas, dibujadas desde el mapa */
const A=Object.entries(DATOS.areas),W=240,H=92,camino=(l,k)=>{const pts=[...Array(13)].map((_,n)=>[n/12*W,H-l.filter(p=>niv(p[k])<=n).length/l.length*(H-6)]);return`M0 ${H}`+pts.map(p=>`L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('')+`L${W} ${H}Z`};
const nota={lectura:'De DO RE MI a cuatro compases nuevos',ritmo:'De la negra a la corchea',imita:'De un eco de tres notas a sacar una canción',manos:'Turnos, juntas, distintas',acordes:'De un acorde de DO a su propio cancionero',tecnica:'Dos escalas y una mano suelta',escucha:'De arriba y abajo a mayor y menor',expresion:'El brazo primero; el papel, en el nivel 3',repertorio:'De tres piezas vivas a siete',crea:'De una respuesta a su propia pieza',autonomia:'La que más tarda, y la que más importa',habito:'De la mano de Tic a su propia rutina'};
$('#cur').innerHTML=A.map(([k,t])=>{const l=P.filter(p=>p.area===k);return`<div><h3>${t}</h3><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${t}: avance del Preludio al nivel 12"><path d="${camino(l,'siembra')}" fill="#3b539e"/><path d="${camino(l,'nombra')}" fill="#8ea2d8"/><path d="${camino(l,'solo')}" fill="#f5cf74"/></svg><p>${nota[k]}</p></div>`}).join('')+'<p style="align-self:center;font-size:15px">Cada dibujo va del Preludio, a la izquierda, al nivel 12.</p>';
const N=[['1.1',298,null],['1.6',384,101],['1.10',392,194],...C.filter(c=>c.n>1&&c.solas).map(c=>[c.id,c.total,c.solas])];
$('#notas').innerHTML=N.map(([a,t,s])=>`<div><b>${a}</b><span><i style="width:${t/450*100}%;background:#3b539e"></i>${s?`<i style="width:${s/450*100}%;background:#f5cf74"></i>`:''}</span><small>${s?`${s} de ${t}`:t}</small></div>`).join('');
/* hacia atrás */
const METAS=['ac-cancion','c-acompana','m-bajo','c-ocho','m-canon','t-escsol','l-vista8','i-cancion','x-balance','l-juntas','a-programa'],DI={'ac-cancion':'Cantar una canción acompañándose con tres acordes','m-bajo':'Tocar el Minueto K. 2 con las dos manos','c-ocho':'Escribir su propia pieza','m-canon':'Tocar un canon consigo mismo','t-escsol':'Tocar la escala de SOL','l-vista8':'Estudiar ocho compases que nunca oyó','i-cancion':'Sacar una canción de oído','c-acompana':'Escoger los acordes de una canción','x-balance':'Hacer que cante la melodía','l-juntas':'Leer con las dos manos juntas','a-programa':'Preparar su propio concierto'};
const EXTRA={'m-bajo':['l-bemol','l-facasa','l-bajo','l-agudo','m-salto','t-dos','r-corchea']},ID=new Map(P.map(p=>[p.id,p]));
$('#meta').replaceChildren(...METAS.map(m=>crea('option',{value:m,textContent:DI[m]})));
function pintaRuta(){const v=new Set,va=i=>{if(v.has(i))return;v.add(i);ID.get(i).req.forEach(va)};const m=$('#meta').value;va(m);(EXTRA[m]||[]).forEach(va);
  $('#ruta').replaceChildren(...[...v].map(i=>ID.get(i)).sort((a,b)=>num(a.nombra)-num(b.nombra)||num(a.siembra)-num(b.siembra)).map(p=>crea('li',{},crea('b',{textContent:p.nombra}),crea('span',{},p.nombre,crea('small',{textContent:`se siembra en la ${p.siembra}`+(p.solo?` y sale solo hacia la ${p.solo}`:', y este año se hace con ayuda')})))))}
$('#meta').onchange=pintaRuta;pintaRuta();
/* canciones que vuelven */
$('#vuel').replaceChildren(...DATOS.vuelven.map(([t,l])=>crea('div',{},crea('h3',{textContent:t}),crea('ol',{},...l.map(([a,b])=>crea('li',{},crea('b',{textContent:a+' '}),b))))));
$('#rep').replaceChildren(...C.filter(c=>c.nuevas.length).map(c=>crea('tr',{},crea('td',{textContent:`${c.n?c.n+' · ':''}${c.nombre}`}),crea('td',{},crea('ul',{className:'nue'},...c.nuevas.map(musica))))));
$('#met').replaceChildren(...DATOS.metodos.map(([a,b,c])=>crea('div',{},crea('h3',{textContent:a}),crea('p',{textContent:b,style:'margin-top:6px'}),crea('p',{style:'margin-top:8px'},crea('b',{textContent:'Nosotros: '}),c))));
const U=DATOS.universo;if(!U.niveles.length){$('#universo').hidden=true;$('.va a[href="#universo"]').hidden=true}$('#uT').textContent=U.titulo;$('#uE').textContent=U.entra;$('#uni').replaceChildren(...U.niveles.map(([n,t,p])=>crea('div',{},crea('small',{textContent:'Nivel '+n}),crea('h3',{textContent:t}),crea('p',{textContent:p}))));$('#uC').replaceChildren(...(U.cambia||[]).map(([t,p])=>crea('div',{},crea('h3',{textContent:t}),crea('p',{textContent:p,style:'margin-top:6px'}))));$('#uM').replaceChildren(...U.momentos.map(([t,p])=>crea('div',{},crea('h3',{textContent:t}),crea('p',{textContent:p,style:'margin-top:6px'}))));
/* decisiones: marcas/<id>={valor}, notas/<id>={texto}. Lo escrito espera en este equipo hasta que se guarda */
let db=null,listo=false,marcas=new Map,notas=new Map;const avisa=t=>{$('#aviso').hidden=!t;$('#aviso').textContent=t||''},pintar=[],leeL=k=>{try{return localStorage.getItem('brujula-'+k)}catch(e){return null}},ponL=(k,v)=>{try{v===null?localStorage.removeItem('brujula-'+k):localStorage.setItem('brujula-'+k,v)}catch(e){}};
$('#dec').replaceChildren(...DATOS.decisiones.map((d,i)=>{const g=crea('div',{className:'ops',role:'group'});g.setAttribute('aria-label',d.t);
  const bs=d.o.map(([v,t])=>{const b=crea('button',{type:'button',textContent:t});b.onclick=async()=>{if(!listo)return avisa('Todavía me estoy conectando para guardar. Inténtalo en unos segundos.');try{await db.doc('marcas/'+d.id).set({valor:marcas.get(d.id)?.valor===v?null:v,cambiado:new Date().toISOString()});avisa('')}catch(e){avisa('Eso no se pudo guardar. Inténtalo otra vez.')}};g.append(b);return[b,v]});
  const ta=crea('textarea',{id:'n-'+d.id,rows:2}),est=crea('p',{className:'est'});let t=0,manda=false,sucio=false;est.setAttribute('role','status');
  const guarda=async()=>{if(!sucio||manda||!listo)return;manda=true;sucio=false;const texto=ta.value;est.textContent='Guardando…';try{await db.doc('notas/'+d.id).set({texto,cambiado:new Date().toISOString()});if(!sucio){ponL(d.id,null);est.textContent='Guardado'}}catch(e){sucio=true;est.textContent='No se pudo guardar. Lo intento otra vez; tu texto sigue aquí.';t=setTimeout(guarda,6000)}manda=false;if(sucio&&!t)guarda()};
  const pend=leeL(d.id);if(pend!==null){ta.value=pend;sucio=true}
  ta.oninput=()=>{sucio=true;ponL(d.id,ta.value);clearTimeout(t);est.textContent=listo?'Escribiendo…':'Se guardará al conectar';t=setTimeout(()=>{t=0;guarda()},700)};ta.onblur=()=>{clearTimeout(t);t=0;guarda()};
  pintar.push(()=>{for(const[b,v]of bs)b.setAttribute('aria-pressed',marcas.get(d.id)?.valor===v);if(sucio)guarda();else if(!manda&&document.activeElement!==ta)ta.value=notas.get(d.id)?.texto??''});for(const[b]of bs)b.setAttribute('aria-pressed',false);
  return crea('article',{},crea('h3',{textContent:d.t}),...(d.p?[crea('p',{textContent:d.p})]:[]),...(d.o.length?[g]:[]),crea('label',{htmlFor:ta.id,textContent:'Tu comentario'}),ta,est)}));
(async()=>{const lento=setTimeout(()=>{if(!listo)avisa('Todavía no me conecto para guardar. Puedes escribir: tu texto queda en este equipo y se envía al conectar.')},12000);
  db=await window.claude?.use?.('db');if(!db){clearTimeout(lento);return avisa('Aquí no se puede guardar. Abre esta página desde claude.ai con tu cuenta.')}
  let a=false,b=false;const falla=()=>avisa('Se perdió la conexión. Recarga la página; tu texto queda en este equipo.'),sigue=()=>{if(a&&b&&!listo){listo=true;clearTimeout(lento);avisa('')}if(listo)pintar.forEach(f=>f())};
  db.collection('marcas').onSnapshot(s=>{marcas=new Map(s.docs.map(d=>[d.id,d.data()]));if(!s.metadata?.fromCache)a=true;sigue()},falla);db.collection('notas').onSnapshot(s=>{notas=new Map(s.docs.map(d=>[d.id,d.data()]));if(!s.metadata?.fromCache)b=true;sigue()},falla)})();
}
