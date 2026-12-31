#!/usr/bin/env node
/* La brújula: revisa el mapa del año y avisa si una clase pide algo que no se ha preparado.
   node verificar.js                      revisa el mapa completo
   node verificar.js 3.14                 qué viene antes, qué toca y qué viene después
   node verificar.js 3.14 l-fa:leer t-escsol:imitar …   revisa lo que pide la clase
   node verificar.js --fichas carpeta     revisa todas las fichas {clase, usa:{id:modo}}
   MAPA=ruta.json node verificar.js       lo mismo con el mapa de otro instrumento
   Modos: explorar (sin error posible) · imitar (con luz o eco) · leer (guiado, ya con nombre) · solo (sin ayuda) */
const fs=require('fs'),path=require('path');
const MAPA=process.env.MAPA||path.join(__dirname,'../../equipo/horizonte/habilidades.json');
const M=JSON.parse(fs.readFileSync(MAPA,'utf8'));
/* cada materia dice su medida en el mapa: "medidas":{"preludio":24,"porNivel":24,"niveles":12,"estrenaHasta":18,"maximo":2} */
const Q={estrenaPreludio:M.medidas?M.medidas.preludio-3:99,maximoDesde:M.medidas?'0.1':'1.11',preludio:5,porNivel:24,niveles:12,estrenaHasta:18,maximo:2,...(M.medidas||{})},POR_NIVEL=Q.porNivel,MAXIMO=Q.maximo;
const num=c=>{if(c==null)return Infinity;const m=/^(\d+)\.(\d+)$/.exec(c);if(!m)throw Error(`«${c}» no es una clase. Se escribe 3.14`);const n=+m[1],k=+m[2];
  if(n>Q.niveles||k<1||k>(n?POR_NIVEL:Q.preludio))throw Error(`La clase ${c} no existe en el mapa`);return n?Q.preludio+(n-1)*POR_NIVEL+k:k};
const P=M.peldanos.map(([id,area,nombre,siembra,nombra,solo,requiere])=>({id,area,nombre,siembra,nombra,solo,requiere})),ID=new Map(P.map(p=>[p.id,p]));
const BLOQUES=['Descubrimiento','Construcción','Desarrollo','Consolidación'];

function mapa(){const mal=[],nuevas={};
  if(ID.size!==P.length)mal.push('Hay ids repetidos');
  for(const p of P){
    if(!M.areas[p.area])mal.push(`${p.id}: área desconocida`);
    if(!(num(p.siembra)<=num(p.nombra)&&num(p.nombra)<=num(p.solo)))mal.push(`${p.id}: el orden debe ser siembra, nombra, solo`);
    for(const r of p.requiere){const q=ID.get(r);if(!q){mal.push(`${p.id}: requiere «${r}», que no existe`);continue}
      if(num(q.nombra)>num(p.nombra))mal.push(`${p.id} se nombra en ${p.nombra}, antes que ${r} (${q.nombra})`);
      if(num(q.solo)>num(p.solo))mal.push(`${p.id} sale solo en ${p.solo}, antes que ${r} (${q.solo})`)}
    if(p.nombra){const[n,k]=p.nombra.split('.').map(Number);if(!n&&k>Q.estrenaPreludio)mal.push(`${p.id} se estrena en ${p.nombra}: los últimos capítulos del Preludio son para afirmar, no para estrenar`);if(n&&k>Q.estrenaHasta)mal.push(`${p.id} se estrena en ${p.nombra}, en plena consolidación`);if(n===Q.niveles&&Q.niveles>=12)mal.push(`${p.id}: en el nivel 12 no se estrena nada`);(nuevas[p.nombra]??=[]).push(p.id)}}
  for(const c in nuevas)if(num(c)>=num(Q.maximoDesde)&&nuevas[c].length>MAXIMO)mal.push(`${c} estrena ${nuevas[c].length} cosas: ${nuevas[c].join(', ')}`);
  /* una puerta solo puede pedir lo que ya debía salir sin ayuda antes de llegar a ella */
  for(const u of M.puertas||[])for(const h of u.pide||[]){const q=ID.get(h);if(!q)mal.push(`La puerta de ${u.clase} pide «${h}», que no existe`);else if(num(q.solo)>=num(u.clase))mal.push(`La puerta de ${u.clase} pide ${h}, que el mapa espera sin ayuda en ${q.solo}`)}
  return mal}

