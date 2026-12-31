/* Prueba masiva del generador de Lectura continua.  node pruebas/lectura-generador.js [cuántos por grupo, 150] */
const path = require('path');
const lc = require(path.join(__dirname, '../conservatorio/js/lc/generar.js'));
const N = Number(process.argv[2]) || 150, MANOS = ['d', 'i', 'alternas', 'juntas'];
let fallas = 0; const mal = t => { if (++fallas <= 25) console.log('  FALLA', t); };
const todos = v => Object.fromEntries(lc.DIMENSIONES.map(d => [d, v]));
const tiempos = [], peores = {}; let hechos = 0, intentos = 0;

function uno(p) {
  const t0 = process.hrtime.bigint(); let ej;
  try { ej = lc.generar(p); } catch (e) { mal(e.message.slice(0, 260) + ' ' + JSON.stringify(p)); return null; }
  tiempos.push(Number(process.hrtime.bigint() - t0) / 1e6); hechos++;
  const u = lc.ultimoIntento(); intentos += u.intentos; if (u.intentos > 40) { const k = p.manos + ' ' + p.foco; peores[k] = (peores[k] || 0) + 1; }
  const v = lc.validar(ej); if (!v.ok) mal('no valida: ' + v.errores[0] + ' ' + JSON.stringify(p));
  try { const x = lc.aXML(ej); if (/undefined|NaN/.test(x)) mal('XML sucio ' + JSON.stringify(p)); } catch (e) { mal('aXML: ' + e.message + ' ' + JSON.stringify(p)); }
  if (p.foco && lc.contarFoco(ej, p.foco) < lc.minimoFoco(p.foco)) mal('foco ausente ' + p.foco);
  return ej;
}

console.log('1. Variedad: mismo nivel en todo, semillas seguidas (' + N + ' por casilla): % de huellas distintas | parecido medio entre vecinos | % de vecinos casi-copia (>= .85)');
for (const nivel of [1, 2, 3, 4, 5, 6, 10]) {
  const fila = [];
  for (const manos of MANOS) {
    const h = []; for (let s = 1; s <= N; s++) { const e = uno({ semilla: s, niveles: todos(nivel), manos }); if (e) h.push(lc.huella(e)); }
    let p = 0, c = 0; const m = Math.min(150, h.length); for (let i = 1; i < m; i++) { const x = lc.parecido(h[i - 1], h[i]); p += x; if (x >= .85) c++; }
    const dist = new Set(h.map(x => x.exacta)).size / h.length; fila.push(manos + ' ' + (dist * 100).toFixed(1) + '% ' + (p / (m - 1)).toFixed(2) + ' ' + (c / (m - 1) * 100).toFixed(0) + '%');
    if (dist < (nivel === 1 ? .5 : nivel === 2 ? .97 : .99)) mal('poca variedad: nivel ' + nivel + ' ' + manos + ' ' + dist);
  }
  console.log('   nivel ' + nivel + ':  ' + fila.join('   '));
}

console.log('2. Combinaciones al azar de niveles, manos y caracteres');
const R = lc.azar(20260101), h2 = new Set(); let n2 = 0;
for (let k = 0; k < N * 12; k++) {
  const tope = R.de([2, 4, 6, 10]), niveles = {}; lc.DIMENSIONES.forEach(d => { niveles[d] = R.entero(1, tope); });
  const e = uno({ semilla: R.entero(1, 2e9), niveles, manos: R.de(MANOS), foco: null, caracter: R() < .5 ? null : R.de(lc.CARACTERES), tempo: 60 });
  if (e) { n2++; h2.add(lc.huella(e).exacta); }
}
console.log('   ' + n2 + ' ejercicios, ' + h2.size + ' huellas distintas');

console.log('3. Una dimensión alta y lo demás en 1');
for (const d of lc.DIMENSIONES) for (let v = 1; v <= 10; v++) for (const manos of MANOS) for (let s = 0; s < N / 40; s++) uno({ semilla: s * 77 + v, niveles: Object.assign(todos(1), { [d]: v }), manos });

