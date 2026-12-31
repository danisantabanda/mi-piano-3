/* Lectura continua · prueba de evaluar, perfil y elegir con alumnos simulados.  node pruebas/lectura-adaptar.js [--ver]
   Usa siempre su propio generador falso (controlable); si el real está, además lo recorre un rato. */
const path = require('path'), fs = require('fs');
const dir = path.join(__dirname, '..', 'conservatorio', 'js', 'lc');
const lc = require(path.join(dir, 'nucleo.js'));
['habilidades', 'evaluar', 'perfil', 'elegir'].forEach(f => require(path.join(dir, f + '.js')));
const VER = process.argv.includes('--ver');
let fallos = 0, hechas = 0;
const ok = (c, m) => { hechas++; if (!c) { fallos++; console.log('FALLA: ' + m); } };

/* ---------- generador falso ---------- */
function falso({ semilla, niveles: n, manos }) {
  const a = lc.azar(semilla), comps = 4, voces = [];
  const celulas = [[[12]], [[24]]];
  const figuras = () => {
    const l = [[[12], 3], [[24], 1]];
    if (n.ritmo >= 2) l.push([[-12], 1]);
    if (n.ritmo >= 3) l.push([[6, 6], 3]);
    if (n.ritmo >= 4) l.push([[18, 6], 2]);
    if (n.ritmo >= 7) l.push([[3, 3, 3, 3], 1]);
    return l;
  };
  const maxInt = n.melodia >= 6 ? 6 : n.melodia >= 4 ? 4 : n.melodia >= 2 ? 2 : 1;
  const voz = (mano, suena, simple) => {
    const fa = mano === 'i', centro = fa ? 3 * 7 : 4 * 7, amp = 4 + 2 * ((fa ? n.fa : n.sol) - 1);
    let dia = centro + 2;
    const compases = [];
    for (let c = 0; c < comps; c++) {
      if (!suena(c)) { compases.push([{ d: 48 }]); continue; }
      const evs = []; let q = 0;
      while (q < 48) {
        let cel = simple ? [24] : a.pesado(figuras());
        if (q + cel.reduce((s, d) => s + Math.abs(d), 0) > 48) cel = [12];
        cel.forEach(d => {
          q += Math.abs(d);
          if (d < 0) { evs.push({ d: -d }); return; }
          let paso = a.entero(-maxInt, maxInt);
          if (dia + paso > centro + amp || dia + paso < centro - (amp > 4 ? 2 : 0)) paso = -paso;
          dia += paso;
          evs.push({ d, n: [lc.nombreNota(dia, 0)] });
        });
      }
      compases.push(evs);
    }
    voces.push({ pent: fa ? 2 : 1, mano, compases });
  };
  if (manos === 'd' || manos === 'i') voz(manos, () => true);
  else if (manos === 'alternas') { voz('d', c => c % 2 === 0); voz('i', c => c % 2 === 1); }
  else { voz('d', () => true); voz('i', () => true, n.independencia < 4); }
  return { version: 1, semilla, compas: [4, 4], armadura: 0, modo: 'mayor', tempo: 60, compases: comps, claves: manos === 'i' ? { 2: 'F' } : manos === 'd' ? { 1: 'G' } : { 1: 'G', 2: 'F' }, voces, params: { niveles: n, manos } };
}

/* ---------- alumno simulado: toca un ejercicio y devuelve lo que daría aTempo ---------- */
function tocar(ej, alumno, a) {
  const rasgos = lc.rasgos(ej), tol = 150, notas = [], extras = [];
  const humor = alumno === 'erratico' ? a() : 0;
  lc.notasDe(ej).forEach((x, i) => {
    const ids = rasgos[i];
    let pFalla = .004, pTarde = .01, pMala = .002;
    if (alumno === 'fa' && x.mano === 'i') { pFalla = .3; pMala = .12; pTarde = .2; }
    if (alumno === 'ritmo' && ids.some(id => ['rit.corchea', 'rit.puntillo', 'rit.silencio', 'rit.semicorchea'].includes(id))) { pTarde = .7; pFalla = .1; }
    if (alumno === 'erratico') { pFalla = humor * .6; pTarde = humor * .5; pMala = humor * .3; }
    const dt = a() < pFalla ? null : (a() < pTarde ? 260 : Math.round((a() - .5) * 80));
    notas.push({ q: x.q / lc.Q, midi: x.midi, mano: x.mano, dt });
    if (a() < pMala) extras.push({ q: x.q / lc.Q, midi: x.midi + 1 });
  });
  return { notas, extras, tolerancia: tol, completo: true, paradas: alumno === 'erratico' && humor > .7 ? 2 : 0 };
}

