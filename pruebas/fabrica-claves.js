// Pruebas de unidad de las claves condicionales de la fábrica (si_tiempo, elogio_si, para) con reloj simulado y sin navegador.
// Uso: node pruebas/fabrica-claves.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const G = { reloj: 0, nino: 'sarah', hechos: [], voces: [], reg: [], resultado: () => ({ ok: true }) };
const ctx = {
  window: {}, LECCIONES: {}, console,
  S_: () => G.nino, pianoT: () => G.reloj, lg: (k, o) => G.reg.push([k, o]), bach: async id => { G.voces.push(id); },
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(R, 'clase/src/fabrica.js'), 'utf8') + '\nthis.F = Fabrica;', ctx);
const F = ctx.F;
// el paso no se ejecuta de verdad: solo se anota
F.paso = async p => { if (p.ej) { G.hechos.push(p.ej.tag); return G.resultado(p); } return undefined; };

const practica = JSON.parse(fs.readFileSync(path.join(R, 'clase/datos/u01-l001.json'), 'utf8')).momentos.find(m => m.nombre === 'Práctica dirigida');
let mal = 0;
const igual = (nombre, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); console.log((ok ? 'OK  ' : 'MAL ') + nombre + (ok ? '' : ' · esperaba ' + JSON.stringify(b) + ' y salió ' + JSON.stringify(a))); if (!ok) mal++; };
async function correr(min, res) {
  Object.assign(G, { reloj: min * 60, hechos: [], voces: [], reg: [], resultado: res || (() => ({ ok: true })) });
  await F.pasos(practica, {});
  return G.hechos.map(t => t.split(' ')[0]);
}
(async () => {
  // si_tiempo, mismas reglas que mPractica
  igual('a 0 min se hacen las 7 rondas', await correr(0), ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7']);
  igual('a 9,49 min todavía no salta nada', await correr(9.49), ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7']);
  igual('a 9,5 min saltan r2, r3 y r4; la r5 nunca', await correr(9.5), ['r1', 'r5', 'r6', 'r7']);
  igual('a 10 min salta además la r6', await correr(10), ['r1', 'r5', 'r7']);
  igual('a 10,5 min corta antes de la r7', await correr(10.5), ['r1', 'r5']);
  igual('a 99 min la r5 se hace igual', await correr(99), ['r1', 'r5']);
  await correr(10); igual('las rondas saltadas quedan registradas', G.reg.map(x => x[0]), ['practica-corta', 'practica-corta', 'practica-corta', 'practica-corta']);
  // elogio_si: una sola vez, en la r3 (ok sin fuerza mala) o en la r5 (ok)
  await correr(0); igual('todo bien: solo el elogio de la r3', G.voces, ['b-c1-061']);
  await correr(0, p => ({ ok: true, fuerzaMala: /^r3/.test(p.ej.tag) })); igual('r3 con fuerza de más: el elogio pasa a la r5', G.voces, ['b-c1-062']);
  await correr(0, p => ({ ok: !/^r[35]/.test(p.ej.tag) })); igual('r3 y r5 fallan: sin elogio', G.voces, []);
  await correr(0); await correr(0); igual('el «una vez» se reinicia en cada momento', G.voces, ['b-c1-061']);
  // para: un paso de un solo niño
  const m = { pasos: [{ para: ['david'], ej: { tag: 'solo-david' } }, { ej: { tag: 'los-dos' } }] };
  for (const [n, esperado] of [['sarah', ['los-dos']], ['david', ['solo-david', 'los-dos']]]) { Object.assign(G, { nino: n, hechos: [] }); await F.pasos(m, {}); igual('para: ' + n, G.hechos, esperado); }
  console.log(mal ? mal + ' PRUEBA(S) MAL' : 'TODO OK'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