console.log('4. Focos: cada habilidad en niveles bajos, medios y altos');
const cubre = {};
for (const id of Object.keys(lc.FOCOS)) for (const suf of /^int/.test(id) ? ['', '@sol', '@fa'] : ['']) for (const manos of MANOS) for (const nivel of [1, 3, 5, 0]) for (let s = 0; s < N / 20; s++) {
  const niveles = nivel ? todos(nivel) : Object.fromEntries(lc.DIMENSIONES.map(d => [d, R.entero(1, 7)])), foco = id + suf, e = uno({ semilla: 1000 + s, niveles, manos, foco });
  if (e) { const c = cubre[foco] || (cubre[foco] = [0, 0, 0]); c[0]++; c[1] += lc.contarFoco(e, foco); c[2] += lc.notasDe(e).length; }
}
console.log('   ' + Object.entries(cubre).map(([k, c]) => k + ' ' + Math.round(c[1] / c[2] * 100) + '%').join(' · ') + '\n   (% de notas del ejercicio que llevan la habilidad)');

console.log('5. Reproducible');
for (let s = 1; s <= N; s++) { const p = { semilla: s * 31, niveles: Object.fromEntries(lc.DIMENSIONES.map(d => [d, 1 + (s * 7 + d.length) % 6])), manos: MANOS[s % 4] }; const a = JSON.stringify(uno(p)); if (a !== JSON.stringify(uno(JSON.parse(JSON.stringify(p))))) mal('no reproducible ' + JSON.stringify(p)); }

console.log('6. validar rechaza lo malo');
const bueno = () => lc.generar({ semilla: 5, niveles: Object.assign(todos(1), { coordinacion: 3 }), manos: 'juntas' });
const rompe = { 'compás incompleto': e => e.voces[0].compases[1].pop(), 'fuera de registro': e => { e.voces[0].compases[0][0].n = ['C6']; }, 'manos cruzadas': e => { e.voces[1].compases[0][0].n = ['B4']; }, 'figura imposible': e => { e.voces[0].compases[0][0].d = 7; }, 'nota mal escrita': e => { e.voces[0].compases[0][0].n = ['H4']; }, 'ligadura suelta': e => { const c = e.voces[0].compases; c[c.length - 1].at(-1).lig = true; }, 'choque': e => { e.voces[0].compases[0][0].n = ['F4']; e.voces[1].compases[0][0].n = ['E3']; } };
Object.entries(rompe).forEach(([k, f]) => { const e = bueno(); if (!lc.validar(e).ok) mal('el bueno no valida'); f(e); if (lc.validar(e).ok) mal('validar dejó pasar: ' + k); });
const a = lc.generar({ semilla: 9, niveles: todos(3), manos: 'd' }), b = JSON.parse(JSON.stringify(a)); b.voces[0].compases.forEach(c => c.forEach(e => { if (e.n) e.n = e.n.map(x => { const p = lc.leerNota(x); return lc.nombreNota(p.dia + 1, p.alt); }); }));
if (!(lc.parecido(a, b) > .9 && lc.parecido(a, a) === 1)) mal('parecido no reconoce la transposición');

tiempos.sort((x, y) => x - y);
console.log('\n' + hechos + ' ejercicios · intentos por ejercicio ' + (intentos / hechos).toFixed(2) + ' · ms: mediana ' + tiempos[hechos >> 1].toFixed(2) + ', p99 ' + tiempos[Math.floor(hechos * .99)].toFixed(1) + ', peor ' + tiempos[hechos - 1].toFixed(0));
if (Object.keys(peores).length) console.log('Más de 40 intentos: ' + JSON.stringify(peores));
console.log(fallas ? fallas + ' FALLAS' : 'Todo bien'); process.exit(fallas ? 1 : 0);
