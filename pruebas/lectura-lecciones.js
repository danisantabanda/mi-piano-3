// Las lecciones solo salen cuando lo medido las respalda, una cada tanto y sin repetir tema. Uso: node pruebas/lectura-lecciones.js
const assert = require('assert'), lc = require('../conservatorio/js/lc/lecciones.js');
const DIA = 86400000, T = Date.parse('2027-01-01');
const hoja = (k, id, bien, paradas = 0) => ({ fecha: T + k * 60000, lc: { semilla: k, porHabilidad: { [id]: { bien, total: 10, tarde: 0 } }, resumen: { notas: 10, aciertos: bien, ritmo: bien, extras: 0, paradas, completo: true, tocado: true } } });
const serie = (n, id, f, p) => Array.from({ length: n }, (_, k) => hoja(k, id, f(k), p ? p(k) : 0));

assert.strictEqual(lc.leccion(serie(9, 'int.3@fa', () => 10), [], T + DIA), null, 'muy pronto');
assert.strictEqual(lc.leccion(serie(20, 'int.3@fa', () => 5), [], T + DIA), null, 'sin mejora no hay lección');
assert.strictEqual(lc.leccion(serie(20, 'int.3@fa', k => k < 10 ? 10 : 4), [], T + DIA), null, 'si empeoró, nada');
const sube = serie(20, 'int.3@fa', k => k < 8 ? 6 : 10), L = lc.leccion(sube, [], T + DIA);
assert(L && L.tema === 'int.3' && /6 de 10/.test(L.hecho) && /10 de 10/.test(L.hecho), JSON.stringify(L));
assert.strictEqual(lc.leccion(sube, [{ tema: 'int.3', fecha: T + 30 * 60000 }], T + DIA), null, 'recién dada');
const mas = sube.concat(serie(12, 'int.3@fa', () => 10).map((x, k) => (x.fecha = T + (40 + k) * 60000, x)));
assert.strictEqual(lc.leccion(mas, [{ tema: 'int.3', fecha: T + 30 * 60000 }], T + DIA), null, 'no repite tema en el mes');
const sigue = lc.leccion(serie(24, 'int.2@sol', () => 8, k => k < 10 ? 1 : 0), [], T + DIA);
assert(sigue && sigue.tema === 'continuidad', JSON.stringify(sigue));
for (const t of lc.TEMAS_LECCION) assert(t.length === 4 && (t[2] + ' ' + t[3]).split(' ').length <= 24, t[0]); // con el dato, máximo 35 palabras
// la forma que consume la vista, y el resumen de la sentada
require('../conservatorio/js/lc/resumen.js');
const E = lc.lecciones.elegir({ intentos: sube, sesion: 's1', dadas: [], ahora: T + DIA });
assert(E && E.dato && E.porque && E.paraque && (E.dato + ' ' + E.porque + ' ' + E.paraque).split(/\s+/).length <= 35, JSON.stringify(E));
assert.strictEqual(lc.lecciones.elegir({ intentos: sube, sesion: 's1', dadas: [{ tema: 'x', sesion: 's1', fecha: T }], ahora: T + DIA }), null);
const R = lc.resumen(sube, null, T + DIA); assert(R.hojas === 20 && R.sostuvo && /^Ayer, 20 hojas/.test(R.texto), JSON.stringify(R));
assert.strictEqual(lc.resumen([], null, T).texto, ''); assert.strictEqual(lc.resumen([], null, T).sostuvo, null);
console.log('BIEN:', lc.TEMAS_LECCION.length, 'temas');