/* ---------- el comentario no puede afirmar nada que no pasó ---------- */
function verificar(ej, res, ev, quien) {
  const t = ev.comentario.texto, k = ev.comentario.claves, tol = res.tolerancia;
  const son = res.notas.filter(n => n.dt !== null), aT = son.filter(n => Math.abs(n.dt) <= tol);
  const di = m => ok(false, quien + ': «' + t + '» ' + m);
  ok(t.length > 0 && t.split(/(?<=\.) (?=[A-ZÁÉÍÓÚ])/).length <= 2, quien + ': largo del comentario «' + t + '»');
  k.forEach(c => {
    if (c === 'limpio' && !(son.length === res.notas.length && aT.length === son.length && !res.extras.length && !res.paradas)) di('no fue limpio');
    if (c === 'muy-bien' && !(son.length / res.notas.length >= .9 && !res.paradas)) di('no fue muy bien');
    if ((c === 'pulso-firme' || c === 'pulso-tras-error') && !(!res.paradas && aT.length / son.length >= .85)) di('el pulso no fue firme');
    if (c === 'pulso-tras-error' && !(res.extras.length || son.length < res.notas.length)) di('no hubo error');
    if (/nota incorrecta/.test(t) && !res.extras.length) di('no hubo nota incorrecta');
    if (c === 'paradas' && !res.paradas) di('no hubo paradas');
    if (c.startsWith('foco:')) {
      const h = ev.porHabilidad[c.slice(5)];
      if (!h || h.total - h.bien + h.tarde < 2) di('esa habilidad no falló');
    }
    if (c.startsWith('compas:')) {
      const m = +c.slice(7) - 1, fall = q => Math.floor(q / (lc.largoCompas(ej.compas) / lc.Q) + 1e-6) === m;
      if (res.notas.filter(n => n.dt === null && fall(n.q)).length + res.extras.filter(x => fall(x.q)).length < 2) di('ese compás no falló');
    }
    if (c === 'sin-notas' && (son.length || res.extras.length)) di('sí tocó');
  });
}

/* ---------- casos sueltos ---------- */
const N = o => Object.assign(Object.fromEntries('melodia ritmo sol fa coordinacion independencia armonia extension desplazamientos densidad largo tecnica visual'.split(' ').map(d => [d, 1])), o);
const fija = { version: 1, semilla: 7, compas: [4, 4], armadura: 0, compases: 2, claves: { 2: 'F' }, params: { manos: 'i', niveles: N({}) },
  voces: [{ pent: 2, mano: 'i', compases: [[{ d: 12, n: ['C3'] }, { d: 12, n: ['D3'] }, { d: 12, n: ['E3'] }, { d: 12, n: ['C3'] }], [{ d: 12, n: ['E3'] }, { d: 12, n: ['G3'] }, { d: 12, n: ['E3'] }, { d: 12, n: ['C3'] }]] }] };
