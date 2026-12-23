// Compara dos resultados de pruebas/clase-nino.js (la clase de referencia y la candidata) y falla si cambian la clase o empeoran los choques.
// Uso: node pruebas/equivalencia.js base.json candidata.json
//   Guardar cada resultado con: node pruebas/clase-nino.js a 20 /tmp/x | grep '^{' > resultado.json
// Reglas (acordadas con Cerebro, 23-dic): mismos momentos y cierre; frases dichas ±3; minutos ±5 %; errores de consola 0; choques no mayores que la referencia
// (así un personaje nuevo no puede dar más choques que el Bach actual).
const fs = require('fs');
const [A, B] = process.argv.slice(2).map(f => JSON.parse(fs.readFileSync(f, 'utf8').trim().split('\n').filter(l => l.startsWith('{')).pop()));
const f = [];
if (JSON.stringify(A.momentos) !== JSON.stringify(B.momentos)) f.push('momentos distintos');
if (!B.llegoAlCierre) f.push('no llega al cierre');
if (Math.abs(A.frasesDichas - B.frasesDichas) > 3) f.push(`frases dichas ${A.frasesDichas} → ${B.frasesDichas} (±3)`);
if (Math.abs(B.minutosSimulados / A.minutosSimulados - 1) > .05) f.push(`duración ${A.minutosSimulados} → ${B.minutosSimulados} min (±5 %)`);
if (B.erroresConsola > 0) f.push(`${B.erroresConsola} errores de consola`);
if (B.choquesTotal > A.choquesTotal) f.push(`choques ${A.choquesTotal} → ${B.choquesTotal}`);
console.log(f.length ? 'NO EQUIVALE:\n - ' + f.join('\n - ') : `EQUIVALE · ${B.minutosSimulados} min · ${B.frasesDichas} frases · choques ${B.choquesTotal}`);
process.exit(f.length ? 1 : 0);
