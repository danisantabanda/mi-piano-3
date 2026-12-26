/* Escribe equipo/horizonte/niveles.md desde niveles.json y habilidades.json: node herramientas/horizonte/niveles-md.js */
const fs=require('fs'),path=require('path'),H=path.join(__dirname,'../../equipo/horizonte'),lee=f=>JSON.parse(fs.readFileSync(path.join(H,f),'utf8'));
const C=lee('niveles.json').claves,P=lee('habilidades.json').peldanos;
let s=`---
name: niveles
description: La brújula del año: doce niveles de 24 clases, puntos de referencia y qué se estrena en cada uno
---
# El año, nivel por nivel
Se genera con \`node herramientas/horizonte/niveles-md.js\` desde \`niveles.json\` y \`habilidades.json\`. No editar a mano. Es propuesta: Daniel no la ha aprobado.

Cada nivel: 1–6 descubrimiento · 7–12 construcción · 13–18 desarrollo · 19–24 consolidación (nada nuevo con nombre). La sexta de cada bloque es la **clase puerta**: informa, no encierra.
`;
const clase=r=>+r[4].split('.')[1];
for(const c of C){
  s+=`\n## ${c.id==='0'?'Preludio':c.id} · ${c.nombre}: ${c.titulo}\n*${c.corazon}*\n`;
  for(const[t,v]of[['Toca',c.toca],['Lee',c.lee],['Manos',c.manos],['Canta y acompaña',c.canta],['Calentamiento',c.caliente],['Ya solo',c.solo],['Se comprueba',c.prueba],['A los 4 o 5',c.cuatro]])s+=`- **${t}:** ${v}\n`;
  if(c.total)s+=`- **Notas:** ${c.total}${c.solas?`, ${c.solas} sin luz`:''}\n`;
  if(c.nuevas.length)s+=`- **Música que entra en el nivel:** ${c.nuevas.map(([t,v])=>`${t} [${v}]`).join('; ')}\n`;
  const e=c.id==='12.24'?[]:P.filter(r=>r[4]&&+r[4].split('.')[0]===c.n).sort((a,b)=>clase(a)-clase(b));
  if(e.length)s+=`- **Se estrena en el nivel:** ${e.map(r=>`${r[4]} ${r[2]}`).join('; ')}\n`;
}
fs.writeFileSync(path.join(H,'niveles.md'),s);console.log('niveles.md:',C.length,'puntos');