const tocarFija = (f, extra = {}) => Object.assign({ tolerancia: 150, completo: true, paradas: 0, extras: [], notas: lc.notasDe(fija).map((n, i) => ({ q: n.q / 12, midi: n.midi, mano: n.mano, dt: f(i) })) }, extra);
{
  const r = lc.rasgos(fija);
  ok(r[1].includes('int.2@fa') && r[3].includes('int.3@fa') && r[2].includes('patron.escala') && r[0].includes('fa.centro') && r[0].includes('rit.basico'), 'rasgos básicos');
  let res = tocarFija(() => null), ev = lc.evaluar(fija, res);
  ok(!ev.resumen.tocado && !Object.keys(ev.porHabilidad).length && !ev.dificil && ev.comentario.claves[0] === 'sin-notas', 'no tocar nada no cuenta');
  ok(lc.perfil.desde([{ fecha: 0, lc: lc.perfil.registro(fija, ev) }], 0).intentos === 0, 'sin notas fuera del perfil');
  res = tocarFija(() => 10); ev = lc.evaluar(fija, res); verificar(fija, res, ev, 'limpio'); ok(ev.comentario.claves[0] === 'limpio', 'limpio: ' + ev.comentario.texto);
  let p = lc.perfil.desde([{ fecha: 0, lc: lc.perfil.registro(fija, ev) }], 0);
  ok(Object.values(p.habilidades).every(h => h.estado === 'nueva' && !h.debil), 'un solo ejercicio no decide');
  res = tocarFija(i => i === 2 ? null : 10, { extras: [{ q: 2, midi: 53 }] }); ev = lc.evaluar(fija, res); verificar(fija, res, ev, 'una mala');
  ok(ev.comentario.claves.includes('pulso-tras-error') && ev.resumen.recuperaciones === 1, 'recuperación: ' + ev.comentario.texto);
  res = tocarFija(i => i === 4 || i === 6 ? null : 10); ev = lc.evaluar(fija, res); verificar(fija, res, ev, 'compás 2');
  ok(/segundo compás|terceras en la izquierda/.test(ev.comentario.texto), 'dice dónde: ' + ev.comentario.texto);
  res = tocarFija(i => i === 3 || i === 5 || i === 7 ? null : 10); ev = lc.evaluar(fija, res); verificar(fija, res, ev, 'terceras');
  ok(ev.comentario.claves.includes('foco:int.3@fa'), 'foco terceras izquierda: ' + ev.comentario.texto);
  const e = lc.elegir({ intentos: [{ fecha: 0, lc: lc.perfil.registro(fija, ev) }], semilla: 1, ahora: 1000 });
  ok(e.foco !== null || e.manos === 'd', 'refuerzo sin izquierda abierta');
  res = tocarFija(i => i < 3 ? 10 : null, { completo: false }); ev = lc.evaluar(fija, res); ok(ev.resumen.notas === 3, 'abandonar no castiga lo no alcanzado');
  const v = lc.elegir({ intentos: [], semilla: 3, ahora: 0 });
  ok(v.manos === 'd' && Object.values(v.niveles).every(x => x === 1), 'empieza en lo más básico');
  ok(lc.elegir({ intentos: [], semilla: 3, ahora: 0, ajustes: { manos: 'juntas', tempo: 72 } }).tempo === 72, 'ajustes manuales');
  ok(lc.elegir({ intentos: [], semilla: 3, ahora: 0, ajustes: { masDificil: 2 } }).niveles.melodia === 3, 'más difícil');
  lc.NIVELES = { melodia: { max: 2 } };
  ok(lc.elegir({ intentos: [], semilla: 3, ahora: 0, ajustes: { masDificil: 5 } }).niveles.melodia === 2, 'acota a NIVELES.max');
  delete lc.NIVELES;
}

