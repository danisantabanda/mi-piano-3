'use strict';
/* La ventana de papá: dos pestañas, «Lo que han tocado» y «Lecciones». Todo cabe sin deslizar.
   App le da lo que necesita: Panel.crea({P, PIDE, momentos, entrar, cerrar}) devuelve la función que la abre. */
const Panel={crea({P,PIDE,momentos,entrar,cerrar}){
const E_=E,I=Inicio,NOMBRE={sarah:'Sarah',david:'David'};
/* el camino completo (equipo: numeracion-de-clases.md). Los nombres que ya usa la app mandan */
const UNIDADES=[['Preludio','Las hojas sueltas',['0.1','0.2','0.3','0.4','0.5']],
 ['Unidad 1','El pulso',['1.1','1.2','1.3','1.4','1.5','1.6','1.7','1.8','1.9','1.10','1.11','1.12']],
 ['Unidad 2','Las líneas',['2.1','2.2','2.3','2.4','2.5','2.6','2.7','2.8','2.9','2.10','2.11','2.12']],
 ['Unidad 3','El coral',['3.1','3.2','3.3','3.4','3.5','3.6']]];
const TIT={'1.4':'Cinco dedos, cinco notas','1.5':'DO en el medio','1.6':'Paso o salto','1.7':'La mano se estira','1.8':'Una canción de casa','1.9':'La segunda frase','1.10':'A-B-A','1.11':'Sin ayudas','1.12':'El pequeño concierto','2.1':'Dos corcheas en un tic','2.2':'Martinillo, frase 1','2.3':'Martinillo, frase 2','2.4':'Las líneas','2.5':'Las notas faro','2.6':'La sorpresa de Haydn','2.7':'La mano que acompaña','2.8':'Las dos manos por turno','2.9':'La mano cambia de lugar','2.10':'Kyrie','2.11':'Todo junto, sin ayudas','2.12':'El segundo concierto','3.1':'El coral','3.2':'El acorde de SOL','3.3':'El acorde de FA','3.4':'La cadencia','3.5':'Cristo me ama','3.6':'Mitad del coral',...I.TIT};
const lista=c=>I.LISTAS.includes(c),nota=n=>`${E_.nom(n)}${n>=72?' agudo':n<60?' grave':''}`,color=n=>E_.COL[E_.nom(n)]||'#999';
const st={tab:'tocado',ve:{sarah:null,david:null},quien:'sarah',uni:1,lec:'1.1',guarda:false,aviso:''};
/* ---------- lo que han tocado ---------- */
const reg=(q,c)=>I.REG[c]?Registro.clase(q,I.REG[c]):null;
function nino(q){const L=I.RUTA[q].filter(c=>PIDE[c]).slice(-12),con=L.filter(c=>{const r=reg(q,c);return r&&r.filas.length}),mx=Math.max(...L.map(c=>PIDE[c])),p=Registro.perfil(q);
  const v=con.includes(st.ve[q])?st.ve[q]:con[con.length-1],r=v&&reg(q,v);let ac=0;if(v)for(const c of L){const x=reg(q,c);if(x)ac+=x.tocadas;if(c===v)break}
  const dato=(n,t)=>`<div><b>${n}</b><span>${t}</span></div>`,N=Object.keys(p.porNota).map(Number).filter(n=>p.porNota[n].solas).sort((a,b)=>a-b);
  return`<section><header><img src="a/cara-${q}.webp" alt=""><h3>${NOMBRE[q]}</h3></header>
  <div class="cam">${L.map(c=>{const x=reg(q,c),t=x?x.tocadas:0;return`<button data-ve="${q}:${c}" ${con.includes(c)?'':'disabled'} class="${c===v?'on':''}" aria-label="Clase ${c}: ${t} de ${PIDE[c]} notas"><b>${t||''}</b><i style="height:${Math.round(PIDE[c]/mx*100)}%"><u style="height:${Math.min(100,t/PIDE[c]*100)}%"></u></i><span>${c}</span><small>${PIDE[c]}</small></button>`}).join('')}</div>
  ${r?`<h4>${v} · ${TIT[v]}</h4><div class="datos">${dato(r.tocadas,'notas tocadas')}${dato(ac,'acumuladas')}${dato(r.primerIntento,'a la primera, sin luz')}${dato(r.solas?`${r.solasOk} de ${r.solas}`:'0','solas, sin ayuda')}${dato(r.eco,'repitiendo')}${r.oido?dato(r.oido,'de oído'):''}${dato(r.conLuz,'con luz')}${dato(r.cadena,'seguidas sin parar')}${dato(r.nuevas.length,'notas nuevas')}</div>
  <div class="pts">${N.map(n=>{const x=p.porNota[n];return`<span><i style="background:${color(n)}"></i>${nota(n)} <em>${x.dominada?'dominada':x.diasLograda?'lograda un día':`${x.solasOk} de ${x.solas} sola`}</em></span>`}).join('')||'<span>Todavía no se le ha pedido ninguna nota sin ayuda.</span>'}</div>${p.aReforzar.length?`<p>Para repasar: ${p.aReforzar.map(nota).join(' y ')}.</p>`:''}`:`<p class="vacio">${NOMBRE[q]} aún no ha tocado una clase desde el Inicio.</p>`}</section>`}
const tocado=()=>`<div class="dos">${nino('sarah')}${nino('david')}</div><p class="ley">Cada barra es una clase: abajo, las notas que pide; en dorado, las que ya tocó. Toca una barra para ver sus datos. «Sola» es sin tecla azul y sin muestra. Lograda: 8 de cada 10. Dominada: lo repite otro día.</p>
<footer><button data-a="copia">Guardar copia</button><label tabindex="0">Unir copia<input type="file" accept=".json,application/json" hidden></label><button data-a="hojas">Hojas para imprimir</button><button data-a="borra">Empezar de cero</button><span role="status">${st.aviso}</span></footer>`;
/* ---------- lecciones ---------- */
const estado=(q,c)=>!lista(c)?'En preparación':I.lee().ninos[q].hechas[c]?'Hecha':(I.lee().ninos[q].cortes||{})[c]?'Por repetir':'Lista';
function lecciones(){const U=UNIDADES[st.uni],c=st.lec,q=st.quien;
  return`<div class="lec"><nav aria-label="Unidades">${UNIDADES.map((u,i)=>`<button data-uni="${i}" class="${i===st.uni?'on':''}"><b>${u[0]}</b><span>${u[1]}</span></button>`).join('')}</nav>
  <div class="rej">${U[2].map(k=>{const e=estado(q,k);return`<button data-lec="${k}" ${lista(k)?'':'disabled'} class="${k===c?'on':''}">${I.FOTO[k]?`<img src="${ruta(`a/${I.FOTO[k]}.webp`)}" alt="">`:'<i>♪</i>'}<b>${k}</b><span>${TIT[k]}</span><small>${e}</small></button>`}).join('')}</div>
  <aside>${lista(c)?`<h3>${c} · ${TIT[c]}</h3><div class="q" role="group" aria-label="Quién toca">${['sarah','david'].map(x=>`<button data-q="${x}" class="${x===q?'on':''}"><img src="a/cara-${x}.webp" alt="">${NOMBRE[x]}</button>`).join('')}</div><button class="pri" data-mom="0">Empezar la lección</button>
  <h4>O empieza en un momento</h4><ol>${momentos(c).map((t,i)=>`<li><button data-mom="${i}"><b>${i+1}</b>${t}</button></li>`).join('')}</ol>
  <label class="g"><input type="checkbox" ${st.guarda?'checked':''}>Guardar lo que toque como clase de ${NOMBRE[q]}</label>${I.RUTA[q].includes(c)?`<button data-a="deja">Dejar el cuaderno de ${NOMBRE[q]} aquí</button><p role="status">${st.dejo===q+c?`Listo: la próxima de ${NOMBRE[q]} es la ${c}.`:''}</p>`:''}`:''}</aside></div>`}
/* ---------- la tableta: instalar, pantalla completa, y cómo cerrarla para los niños ---------- */
const tableta=()=>`<div class="tab"><section><h3>En esta tableta</h3>
  <p>${Casa.instalada?'Mi Piano ya está instalada y abierta como app.':Casa.puedeInstalar?'Instálala: queda con su ícono y se abre a pantalla completa, sin la barra de Chrome.':'Para instalarla, ábrela en Chrome, toca los tres puntos y elige «Instalar app» o «Agregar a la pantalla principal».'}</p>
  ${!Casa.instalada&&Casa.puedeInstalar?'<button class="pri" data-a="instala">Instalar Mi Piano</button>':''}${Casa.instalada?'':'<button data-a="completa">Pantalla completa</button>'}
  <label class="g"><input type="checkbox" data-b ${Casa.barra?'checked':''}>Mostrar la barra de revisión de abajo</label></section>
  <section><h3>Para que no salgan de aquí</h3><p>Ninguna página puede impedir del todo que un niño vuelva al inicio de la tableta. Android sí, con «Fijar app»:</p>
  <ol><li>En Ajustes, busca «fijar» y activa «Fijar app» (o «Fijar pantalla»).</li><li>Activa también «Pedir PIN antes de dejar de fijar».</li><li>Abre Mi Piano, entra a las apps recientes, toca su ícono y elige «Fijar».</li></ol><p>Para salir se hace el gesto que muestra Android y se pone el PIN.</p></section>
  <section class="cred"><h3>Créditos</h3>
  <p>Invención n.º 1 en Do, BWV 772, de Johann Sebastian Bach. Transcripción de Jeff Covey para <a href="https://www.mutopiaproject.org/" target="_blank" rel="noopener">Mutopia Project</a>, adaptada para la app. Licencia <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.es" target="_blank" rel="noopener">CC BY-SA 3.0</a>.</p>
  <p>Sonido del piano: Salamander Grand Piano, de Alexander Holm, con las muestras recortadas y comprimidas. Licencia <a href="https://creativecommons.org/licenses/by/3.0/deed.es" target="_blank" rel="noopener">CC BY 3.0</a>.</p></section></div>`;
/* ---------- pintar y escuchar ---------- */
function pinta(){P.innerHTML=`<div class="papa"><div class="cab"><div role="tablist">${[['tocado','Lo que han tocado'],['lecciones','Lecciones'],['tableta','Tableta']].map(([k,t])=>`<button role="tab" aria-selected="${st.tab===k}" data-tab="${k}">${t}</button>`).join('')}</div><button class="pri" data-a="cierra">Volver</button></div>${st.tab==='tocado'?tocado():st.tab==='lecciones'?lecciones():tableta()}</div>`;P.classList.add('ve');
  const f=P.querySelector('input[type=file]');if(f)f.onchange=async e=>{try{const n=Registro.unir(await e.target.files[0].text());st.aviso=`Se unieron ${n} ejercicios.`}catch(x){st.aviso=x.message}pinta()};
  const g=P.querySelector('input[type=checkbox]');if(g)g.onchange=()=>{if('b'in g.dataset)Casa.barra=g.checked;else st.guarda=g.checked}}
const cierra=()=>{P.classList.remove('ve');P.innerHTML=''};
P.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.tab){st.tab=d.tab;st.aviso='';return pinta()}
  if(d.ve){const [q,c]=d.ve.split(':');st.ve[q]=c;return pinta()}
  if(d.uni){st.uni=+d.uni;st.lec=UNIDADES[st.uni][2].find(lista)||'';if(st.uni===0)st.quien='david';return pinta()}
  if(d.lec){st.lec=d.lec;return pinta()}
  if(d.q){st.quien=d.q;return pinta()}
  if(d.mom){cierra();return entrar(st.lec,+d.mom,st.quien,st.guarda)}
  if(d.a==='deja'){if(I.deja(st.quien,st.lec))st.dejo=st.quien+st.lec;return pinta()}
  if(d.a==='cierra'){cierra();return cerrar()}
  if(d.a==='instala')return void Casa.instala().then(()=>pinta());
  if(d.a==='completa')return Casa.completa();
  if(d.a==='hojas')return void open('imprimir.html','_blank');
  if(d.a==='copia'){const u=URL.createObjectURL(new Blob([Registro.copia()],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=`mi-piano-${I.hoy()}.json`;l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
  if(d.a==='borra'){if(d.si){Registro.borrar();I.borrar();st.aviso='Listo. Todo quedó como el primer día.';pinta()}else{d.si=1;b.textContent='Sí, borrar todo lo tocado'}}});
return(o={})=>{Object.assign(st,{aviso:'',dejo:''},o);pinta()}}};
