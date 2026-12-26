/* Lectura continua · que correrse no arruine la hoja.  node pruebas/lectura-alinear.js */
const path = require('path');
const dir = path.join(__dirname, '..', 'conservatorio', 'js', 'lc');
const lc = require(path.join(dir, 'nucleo.js'));
['habilidades', 'niveles', 'ritmo', 'armonia', 'melodia', 'huella', 'validar', 'generar', 'alinear', 'evaluar'].forEach(f => require(path.join(dir, f + '.js')));
let fallos = 0, hechas = 0;
const ok = (c, m) => { hechas++; if (!c) { fallos++; if (fallos < 12) console.log('FALLA: ' + m); } };
const ms = 1000;
for (let k = 1; k <= 200; k++) {
  const manos = ['d', 'i', 'alternas', 'juntas'][k % 4];
  const niveles = {}; lc.DIMENSIONES.forEach(d => { niveles[d] = 1; }); Object.assign(niveles, { melodia: 2, ritmo: 2, extension: 2 });
  const ej = lc.generar({ semilla: k * 7, niveles, manos, caracter: 'marcha', tempo: 60 });
  const esp = lc.notasDe(ej).map(n => ({ q: n.q / lc.Q, midi: n.midi, mano: n.mano, d: n.d / lc.Q }));
  const res = { notas: esp.map(n => ({ q: n.q, midi: n.midi, mano: n.mano, dt: null })), extras: [], tolerancia: 200, paradas: 0, completo: true,
    porCompas: Array.from({ length: ej.compases }, (_, c) => ({ c })) };
  const tocar = f => esp.flatMap((n, i) => { const [midi, t] = f(n, i); return [[midi, t, 70], [midi, t + n.d * ms * .9, 0]]; });
  const probar = midi => { const r = lc.realinear(ej, res, midi, 60); return { r, ev: lc.evaluar(ej, r) }; };

  const bien = probar(tocar(n => [n.midi, n.q * ms + 20]));
  ok(bien.ev.resumen.aciertos === esp.length && !bien.r.paradas && !bien.r.extras.length, k + ' perfecta');

  const q = esp[esp.length >> 1].q;
  const tarde = probar(tocar(n => [n.midi, (n.q + (n.q >= q ? 1 : 0)) * ms]));
  ok(tarde.ev.resumen.aciertos === esp.length && tarde.r.paradas === 1, k + ' atrasa un tiempo: ' + tarde.ev.resumen.aciertos + '/' + esp.length + ' paradas ' + tarde.r.paradas);
  if (esp.filter(n => n.q >= q).length >= 3) ok(tarde.ev.comentario.claves.includes('corrio'), k + ' lo dice: ' + tarde.ev.comentario.texto);

  const cambiada = probar(tocar((n, i) => [i === 2 ? n.midi + 2 : n.midi, n.q * ms]));
  ok(cambiada.ev.resumen.aciertos === esp.length - 1 && cambiada.r.mal === 1, k + ' cambiada cuenta una vez: mal ' + cambiada.r.mal);

  const azar = lc.azar(k);
  const ruido = probar(tocar(n => [30 + azar.entero(0, 8), n.q * ms]));
  ok(ruido.ev.resumen.aciertos <= esp.length * .1, k + ' al azar no acierta');
}
// hojas cortas, dos días y confirmación de lo ganado
{
  ['perfil', 'elegir'].forEach(f => require(path.join(dir, f + '.js')));
  const DIA = 86400000, t0 = Date.parse('2026-01-01T15:00:00');
  const hoja = (fecha, p, bien) => ({ fecha, lc: { semilla: fecha, params: { manos: p.manos, niveles: p.niveles }, porHabilidad: {},
    resumen: { notas: 6, aciertos: bien, ritmo: bien, extras: 0, paradas: bien < 3 ? 2 : 0, completo: true, tocado: true } } });
  const l = []; let t = t0, p;
  const paso = bien => { p = lc.elegir({ intentos: l, semilla: 5, ahora: t }); l.push(hoja(t, p, bien)); t += 60000; return p; };
  const nivel = () => lc.estadoPistas(l);
  const sube = () => Math.max(...['d', 'i'].map(m => Object.values(nivel()[m].niveles).reduce((s, v) => s + v - 1, 0)));
  for (let k = 0; k < 40 && !sube(); k++) paso(5); // un solo error en seis notas
  ok(sube() === 1, 'con un solo error en una hoja corta también se sube');
  const hoy = JSON.stringify(nivel());
  t = t0 + 2 * DIA;
  const c = lc.elegir({ intentos: l, semilla: 5, ahora: t });
  ok(/último que ganaste/.test(c.razon), 'otro día abre con lo ganado: ' + c.razon);
  paso(2); paso(2);
  ok(sube() === 0, 'si las dos salen mal, baja: ' + hoy);
}
console.log(fallos ? fallos + ' FALLAS de ' + hechas : 'Todo bien: ' + hechas + ' comprobaciones');
process.exit(fallos ? 1 : 0);
