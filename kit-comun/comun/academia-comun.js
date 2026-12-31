'use strict';
/* La Academia · corazón común v1.1. Sin librerías: sirve con <script> y con require.
   Alumnos (quién estudia), entradas (por dónde empieza en cada materia) y evidencia (qué pudo hacer, y con cuánta ayuda).
   No dibuja nada y no sabe de notas, sumas ni experimentos: eso es de cada materia. Contrato: la-academia-kit/pedagogia/ */
(function(raiz,f){const A=f();if(typeof module==='object'&&module.exports)module.exports=A;else raiz.Academia=A})(typeof self!=='undefined'?self:this,function(){
  const K='academia-v1',KE='academia-evidencia-v1:';
  const MODOS=['explica','demuestra','explora','guiada','pide'];
  const ESTADOS=['sin-ver','vista','guiada','con-ayuda','sola','consolidada','por-repasar'];
  /* lo mismo que ya pedían Números (4 de 5, dos días), Ciencias (sin ayuda, dos días) y Piano (4 o más, 80 %) */
  /* se cambia por materia, y por habilidad con «por»: {intentos:2,por:{'p-dice':{intentos:3}}} */
  const CRITERIO={intentos:4,acierto:.8,dias:2};
  const dia=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  const azar=()=>Math.random().toString(36).slice(2,10);
  function crear(caja,reloj=()=>Date.now()){
    const lee=(k,vacio)=>{const s=caja.getItem(k);if(s===null||s===undefined)return vacio();try{return JSON.parse(s)}catch(e){/* no se pisa lo que no se entiende */caja.setItem(k+':danado',s);return vacio()}};
    const casa=()=>lee(K,()=>({v:1,alumnos:{}})),pon=(k,x)=>caja.setItem(k,JSON.stringify(x));
    const de=(id)=>{const a=casa().alumnos[id];if(!a)throw new Error('No existe el alumno '+id);return a};
    /* ---- alumnos: la persona real. «cara» es un dibujo; un personaje no es un alumno ---- */
    function alumno({id,apodo,cara=null,saludo=null,entrada={}}){
      if(!apodo||!String(apodo).trim())throw new Error('Falta el apodo');
      const c=casa(),k=id||azar();if(c.alumnos[k])return c.alumnos[k];
      c.alumnos[k]={id:k,apodo:String(apodo).trim(),cara,saludo,entrada:{...entrada},creado:reloj()};pon(K,c);return c.alumnos[k]}
    function cambia(id,p){const c=casa();if(!c.alumnos[id])throw new Error('No existe el alumno '+id);const{id:_,creado:__,...q}=p;Object.assign(c.alumnos[id],q);pon(K,c);return c.alumnos[id]}
    const entra=(id,materia,clase)=>cambia(id,{entrada:{...de(id).entrada,[materia]:clase}});
    /* ---- evidencia: una fila por intento. Una llave por alumno y materia, para que una app no pise a otra ---- */
    const ke=(id,m)=>`${KE}${m}:${id}`,filas=(id,m)=>lee(ke(id,m),()=>({v:1,filas:[]})).filas;
    /* modo: explica | demuestra | explora | guiada (lo hace siguiendo la pista) | pide (se le pide y responde)
       apoyo: 0 nada · 1 se le señaló · 2 se le mostró otra vez · 3 por pedazos · 4 lo hicieron juntos
       ok: true, false o null (no hay cómo saberlo: ni suma ni resta) · quien: app | adulto | nadie */
    function anota({alumno:id,materia,clase,seccion=null,ej=null,hab,modo,apoyo=0,ok=null,quien='app',extra}){
      de(id);if(!materia||!clase||!hab)throw new Error('Faltan materia, clase o hab');if(!MODOS.includes(modo))throw new Error('Modo desconocido: '+modo);
      const t=reloj(),D=lee(ke(id,materia),()=>({v:1,filas:[]})),x={id:`${t}-${azar()}`,t,dia:dia(t),clase,seccion,ej,hab,modo,apoyo,ok:quien==='nadie'?null:ok,quien};
      if(extra!==undefined)x.extra=extra;D.filas.push(x);pon(ke(id,materia),D);return x}
    /* el estado se calcula, nunca se guarda: si el criterio cambia, la historia sigue sirviendo */
    function estado(id,materia,hab,criterio={}){
      const{por={},...base}=criterio,C={...CRITERIO,...base,...(por[hab]||{})},F=filas(id,materia).filter(x=>x.hab===hab);if(!F.length)return'sin-ver';
      const P=F.filter(x=>x.modo==='pide'&&x.ok!==null),S=P.filter(x=>x.apoyo===0),porDia={};for(const x of S)(porDia[x.dia]||(porDia[x.dia]=[])).push(x.ok);
      /* manda lo último del día: lo que no sabía en frío, antes de la clase, no le quita lo que logró al final.
         Con 4 y .8: los últimos 4 bien, o 4 de los últimos 5 */
      const logro=v=>{let b=0;for(let k=1;k<=v.length;k++){if(v[v.length-k])b++;if(k>=C.intentos&&b/k>=C.acierto)return true}return false};
      const buenos=Object.entries(porDia).filter(([,v])=>logro(v)).map(([d])=>d).sort();
      if(buenos.length>=C.dias){const u=S.filter(x=>x.dia>buenos.at(-1));return u.length>=2&&u.slice(-2).every(x=>!x.ok)?'por-repasar':'consolidada'}
      if(buenos.length)return'sola';
      if(P.some(x=>x.ok&&x.apoyo>0)||S.some(x=>x.ok))return'con-ayuda';
      if(F.some(x=>x.modo==='guiada'&&x.ok))return'guiada';return'vista'}
    const perfil=(id,materia,criterio)=>Object.fromEntries([...new Set(filas(id,materia).map(x=>x.hab))].map(h=>[h,estado(id,materia,h,criterio)]));
    /* puertas: [{clase:'0.1',pide:[]},{clase:'1.1',pide:['contar-5']}…] en orden. Devuelve la última puerta que ya puede abrir y qué falta para la siguiente */
    function ubica(id,materia,puertas,criterio){let en=null,falta=[];for(const p of puertas){const f=(p.pide||[]).filter(h=>!['sola','consolidada'].includes(estado(id,materia,h,criterio)));if(f.length){falta=f;break}en=p.clase}return{clase:en,falta}}
    /* copia y borrado de UN alumno, sin tocar a los demás */
    const llaves=id=>{const r=[];for(let i=0;i<caja.length;i++){const k=caja.key(i);if(k.startsWith(KE)&&k.endsWith(':'+id))r.push(k)}return r};
    const copia=id=>({v:1,alumno:de(id),evidencia:Object.fromEntries(llaves(id).map(k=>[k.slice(KE.length).split(':')[0],filas(id,k.slice(KE.length).split(':')[0])]))});
    function borra(id){for(const k of llaves(id))caja.removeItem(k);const c=casa();delete c.alumnos[id];pon(K,c)}
    return{alumnos:()=>Object.values(casa().alumnos),alumno,cambia,entra,de,anota,filas,estado,perfil,ubica,copia,borra}}
  return{crear,MODOS,ESTADOS,CRITERIO,version:'1.1'}});
