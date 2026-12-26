'use strict';
/* Registro de notas, formato único v1 (equipo/estudios/registro-de-notas.md, criterio prog-1).
   Una fila por intento de ejercicio. Vive en este aparato. «Tocada» no es «lograda»: van en columnas separadas. */
const Registro=(()=>{
  const LL='mi-piano-registro-v1',CR='prog-1',SOLA=['voz','casita','partitura'],NOTA={DO:60,RE:62,MI:64,FA:65,SOL:67,LA:69,SI:71};
  const dia=(t=Date.now())=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  let D=null,abiertas=new Set,cuenta=0;
  const lee=()=>{if(D)return D;try{D=JSON.parse(localStorage.getItem(LL))}catch(e){}
    if(!D||D.v!==1)D={v:1,disp:Math.random().toString(36).slice(2,8),filas:[],resumen:{}};compacta();return D};
  const guarda=()=>{try{localStorage.setItem(LL,JSON.stringify(D))}catch(e){console.warn('No se pudo guardar el registro',e)}};
  /* ---------- una fila ---------- */
  function abrir({nino,clase,escena,ej,tipo,hab=null,guia,intento=1,vista=0}){
    lee();const t=Date.now(),f={id:`${D.disp}-${t}-${++cuenta}`,nino,clase,escena,ej,tipo,hab,fecha:dia(t),t,intento,guia,ayuda:0,aporreos:0,fin:'cortado',notas:[],lograda:null,criterio:null};if(vista)f.vista=1;
    let p=0,hueco=-1,cerrada=false;const son={};
    const mete=(pedida,tocada,res,o={})=>{const n=[p,pedida,tocada,Date.now()-t,o.desfase??null,res,o.luz?1:0,null,o.fuerza??null];f.notas.push(n);if(tocada!==null)son[tocada]={n,t:Date.now()};return n};
    const vale=(ped,n)=>typeof ped==='number'?ped===n:/^cualquier:/.test(ped)?NOTA[ped.slice(10)]%12===n%12:true;
    const api={fila:f,
      /* pedida null = libre. La misma pedida sigue abierta hasta acertarla */
      nota(pedida,tocada,o={}){if(pedida===null||pedida===undefined){mete(null,tocada,'extra',o);p++;return}
        const ok=o.ok??vale(pedida,tocada);mete(pedida,tocada,ok?'ok':'mal',o);if(ok||o.avanza)p++},
      suelta(n){const s=son[n];if(s){s.n[7]=Date.now()-s.t;delete son[n]}},
      omitida(pedida){mete(pedida,null,'omitida');p++},
      /* si sonó algo mientras descansaba, el silencio no quedó hecho */silencio(){const u=f.notas[f.notas.length-1],roto=!!u&&u[1]===null&&u[5]==='extra';hueco=p++;mete('silencio',null,roto?'mal':'ok')},
      /* largas y cortas: true si las largas duraron más; solo se anota */ritmo(b){f.ritmo=b},
      ayuda(k){f.ayuda=Math.max(f.ayuda,k)},aporreo(){f.aporreos++},
      cerrar(fin='completo'){if(cerrada)return f;cerrada=true;abiertas.delete(api);f.fin=fin;if(f.notas.length||f.aporreos){D.filas.push(f);guarda()}return f}};
    abiertas.add(api);return api}
  /* si cierran la app a la mitad, lo tocado no se pierde */
  addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden'||!D)return;const antes=D.filas.length;for(const a of abiertas)if(a.fila.notas.length)D.filas.push({...a.fila,fin:'cortado'});guarda();D.filas.length=antes});
  /* ---------- lo que se calcula ---------- */
  const cero=()=>({tocadas:0,p1:0,solas:0,solasOk:0,eco:0,ecoOk:0,oido:0,oidoOk:0,conLuz:0,frio:null});
  /* {día:{nota:{…}}} de unas filas; el primer pedido en frío es el primero del día, antes de cualquier luz o muestra */
  function dias(filas){const R={};for(const f of [...filas].sort((a,b)=>a.t-b.t)){if(f.fin==='saltado')continue;const d=R[f.fecha]||(R[f.fecha]={}),visto=new Set;
      for(const [p,ped,toc,,,res,luz] of f.notas){
        if(toc!==null&&toc!==undefined){(d[toc]||(d[toc]=cero())).tocadas++}
        if(ped===null||visto.has(p))continue;visto.add(p);
        const k=typeof ped==='number'?ped:/^cualquier:/.test(ped)?NOTA[ped.slice(10)]:null;if(k===null)continue;
        const x=d[k]||(d[k]=cero()),ok=res==='ok';
        if(luz||f.guia==='tecla'){x.conLuz++;if(x.frio===null)x.frio=-1}
        else if(f.guia==='eco'||f.guia==='partitura'&&!f.vista/* con la hoja, pero ya la había oído: eso es repetir. Leer es a primera vista */){x.eco++;if(ok)x.ecoOk++;if(x.frio===null)x.frio=-1}
        else if(f.guia==='oido'){x.oido++;if(ok)x.oidoOk++;if(x.frio===null)x.frio=-1}
        else if(SOLA.includes(f.guia)){x.solas++;if(ok)x.solasOk++;if(x.frio===null)x.frio=ok?1:0}
        /* a la primera y sin la tecla encendida */if(ok&&!luz&&!f.ayuda&&f.intento===1)x.p1++}}
    return R}
  const suma=(A,B)=>{for(const d in B){A[d]=A[d]||{};for(const n in B[d]){const a=A[d][n]||(A[d][n]=cero()),b=B[d][n];for(const k in b)if(k==='frio'){if(a.frio===null)a.frio=b.frio}else a[k]+=b[k]}}return A};
  function compacta(){const lim=Date.now()-90*864e5,v=D.filas.filter(f=>f.t<lim);if(!v.length)return;
    for(const f of v){const k=`${f.nino}|${f.clase}|${D.disp}`;D.resumen[k]=suma(D.resumen[k]||{},dias([f]))}D.filas=D.filas.filter(f=>f.t>=lim);guarda()}
  const lograda=x=>x.solas>=4&&x.solasOk/x.solas>=.8;
  function perfil(nino,clase){lee();const G=dias(D.filas.filter(f=>f.nino===nino&&(!clase||f.clase===clase)));
    for(const k in D.resumen){const [n,c]=k.split('|');if(n===nino&&(!clase||c===clase))suma(G,D.resumen[k])}
    const porNota={},orden=Object.keys(G).sort();
    for(const d of orden)for(const n in G[d]){const x=G[d][n],y=porNota[n]||(porNota[n]={tocadas:0,primerIntento:0,solas:0,solasOk:0,eco:0,ecoOk:0,oido:0,oidoOk:0,conLuz:0,ultima:d,diasLograda:0,frio:null,nueva:null,dominada:false,ult:null});
      y.tocadas+=x.tocadas;y.primerIntento+=x.p1;for(const k of ['solas','solasOk','eco','ecoOk','oido','oidoOk','conLuz'])y[k]+=x[k]||0;y.ultima=d;
      if(x.solasOk&&!y.nueva)y.nueva=d;if(x.solas){y.ult=x;y.frio=x.frio}
      if(lograda(x)){y.diasLograda++;if(y.diasLograda>=2&&x.frio===1)y.dominada=true}}
    const nn=Object.keys(porNota).map(Number);
    return{porNota,conocidas:nn.filter(n=>porNota[n].solasOk>0),dominadas:nn.filter(n=>porNota[n].dominada),
      aReforzar:nn.filter(n=>{const u=porNota[n].ult;return u&&u.solas>=2&&u.solasOk/u.solas<.8}).sort((a,b)=>porNota[a].ult.solasOk/porNota[a].ult.solas-porNota[b].ult.solasOk/porNota[b].ult.solas).slice(0,2),
      total:nn.reduce((a,n)=>a+porNota[n].tocadas,0)}}
  /* una clase, para el panel de papá y para el cuaderno */
  function clase(nino,c){lee();const F=D.filas.filter(f=>f.nino===nino&&f.clase===c&&f.fin!=='saltado'),P=perfil(nino,c),T=perfil(nino);
    let cad=0,mejor=0;for(const f of F){let u=0;cad=0;for(const [,ped,,ms,,res] of f.notas){if(ped===null)continue;if(res==='ok'&&ms-u<4000)cad++;else cad=res==='ok'?1:0;u=ms;mejor=Math.max(mejor,cad)}}
    const fechas=[...new Set(F.map(f=>f.fecha))].sort(),S=k=>Object.values(P.porNota).reduce((a,x)=>a+x[k],0);
    return{tocadas:P.total,primerIntento:S('primerIntento'),solas:S('solas'),solasOk:S('solasOk'),/* de oído: también cuando se pide una zona, un tren o una fuerza, que no tienen tecla fija */oido:F.reduce((a,f)=>a+(f.guia==='oido'?new Set(f.notas.filter(n=>n[1]!==null).map(n=>n[0])).size:0),0),eco:S('eco'),conLuz:S('conLuz'),cadena:mejor,fechas,notas:Object.keys(P.porNota).map(Number).sort((a,b)=>a-b),
      nuevas:Object.keys(P.porNota).map(Number).filter(n=>T.porNota[n].nueva&&fechas.includes(T.porNota[n].nueva)&&P.porNota[n].solasOk),filas:F}}
  /* ---------- copia ---------- */
  const copia=()=>JSON.stringify(lee());
  function unir(txt){const o=JSON.parse(txt);if(!o||o.v!==1||!Array.isArray(o.filas))throw Error('Ese archivo no es una copia de Mi Piano');lee();
    const ya=new Set(D.filas.map(f=>f.id));let n=0;for(const f of o.filas)if(f&&f.id&&!ya.has(f.id)&&Array.isArray(f.notas)){D.filas.push(f);n++}
    for(const k in o.resumen||{})if(!D.resumen[k])D.resumen[k]=o.resumen[k];guarda();return n}
  const borrar=()=>{D=null;localStorage.removeItem(LL)};
  return{abrir,perfil,clase,copia,unir,borrar,dia,CR,get datos(){return lee()}}})();
if(typeof module!=='undefined')module.exports=Registro;