function revisar(clase,usa){const c=num(clase),alto=[],ojo=[];
  for(const[id,modo]of Object.entries(usa)){const p=ID.get(id);if(!p){alto.push(`«${id}» no está en el mapa`);continue}
    const n=`${p.nombre} (${id})`;
    if(modo==='explorar')continue;
    else if(modo==='imitar'){if(c<num(p.siembra))ojo.push(`${n}: se imita antes de lo previsto (${p.siembra}). Vale si es una sola cosa nueva y lleva luz`)}
    else if(modo==='leer'){if(c<num(p.nombra))alto.push(`${n}: aquí se lee o se nombra, y el mapa lo enseña en ${p.nombra??'otro año'}`);
      for(const r of p.requiere)if(c<num(ID.get(r).nombra))alto.push(`${n}: falta preparar ${ID.get(r).nombre} (${ID.get(r).nombra})`)}
    else if(modo==='solo'){if(c<num(p.solo))(c<num(p.nombra)?alto:ojo).push(`${n}: se pide sin ayuda, y se espera desde ${p.solo??'otro año'}`)}
    else alto.push(`${n}: el modo «${modo}» no existe`)}
  const est=Object.keys(usa).filter(id=>ID.get(id)?.nombra===clase);if(est.length>1&&c>num('1.10'))ojo.push(`Estrena ${est.length} cosas el mismo día`);
  return{alto,ojo}}

function ficha(clase){const c=num(clase),[n,k]=clase.split('.').map(Number),b=n?Math.floor((k-1)/6):0,cerca=(f,a,z)=>P.filter(p=>{const x=num(p[f]);return x>=a&&x<=z}).sort((x,y)=>num(x[f])-num(y[f])).map(p=>`${p[f]} ${p.nombre}`);
  return{clase,bloque:n?`${BLOQUES[b]}, clase ${(k-1)%6+1} de 6`:'Preludio',hoy:cerca('nombra',c,c),viene_de:cerca('nombra',c-6,c-1),prepara:cerca('nombra',c+1,c+12),
    ya_debe_salir_solo:cerca('solo',c-12,c),en_marcha:P.filter(p=>num(p.nombra)<=c&&c<num(p.solo)).map(p=>p.nombre),se_puede_imitar:P.filter(p=>num(p.siembra)<=c&&c<num(p.nombra)).map(p=>p.nombre)}}
module.exports={M,P,num,mapa,revisar,ficha,BLOQUES};

if(require.main===module){try{const a=process.argv.slice(2);
  const di=(clase,r)=>{console.log(`${clase}: ${r.alto.length?'ALTO':r.ojo.length?'con cuidado':'bien'}`);r.alto.forEach(x=>console.log('  ALTO  '+x));r.ojo.forEach(x=>console.log('  ojo   '+x));if(r.alto.length)process.exitCode=1};
  if(!a.length){const m=mapa();console.log(m.length?m.join('\n'):`Mapa bien: ${P.length} peldaños, ninguno antes de lo que necesita.`);if(m.length)process.exitCode=1}
  else if(a[0]==='--fichas')for(const f of fs.readdirSync(a[1]).filter(f=>f.endsWith('.json'))){for(const x of[].concat(JSON.parse(fs.readFileSync(path.join(a[1],f),'utf8'))))di(x.clase,revisar(x.clase,x.usa))}
  else if(a.length===1)console.log(JSON.stringify(ficha(a[0]),null,1));
  else di(a[0],revisar(a[0],Object.fromEntries(a.slice(1).map(x=>x.split(':')))))}
catch(e){console.error(e.message);process.exitCode=2}}
