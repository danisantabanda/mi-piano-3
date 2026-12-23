// node pruebas/registro.js — el formato del registro de notas (sin navegador): pedidos, resultados, copia y criterio de «sola».
const assert = require('assert');
const mem = {}; global.localStorage = { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; } };
const R = require('../clase/src/registro.js');
const hoy = new Date().toISOString().slice(0, 10);
const fila = op => R.abrir(Object.assign({ nino: 'david', clase: 'u00-p001', escena: '0.1.1', ej: 'x', guia: 'voz' }, op));

let f = fila(); f.nota(60, 62, {}); f.nota(60, 60, {}); f.suelta(60); f.nota(62, 62, {}); f.omitida(64); f.nota(null, 70); f.nota('cualquier:DO', 72); f.cerrar('completo');
const n = R.leer().filas[0].notas;
assert.deepStrictEqual(n.map(x => [x[0], x[1], x[2], x[5]]), [[1, 60, 62, 'mal'], [1, 60, 60, 'ok'], [2, 62, 62, 'ok'], [3, 64, null, 'omitida'], [4, null, 70, 'extra'], [5, 'cualquier:DO', 72, 'ok']]);
assert.ok(n[1][7] != null, 'la duración se completa al soltar');
assert.strictEqual(R.leer().filas[0].fin, 'completo');

f = fila(); f.silencio(); f.silencio(); f.nota(60, 65); f.nota(60, 67); f.cerrar('completo');
assert.deepStrictEqual(R.leer().filas[1].notas.map(x => [x[1], x[2], x[5]]), [['silencio', null, 'ok'], ['silencio', 65, 'mal']]);

// solo las «solas» (voz, casita, partitura, sin luz) prueban una nota: la luz y el eco no
for (const [guia, luz] of [['tecla', 1], ['eco', 0], ['voz', 1]]) { f = fila({ guia }); f.nota(67, 67, { luz }); f.cerrar('completo'); }
let p = R.perfil('david').porNota[67]; assert.deepStrictEqual([p.tocadas, p.solas, p.eco, p.conLuz], [3, 0, 1, 2]);
f = fila(); for (let i = 0; i < 4; i++) { f.nota(69, 69); } f.cerrar('completo');
p = R.perfil('david').porNota[69]; assert.deepStrictEqual([p.solas, p.solasOk, p.diasLograda, p.dominada], [4, 4, 1, false]);
assert.strictEqual(R.semana('david').solasOk >= 4, true);

// «cualquier:DO» prueba el DO; «cualquier» (pulso libre) solo cuenta como tocada; si la app avanza, es un pedido nuevo
f = fila({ nino: 'sarah' }); f.nota('cualquier:DO', 72); f.nota('cualquier', 65, { ok: true }); f.cerrar('completo');
let q = R.perfil('sarah').porNota; assert.deepStrictEqual([q[60].tocadas, q[60].solas, q[60].solasOk, q[65].tocadas, q[65].solas], [1, 1, 1, 1, 0]);
f = fila({ nino: 'sarah' }); f.nota(62, 60, { avanza: true }); f.nota(62, 62); f.cerrar('completo');
assert.deepStrictEqual(R.leer().filas.at(-1).notas.map(x => x[0]), [1, 2]);

// para avanzar: una vuelta de Estrellita tocada, o tres días terminándola
const crit = { ej: ['final-tres'], aciertos: 3 };
f = fila({ nino: 'sarah', clase: 'u01-l001', ej: 'final-tres' }); f.nota(60, 60); f.omitida(60); f.cerrar('completo');
assert.strictEqual(R.puedeAvanzar('sarah', 'u01-l001', crit, [hoy, hoy, hoy]), false, 'el mismo día cuenta una vez');
assert.strictEqual(R.puedeAvanzar('sarah', 'u01-l001', crit, ['2026-01-01', '2026-01-02', '2026-01-03']), true);
f = fila({ nino: 'sarah', clase: 'u01-l001', ej: 'final-tres' }); [61, 62, 64].forEach(n => f.nota(60, n)); f.cerrar('completo');
assert.strictEqual(R.puedeAvanzar('sarah', 'u01-l001', crit, [hoy]), false, 'tocar sin acertar no basta');
f = fila({ nino: 'sarah', clase: 'u01-l001', ej: 'final-tres' }); [60, 62, 64].forEach(n => f.nota(n, n)); f.cerrar('completo');
assert.strictEqual(R.puedeAvanzar('sarah', 'u01-l001', crit, [hoy]), true);

// unir una copia dos veces no duplica
const copia = JSON.parse(JSON.stringify(R.copia())), antes = copia.filas.length;
assert.strictEqual(R.unir(copia), 0); delete mem[R.LLAVE];
assert.strictEqual(R.unir(copia), antes); assert.strictEqual(R.unir(copia), 0); assert.strictEqual(R.leer().filas.length, antes);
console.log('TODO OK · registro de notas', hoy);
