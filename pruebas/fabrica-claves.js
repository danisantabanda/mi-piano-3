// Pruebas de unidad de las claves condicionales de la fábrica (si_tiempo, elogio_si, para) con reloj simulado y sin navegador.
// Uso: node pruebas/fabrica-claves.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const G = { reloj: 0, nino: 'sarah', hechos: [], voces: [], reg: [], resultado: () => ({ ok: true }) };
const ev = []; const ctx = {
  window: {}, LECCIONES: {}, console,
  S_: () => G.nino, pianoT: () => G.reloj, lg: (k, o) => G.reg.push([k, o]), bach: async id => { G.voces.push(id); },
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(R, 'clase/src/fabrica.js'), 'utf8') + '\nthis.F = Fabrica;', ctx);
const F = ctx.F;
// el paso no se ejecuta de verdad: solo se anota
F.paso = async p => { if (p.ej) { G.hechos.push(p.ej.tag); return G.resultado(p); } return undefined; };

const practica = JSON.parse(fs.readFileSync(path.join(R, 'clase/datos-aparte/u01-l001-momentos-viejos.json'), 'utf8')).momentos.find(m => m.nombre === 'Práctica dirigida');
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
  // buscar: lista de teclas, todos los de una nota, aporreo y tiempo agotado
  const T = { vt: 0 }, C = { arr: {}, clase: {} }, dorados = [];
  Object.assign(ctx, { T, C, G: { d: { calib: { lo: 48, hi: 84 } } }, Ctl: { esControl: n => n === 84 }, V: { kb: { dorar: n => dorados.push(n) } }, Quieto: { parar() {} },
    aporreando: e => !!e.aporreo, aporreo: async () => { ev.aporreos = (ev.aporreos || 0) + 1; }, Esc: { sig: async () => { T.vt += 1; return ev.shift() || null; } } });
  const busca = async (c, notas) => { T.vt = 0; dorados.length = 0; ev.length = 0; ev.aporreos = 0; ev.push(...notas); return vm.runInContext('ejBuscar(' + JSON.stringify(c) + ')', ctx); };
  igual('buscar: todos los DO del rango sin la tecla de control', vm.runInContext("teclasBuscadas('todos_los_do')", ctx), [48, 60, 72]);
  let r = await busca({ notas: 'todos_los_do' }, [{ n: 60 }, { n: 61 }, { n: 60 }, { n: 48 }, { n: 72 }]); igual('buscar: encuentra los tres, sin contar repetidas', [r.aciertos, r.total, r.ok], [3, 3, true]); igual('buscar: dora una vez cada una', dorados, [60, 48, 72]);
  r = await busca({ notas: [60, 62], seg: 3 }, [{ aporreo: true }, { n: 60 }]); igual('buscar: el aporreo no cuenta y tiene su salida', [r.aciertos, r.ok, ev.aporreos], [1, false, 1]);
  r = await busca({ notas: [60], seg: 2 }, []); igual('buscar: sin respuesta termina', [r.aciertos, r.ok], [0, false]);
  // anota, cuenta y atajo
  const R = {}, cu = {}; F.anota({ anota: { en: 'do4', formato: '{a} de {t} a tiempo' }, atajo: true }, { aciertos: 3, total: 4, ok: true }, R, cu); igual('anota y atajo', [R.do4, C.clase.atajo], ['3 de 4 a tiempo', true]);
  F.anota({ cuenta: 'ecos' }, { aciertos: 2, total: 2 }, R, cu); F.anota({ cuenta: 'ecos' }, { aciertos: 1, total: 3 }, R, cu); igual('cuenta: solo los completos', cu.ecos, [1, 2]);
  F.anota({ atajo: 'todos', anota: { en: 'partes.DO grave', formato: '{ok}' } }, { ok: true }, R, cu); F.anota({ atajo: 'todos' }, { ok: false }, R, cu); F.anota({ atajo: 'todos' }, { ok: true }, R, cu); igual('atajo «todos»: basta un fallo', [cu.atajo, R.partes['DO grave']], [false, true]);
  // si_ok: solo si salió todo (y sin fuerza de más)
  Object.assign(G, { nino: 'sarah' });
  for (const [n, res, esperado] of [['todo bien', { ok: true }, ['base', 'fiesta']], ['falla', { ok: false }, ['base']], ['con fuerza de más', { ok: true, fuerzaMala: true }, ['base']]]) { Object.assign(G, { hechos: [], resultado: () => res }); await F.pasos({ pasos: [{ ej: { tag: 'base' }, si_ok: [{ ej: { tag: 'fiesta' } }] }] }, {}); igual('si_ok: ' + n, G.hechos, esperado); }
  console.log(mal ? mal + ' PRUEBA(S) MAL' : 'TODO OK'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