/* ---------- cientos de ejercicios ---------- */
const DIA = 86400000;
function simular(quien, cuantos, gen, opciones = {}) {
  const a = lc.azar(quien.length * 977 + 5), intentos = [], pedidos = [];
  let ahora = Date.parse('2026-01-01');
  for (let k = 0; k < cuantos; k++) {
    ahora += k && k % 20 === 0 ? DIA : 60000;
    if (k === opciones.pausa) ahora += 20 * DIA;
    const antes = lc.estadoPistas(intentos);
    const p = lc.elegir({ intentos, semilla: 11, ahora });
    const ej = gen(p);
    if (gen !== falso) {
      const ef = lc.efectiva(p);
      ok(ef.manos === p.manos && Object.keys(p.niveles).every(d => ef.niveles[d] === p.niveles[d]), quien + ' #' + k + ': el generador cumple lo pedido sin tocarlo (' + p.foco + ' ' + p.manos + ')');
    }
    ej.params = p;
    const res = tocar(ej, quien, a), ev = lc.evaluar(ej, res);
    if (gen === falso || opciones.verificar) verificar(ej, res, ev, quien + ' #' + k);
    intentos.push({ fecha: new Date(ahora).toISOString(), lc: lc.perfil.registro(ej, ev) });
    pedidos.push({ p, antes, ev });
  }
  return { intentos, pedidos, estado: lc.estadoPistas(intentos), perfil: lc.perfil.desde(intentos, ahora) };
}
const suma = n => Object.values(n).reduce((s, v) => s + v - 1, 0);
const R = {};
['bueno', 'fa', 'ritmo', 'erratico'].forEach(q => {
  const s = R[q] = simular(q, 320, falso, { pausa: 250 });
  ok(new Set(s.pedidos.map(x => x.p.semilla)).size === 320, q + ': semillas sin repetir');
  s.pedidos.forEach((x, k) => {
    // una sola dimensión sube sobre lo sabido de esa pista
    const sube = Object.keys(x.p.niveles).filter(d => d !== 'largo' && x.p.niveles[d] > x.antes[x.p.manos].niveles[d]); // el largo va aparte (renglones)
    ok(x.p.niveles.largo <= 4, q + ' #' + k + ': como mucho cuatro renglones');
    ok(sube.length <= 1 && sube.every(d => x.p.niveles[d] === x.antes[x.p.manos].niveles[d] + 1), q + ' #' + k + ': sube de a una (' + sube + ')');
  });
  const cuenta = {}; s.pedidos.forEach(x => { cuenta[x.p.manos] = (cuenta[x.p.manos] || 0) + 1; });
  console.log('\n== ' + q + ' · manos ' + JSON.stringify(cuenta) + ' · carácter ' + new Set(s.pedidos.map(x => x.p.caracter)).size);
  ['d', 'i', 'alternas', 'juntas'].forEach(p => console.log('  ' + p.padEnd(9) + Object.entries(s.estado[p].niveles).filter(([, v]) => v > 1).map(([d, v]) => d + ' ' + v).join(', ')));
  console.log('  focos: ' + [...new Set(s.pedidos.map(x => x.p.foco).filter(Boolean))].slice(0, 12).join(' '));
  if (VER) s.pedidos.slice(0, 25).forEach((x, k) => console.log('  ' + k + ' [' + x.p.manos + ' ' + suma(x.p.niveles) + ' t' + x.p.tempo + '] ' + x.p.razon + ' → ' + x.ev.comentario.texto));
});
const b = R.bueno, B = b.estado;
ok(B.abiertas.length === 4, 'bueno abre las cuatro pistas');
ok(B.d.niveles.melodia >= 5 && B.d.niveles.ritmo >= 5 && B.i.niveles.melodia >= 5, 'bueno sube');
const primero = m => b.pedidos.findIndex(x => m(x.p));
console.log('\nbueno: melodía 2 en #' + primero(p => p.niveles.melodia >= 2) + ', izquierda #' + primero(p => p.manos === 'i') + ', alternas #' + primero(p => p.manos === 'alternas') + ', juntas #' + primero(p => p.manos === 'juntas'));
ok(primero(p => p.niveles.melodia >= 2) <= 6 && primero(p => p.manos === 'juntas') <= 60, 'buen ritmo de avance');
ok(primero(p => p.manos === 'i') >= 1 && primero(p => p.manos === 'alternas') > primero(p => p.manos === 'i') && primero(p => p.manos === 'juntas') > primero(p => p.manos === 'alternas'), 'sin saltarse etapas');
ok(suma(R.fa.estado.i.niveles) < suma(R.fa.estado.d.niveles) / 2, 'débil en fa: la izquierda va más abajo');
ok(R.fa.pedidos.some(x => x.p.foco && /fa/.test(x.p.foco) && x.p.manos === 'i'), 'débil en fa: aísla la izquierda');
const rd = R.ritmo.estado.d.niveles, ri = R.ritmo.estado.i.niveles;
// cada día dos hojas solo confirman lo ganado: con el mismo número de hojas se llega un escalón menos
ok(rd.ritmo <= 3 && ri.ritmo <= 3 && rd.melodia > rd.ritmo && ri.melodia >= 4, 'débil en ritmo: el ritmo se queda abajo y lo demás sigue');
ok(R.ritmo.pedidos.some(x => /^rit\./.test(x.p.foco || '')), 'débil en ritmo: aísla');
ok(R.ritmo.pedidos.some(x => /bajando/.test(x.p.razon)), 'baja otra variable');
ok(suma(R.erratico.estado.d.niveles) < suma(B.d.niveles) / 2, 'errático no sube como el bueno');
ok(b.pedidos.slice(250).some(x => /^Repaso/.test(x.p.razon)), 'tras 20 días, repasa');

/* ---------- con el generador real, si ya está ---------- */
if (['niveles', 'generar'].every(f => fs.existsSync(path.join(dir, f + '.js')))) {
  delete lc.NIVELES;
  require(path.join(dir, 'niveles.js')); require(path.join(dir, 'generar.js'));
  ['bueno', 'fa', 'ritmo', 'erratico'].forEach(q => {
    try {
      const s = simular(q, 200, p => lc.generar(p), { verificar: true });
      console.log('real ' + q + ':'); ['d', 'i', 'alternas', 'juntas'].forEach(p => console.log('  ' + p.padEnd(9) + Object.entries(s.estado[p].niveles).filter(([, v]) => v > 1).map(([d, v]) => d + ' ' + v).join(', ')));
      const c = {}; s.pedidos.forEach(x => { x.ev.comentario.claves.forEach(k => { c[k.split(':')[0]] = (c[k.split(':')[0]] || 0) + 1; }); }); console.log('  comentarios ' + JSON.stringify(c));
    } catch (e) { ok(false, 'generador real (' + q + '): ' + e.stack.split('\n').slice(0, 4).join(' | ')); }
  });
} else console.log('\n(el generador real todavía no está completo: solo el falso)');

console.log('\n' + (fallos ? fallos + ' FALLAS de ' : 'Todo bien: ') + hechas + ' comprobaciones');
process.exit(fallos ? 1 : 0);
