'use strict';
// =====================================================================
//  MOTOR DE PASOS: espera · a tu ritmo · a tempo, y las respuestas de §0.4 del guion
// =====================================================================
const fondo = p => { Promise.resolve(p).catch(e => { if (e !== CANCELA) console.error(e); }); };
const S_ = () => (C.clase ? C.clase.nino : 'sarah');
const sfx = () => (S_() === 'david' ? 'd' : 's');
const reg = () => (C.clase ? C.clase.reg : {});
function ES(o) {
  o = o || {}; { const pr = document.getElementById('premio'); if (pr) pr.remove(); } /* la tarjeta del cierre nunca se queda abierta si se salta o se reinicia el momento */
  V.fondo(o.fondo); Object.keys(V.pj).forEach(k => { if (!['bach', 'tic', 'ticp'].includes(k)) V.pj[k].style.opacity = 0; });
  if (o.kb === false) V.kb.mostrar(false); else if (o.kb) V.kb.mostrar(true, o.kb === true ? {} : o.kb);
  V.kb.limpiar(); V.kb.poner([], 'dor'); V.kb.dedos(null);
  V.tira(o.tira != null ? o.tira : V.est.tira);
  V.bach.apply(null, o.bach || [null]);
  if (o.tic) V.tic.apply(null, o.tic); else V.tic(null);
  V.palabras(o.pal != null ? o.pal : null);
  V.partitura(o.part || null, o.partPos);
  V.est.cartelaArriba = false; V.hoja(null); V.chips(null); V.cartelaOculta(); V.aviso(null); V.controles(null); V.sentarse(false); V.est.bachGuard = null;
  V.pulso.act = false; V.subtitulo(null); V.est.duo = false; ['respira', 'guia-vista', 'postura-vista'].forEach(i => { const x = document.getElementById(i); if (x) x.remove(); });
}
// ---------- notas esperadas ----------
const DO_ = { pc: 0 };
const acepta = (e, n) => typeof e === 'number' ? e === n : Array.isArray(e) ? e.includes(n) : typeof e === 'function' ? e(n) : (n % 12 === e.pc && n >= (e.lo != null ? e.lo : 0) && n <= (e.hi != null ? e.hi : 127));
const primera = e => e && e.hint != null ? e.hint : typeof e === 'number' ? e : Array.isArray(e) ? e[0] : typeof e === 'function' ? 60 : e.pc + 12 * Math.ceil(((e.lo != null ? e.lo : 60) - e.pc) / 12);
// lo pedido, en el idioma del registro: MIDI o «cualquier:DO»
const pedidaDe = e => typeof e === 'number' ? e : e && e.pc != null ? 'cualquier:' + NOMBRE[e.pc] : primera(e);
const ejId = c => String(c.tag || (C.clase && C.clase.momento) || 'ejercicio').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const todas = e => typeof e === 'number' ? [e] : Array.isArray(e) ? e : typeof e === 'function' ? [] : (() => { const r = []; for (let n = e.lo != null ? e.lo : 36; n <= (e.hi != null ? e.hi : 96); n++) if (n % 12 === e.pc) r.push(n); return r; })();
const necesita = (total, u) => Math.max(1, Math.round((u == null ? .8 : u) * total));
// ---------- sonidos de Bach (clave) y de Tic ----------
async function clave(notas, op) {
  op = op || {}; const b = 60 / (op.bpm || 60); let t = T.vt + .15;
  if (op.tic) { for (let k = 0; k < 2; k++) T.enAudio(t + k * b, at => A.tic(k === 0, at)); t += 2 * b; } // la demostración va a tempo: dos clics de Tic y luego las notas, un clic por nota
  notas.forEach((n, i) => { const tt = t + i * b * (op.paso || 1); if (n == null || n === 'p') { /* silencio: el puño en pantalla, sin sonido */ if (op.tic) T.enAudio(tt, at => A.tic(false, at)); T.en(tt - T.vt, () => { V.kb.pista([]); Puno.ver(true); }); T.en(tt - T.vt + b * .85, () => Puno.ver(false)); return; } T.enAudio(tt, at => A.clave(n, at, b * .9, .85)); if (op.tic) T.enAudio(tt, at => A.tic(false, at)); T.en(tt - T.vt, () => { if (op.brillo !== false) V.kb.pista([n], true); V.palabras && op.pal && V.palabras(op.pal, i); }); });
  await dormir(t + notas.length * b * (op.paso || 1) - T.vt);
  if (op.brillo !== false && !op.dejar) V.kb.pista([]);
}
// canto de Bach (no hay audio de canto todavía: bocadillo + las notas reales en el clave)
async function canto(id, notas, op) {
  op = op || {}; const bpm = op.bpm || 60, b = 60 / bpm; lg('canto', { id });
  C.frases = C.frases || []; C.frases.push(id);
  const pos = op.pos || [320, 92]; V.cartela('bach', Voz.txtOtros[id] || Voz.txt[id], { canto: true, pos });
  V.habla(true); const t0 = T.vt + .25; let t = t0;
  notas.forEach(([n, d], i) => { const tt = t; T.enAudio(tt, at => { A.clave(n + (op.oct || 0), at, d * b * .95, op.vol || .85); if (op.tic) A.tic(i % 4 === 0, at); }); T.en(tt - T.vt, () => { if (op.alNota) op.alNota(i, n); }); t += d * b; });
  await dormir(t - T.vt + .2); V.habla(false); V.cartelaOculta(); V.kb.pista([]);
}
const ticHola = () => { A.hola(); lg('tic-pito', { que: 'hola' }); };
// cuerpo: palmas con Tic, el péndulo se mueve con el pulso
async function pulso(bpm, n, op) {
  op = op || {}; const b = 60 / bpm, t0 = T.vt + .3; V.pulso.t0 = t0; V.pulso.b = b; V.pulso.act = true; lg('pulso', { bpm, n });
  for (let k = 0; k < n; k++) T.enAudio(t0 + k * b, at => { A.tic(k % 4 === 0, at); if (op.palmas !== false) A.palma(at + .004, .35); });
  await dormir(t0 + n * b - T.vt + .1); V.pulso.act = false;
}
// ---------- teclas de control: pluma = sigamos (la más aguda), flecha = otra vez (la más grave) ----------
async function control(o) {
  o = o || {}; V.controles({ pluma: true, flecha: !!o.grave }); C.arr.control = o.grave ? ['aguda', 'grave'] : ['aguda']; C.arr.esperando = [G.d.calib.hi];
  C.arr.guiaMin = o.min || 0; const t0 = T.vt; let ultimo = T.vt, hecho = false, wrong = 0;
  Quieto.poner(o.quieto || [[60, 2], [180, 3]]);
  const p = M.espera(fin => { Esc.control = { fin: v => { hecho = true; fin(v); }, grave: !!o.grave, otra: e => { ultimo = T.vt - 9; } }; });
  const esp = o.cada || 15; let wrongAt = null; Esc.control.otra = e => { wrongAt = T.vt; };
  if (o.pre) fondo((async () => { let k = 0; while (!hecho) { await bach(o.pre, { pausa: .1 }); if (hecho) break; const w0 = T.vt; wrongAt = null; while (!hecho && T.vt - w0 < esp - 1e-6 && !(wrongAt != null && T.vt - wrongAt >= 6)) await dormir(.5); if (hecho) break; k++; if (k === 1 && o.aviso) V.aviso(o.aviso); } })());
  const r = await p; Quieto.parar(); V.controles(null); V.aviso(null); C.arr.control = null; Voz.parar(); lg('control', { r, tras: +(T.vt - t0).toFixed(1) });
  return r;
}
// ---------- las respuestas de §0.4 ----------
async function aporreo() {
  C.cnt.aporreos = (C.cnt.aporreos || 0) + 1; const k = C.cnt.aporreos; lg('aporreo', { n: k }); (reg().aporreos = reg().aporreos || []).push({ k, momento: C.clase && C.clase.idx, paso: C.arr.paso });
  Voz.parar(); V.pulso.act = false; A.silencio(); Esc.limpiar(); V.kb.pista([]); const guard = V.est.bach; V.bach('rodillas', 'm', guard ? guard.lado : 'der');
  for (let w = 0; w < 15 && C.manos && C.manos.ult != null && T.vt - C.manos.ult < 1.2; w++) await dormir(.2); // deja que termine de golpear antes de hablar
  await bach('b-gen-016'); await dormir(2); await bach('b-gen-017');
  if (k >= 2 && !C.clase.cuerpoHecho) { C.clase.cuerpoHecho = true; await bach('b-gen-018'); V.tic('posado', POS_TIC[0], POS_TIC[1], POS_TIC[2]); V.palabras('palmas con Tic'); await bach('b-c1-011'); await pulso(60, 30); V.palabras(null); V.tic(null); await bach('b-gen-009'); } // «mover el cuerpo» dice qué hacer (palmas con Tic) y, al volver, «Aquí íbamos. Sigamos.»
  if (k >= 3 && C.clase && !C.clase.salidaAporreo) { // el 3.er aporreo: sin castigo; Bach lo invita a escuchar a Mozart y cierra con «mañana seguimos»
    C.clase.salidaAporreo = true; Esc.limpiar(); lg('aporreo-salida', { k }); await bach('b-gen-019'); await escucharMozart(); await bach('b-gen-026'); { const kk = G.d.ninos[C.clase.nino]; if (kk) { kk.cierreAmable = Dia.hoy(); G.guardar(); } } try { Grab.fin(); } catch (e) { } C.accion = 'terminar'; throw CANCELA;
  }
  if (guard) V.bach(guard.pose, guard.tam, guard.lado); Esc.limpiar();
}
async function otraCosa() {
  C.cnt.otras = (C.cnt.otras || 0) + 1; lg('otra-cosa', { n: C.cnt.otras }); Esc.limpiar(); A.silencio(); await bach(C.cnt.otras >= 2 ? 'b-gen-020' : 'b-gen-019'); Esc.limpiar();
}
// detecta aporreo: dos notas a menos de 0,1 s, o muchas sin pulso
function aporreando(ev) {
  const r = Esc.recientes; r.push(ev.tv); while (r.length && ev.tv - r[0] > 1.5) r.shift();
  return (r.length >= 3 && r[r.length - 1] - r[r.length - 3] < .25) || r.length >= 8;
}
// ---------- un ejercicio ----------
function palabrasDe(c, i) { if (!c.pal) return; if (Array.isArray(c.pal)) V.palabras(c.pal, i); else V.palabras(c.pal); }
function pistaDe(c, pista, i) {
  if (pista === 'ninguna' || (c.diag)) { V.kb.pista([]); return; }
  const n = c.notas[i]; const lista = c.pistaFn ? c.pistaFn(i) : (typeof n === 'object' && !Array.isArray(n) && typeof n !== 'function' ? [primera(n)] : [primera(n)]);
  V.kb.pista(lista, pista === 'sigue');
}
// la frase de Bach con su audio si ya existe; si no, el texto en pantalla (los audios nuevos aún por bajar)
async function bachOTexto(id) { if (Voz.dur[id]) return bach(id); const tx = Voz.txt[id]; if (!tx) return; V.subtitulo(tx); V.habla(true); await dormir(2.4 + tx.length * .06); V.habla(false); V.subtitulo(null); }
// la instrucción escrita de cada ejercicio (verbo, qué notas y cuántas veces), grande y abajo, junto al teclado
function instruccion(c, modo) {
  const N = c.notas.length, pal = c.pal, igual = typeof pal === 'string' || (Array.isArray(pal) && pal.every(x => x === pal[0]));
  const que = Array.isArray(pal) && !igual ? pal.join(' · ') : (Array.isArray(pal) ? pal[0] : (pal || 'las teclas que brillan'));
  const cuanto = igual && N > 1 ? que + ' ' + N + ' veces' : que;
  if (modo === 'tempo') return 'Espera la cuenta de Tic y toca: ' + cuanto + ', con cada clic';
  if (modo === 'ritmo') return 'Toca ' + cuanto + ', una tras otra, parejitas, a tu ritmo';
  return 'Toca ' + cuanto + ': la tecla que brilla, y espera a que brille la siguiente';
}
async function ej(c) {
  c.modo = c.modo || 'espera'; c.bpm = c.bpm || 60; const N = c.notas.length, R = { tag: c.tag || '', modo: c.modo, total: N, aciertos: 0, fallos: 0, ok: false, intentos: 0, fuera: 0, demos: 0, tic: 0 };
  if (c.partitura_viva) { Part.est = {}; Part.dibujar(); }
  C.arr.paso = c.tag; let modo = c.modo, bpm = c.bpm, pista = c.pista || 'sigue', max = c.diag ? 1 : 4; /* hasta 4 intentos con ayuda amable; si aún no sale, salida amable y se sigue */
  C.arr.fuerza = c.fuerza || null; C.arr.esperando = c.notas.map(primera); C.arr.serial = (C.arr.serial || 0) + 1; C.arr.modo = modo; C.arr.diag = !!c.diag;
  for (let k = 1; k <= max; k++) {
    R.intentos = k; let r; if (!c.diag && !c.sinInstr && c.avisoOctava) { bach('b-oct-001'); } if (!c.diag && !c.sinInstr) V.aviso(c.avisoOctava ? 'Toca la tecla que brilla: es la misma nota, pero en la octava de la clase. Espera la cuenta de Tic.' : instruccion(c, modo)); Esc.cola.length = 0; // lo tocado mientras Bach hablaba no cuenta
    /* registro de notas: una fila por intento */
    const reg_ = R.fila = Registro.abrir({ ej: ejId(c), tipo: modo === 'tempo' ? 'pulso' : 'melodia', hab: ejId(c), intento: k, guia: c.part ? 'partitura' : pista === 'ninguna' ? 'voz' : 'tecla' });
    if (k > 1) reg_.ayuda(1);
    try { for (;;) { r = modo === 'tempo' ? await rondaTempo(c, bpm, k, R) : await rondaEspera(c, modo === 'ritmo', pista, k, R); if (!r.reinicia) break; } reg_.cerrar('completo'); }
    finally { reg_.cerrar('cortado'); }
    R.aciertos = r.aciertos; R.ok = r.ok; R.tiempos = r.tiempos; R.fallos += r.fallos; R.fuerzaMala = r.fuerzaMala;
    if (!r.noEntra && !c.diag) { if (Array.isArray(c.pal) && c.pal.length === N) V.palabras(c.pal); await dormir(1.3); } // deja sonar la última nota y que el niño reaccione (con el resultado nota por nota a la vista) antes de que Bach hable
    if (r.noEntra && !c.diag) { modo = 'espera'; C.arr.modo = modo; await bach('b-c1-017'); continue; }
    if (r.ok || c.diag) break;
    if (k === max) { await bachOTexto('b-gen-041'); break; }
    if (k < max) { if (modo === 'tempo' && r.octava && r.octava >= r.fallos - (r.fuera || 0)) { /* solo falló de octava: no se frena el tempo; se avisa dónde tocar */ c.avisoOctava = true; } else if (modo === 'tempo') { bpm = Math.max(48, Math.round(bpm * .85)); if (k === 1) await bach('b-c1-034'); else await bachOTexto('b-gen-040'); } else { pista = 'sigue'; if (k >= 2 || c.pal) await bachOTexto('b-gen-040'); } if (c.fuerza && r.fuerzaMala) await bach(c.fuerza.max && c.fuerza.max <= 60 ? 'b-c1-033' : 'b-c1-031'); }
  }
  V.kb.pista([]); C.arr.esperando = []; C.arr.fuerza = null; Quieto.parar(); V.aviso(null); if (c.diag) await dormir(1.3); // el niño reacciona antes de que Bach hable
  // elogio solo con voz y solo si tocó (pedido de Daniel): sin pito ni «¡Muy bien!»; cada 4.º logro, Bach dice «¡Bravo! Lo lograste.»
  if (R.ok && !c.diag && !c.sinFiesta) { C.cnt.logros = (C.cnt.logros || 0) + 1; if (C.cnt.logros % 4 === 3) await bach('b-gen-037'); else await dormir(.8); }
  (reg().medido = reg().medido || []).push({ tag: R.tag, modo: R.modo, ok: R.ok, aciertos: R.aciertos, total: R.total, intentos: R.intentos, fallos: R.fallos, demos: R.demos });
  lg('ej', R); C.cnt.demos = (C.cnt.demos || 0) + R.demos; C.cnt.tic = (C.cnt.tic || 0) + R.tic;
  return R;
}
async function rondaEspera(c, ritmo, pista, intento, R0) {
  const N = c.notas.length, R = { aciertos: 0, fallos: 0, ok: false }, tiempos = [], fz = [], falloNota = new Array(N).fill(0), otras = [];
  let i = 0, espT = 0, fallosPaso = 0; C.arr.serial = (C.arr.serial || 0) + 1; C.arr.idx = 0; V.marcas(N);
  Quieto.poner(c.quieto || [[20, 1], [60, 2], [180, 3]]);
  const mostrar = () => { C.arr.idx = i; if (i < N) { pistaDe(c, pista, i); palabrasDe(c, i); } };
  const reinicia = () => { i = 0; tiempos.length = 0; fz.length = 0; fallosPaso = 0; falloNota.fill(0); R.aciertos = 0; Esc.recientes = []; };
  mostrar();
  while (i < N) {
    const ev = await Esc.sig(c.diag ? (c.espMax || 8) : 4);
    if (!ev) { // duda: 4 s brilla; 8 s se canta la nota; no cuenta como error
      espT += 4; if (c.diag) { break; }
      if (espT === 4) { if (c.ayuda4) V.kb.pista(c.ayuda4(i), true); else pistaDe(c, 'sigue', i); lg('duda', { paso: c.tag, nivel: 4 }); }
      else if (espT === 8 || (espT > 8 && espT % 8 === 0)) { if (c.ayuda8) V.kb.pista(c.ayuda8(i), true); lg('duda', { paso: c.tag, nivel: 8 }); (R0 || {}).dudas = ((R0 || {}).dudas || 0) + 1; await canto('c-02', [[primera(c.notas[i]) - 12, 1]], { alNota: (j, n) => V.kb.pista([primera(c.notas[i])], true) }); }
      continue;
    }
    espT = 0;
    if (aporreando(ev)) { R0.fila.aporreo(); await aporreo(); reinicia(); mostrar(); continue; }
    R0.fila.nota(pedidaDe(c.notas[i]), ev.n, { ok: acepta(c.notas[i], ev.n), fuerza: ev.fuente === 'midi' || ev.fuente === 'simulado' ? ev.fuerza : null, luz: (C.arr.brillan || []).includes(ev.n) });
    if (acepta(c.notas[i], ev.n)) {
      R.aciertos++; tiempos.push(ev.t); fz.push(ev.fuerza); fallosPaso = 0; otras.length = 0; if (!c.diag) V.marca(i, falloNota[i] > 0 ? 'mal' : 'ok');
      if (c.dorar) V.kb.dorar(ev.n);
      if (c.partitura_viva && !c.diag) Part.avanza(i, falloNota[i] > 0 ? 'mal' : 'ok'); // la nota se enciende en el pentagrama al tocarla
      if (ritmo) T.enAudio(T.vt + .15, at => A.tic(false, at));
      i++; mostrar();
    } else if (c.diag) { R.fallos++; i++; }
    else {
      otras.push(ev.tv); while (otras.length && ev.tv - otras[0] > 3) otras.shift();
      if (otras.length >= 6) { await otraCosa(); otras.length = 0; Esc.recientes = []; mostrar(); continue; }
      fallosPaso++; falloNota[i]++; R.fallos++; V.marca(i, 'mal'); C.cnt.fallos = (C.cnt.fallos || 0) + 1; lg('error', { paso: c.tag, nota: ev.n, esperada: primera(c.notas[i]) }); if (!c.diag && ev.n % 12 === primera(c.notas[i]) % 12) V.aviso('¡Casi! Esa nota es la correcta, pero en otra octava. Toca la que brilla en el teclado.');
      V.kb.mal(ev.n); const correcta = primera(c.notas[i]); if (c.ayuda4 && pista === 'ninguna') { await dormir(.1); } V.kb.pista(c.ayuda4 && pista === 'ninguna' ? c.ayuda4(i) : [correcta], true);
      await dormir(.3); T.enAudio(T.vt + .02, at => A.suave(correcta, at));
      if (fallosPaso === 3) { R0.fila.ayuda(2); R.demos++; await bach('b-gen-024'); V.habla(true); await clave(c.notas.map(primera).slice(0, 6), { bpm: c.bpm || 60, dejar: false, tic: true }); V.habla(false); mostrar(); }
      else if (fallosPaso === 5) { R0.fila.ayuda(2); R.tic++; await bach('b-gen-025'); V.tic('vuela'); await pulso(60, 2, { palmas: false }); A.pito([primera(c.notas[i]) + 24, primera(c.notas[i]) + 24]); await dormir(.5); V.tic('posado'); mostrar(); }
      else if (fallosPaso >= 8) { R0.fila.omitida(pedidaDe(c.notas[i])); i++; fallosPaso = 0; mostrar(); }
    }
  }
  // «a tu ritmo»: cada espacio entre notas parejo (±20 % / ±25 % del promedio)
  if (ritmo && N > 1) { const g = []; for (let k = 1; k < tiempos.length; k++) g.push(tiempos[k] - tiempos[k - 1]); const pr = g.reduce((a, b) => a + b, 0) / g.length, tol = c.parejo || .2; const ok = g.filter(x => Math.abs(x - pr) <= tol * pr).length; R.ok = ok >= necesita(g.length, c.umbral); R.parejos = ok + '/' + g.length; R.promedio = +pr.toFixed(2); }
  else { const limpias = falloNota.filter(x => x === 0).length; R.ok = c.diag ? true : limpias >= necesita(N, c.umbral); }
  R.tiempos = tiempos;
  if (c.fuerza && !c.diag) { const mal = fz.filter(f => (c.fuerza.max != null && f > c.fuerza.max) || (c.fuerza.min != null && f < c.fuerza.min)).length; if (mal > fz.length / 2) { R.fuerzaMala = true; R.ok = false; } }
  if (c.diag && c.alFin) c.alFin(R, tiempos);
  Quieto.parar(); return R;
}
async function rondaTempo(c, bpm, intento, R0) {
  const marcaJ = (j, st) => { V.marca(j, st); if (c.part) Part.marca(j >> 1, j & 1, st); }; if (c.part) Part.est = {};
  const N = c.notas.length, b = 60 / bpm, tol = c.tol || .22, R = { aciertos: 0, fallos: 0, ok: false, fuera: 0 }, fz = [], t0 = T.vt + .6; const E = []; const hit = new Array(N).fill(false);
  V.pulso.t0 = t0; V.pulso.b = b; V.pulso.act = true; Esc.recientes = []; V.kb.pista([]); C.arr.idx = 0; V.marcas(N);
  for (let k = 0; k < 4; k++) { T.enAudio(t0 + k * b, at => A.cuenta(k + 1, at)); T.en(t0 + k * b - T.vt, () => V.palabras(['un', 'dos', 'tres', 'cuá'], k)); }
  for (let j = 0; j < N; j++) { E.push(t0 + (4 + j) * b); T.enAudio(E[j], at => A.tic(j === 0, at)); T.en(E[j] - T.vt - .55 * b, () => { if (!c.diag && c.pista !== 'ninguna') V.kb.pista([primera(c.notas[j])], false); if (c.pal) palabrasDe(c, j); else V.palabras(c.palTxt || null); }); }
  C.arr.pulsos = E.slice(); C.arr.serial = (C.arr.serial || 0) + 1; C.arr.modo = 'tempo'; C.arr.tempoB = b;
  if (c.part && Part.op && Part.visible) { // la partitura del ejercicio: una línea dorada avanza a tempo sobre las notas
    const paso = () => { if (!V.pulso.act || T.vt > E[N - 1] + b) { Part.ph = null; Part.dibujar(); return; } Part.ph = Math.max(-.45, (T.vt - E[0]) / b); Part.dibujar(); requestAnimationFrame(paso); }; paso();
  }
  const finT = E[N - 1] + Math.max(tol, .45 * b); let hayNotas = 0; const falloNota = [];
  for (;;) {
    const resto = finT - T.vt; if (resto <= 0) break; const ev = await Esc.sig(resto); if (!ev) break;
    if (aporreando(ev)) { R0.fila.aporreo(); await aporreo(); V.pulso.act = false; R.reinicia = true; return R; }
    hayNotas++; let j = 0, mejor = 1e9; for (let k = 0; k < N; k++) { if (hit[k]) continue; const d = Math.abs(ev.t - E[k]); if (d < mejor) { mejor = d; j = k; } }
    { const lejos = mejor === 1e9 || mejor > tol; R0.fila.nota(lejos ? null : pedidaDe(c.notas[j]), ev.n, { ok: !lejos && acepta(c.notas[j], ev.n), desfase: lejos ? null : (ev.t - E[j]) * 1000, avanza: true, fuerza: ev.fuente === 'midi' || ev.fuente === 'simulado' ? ev.fuerza : null, luz: (C.arr.brillan || []).includes(ev.n) }); }
    if (mejor === 1e9 || mejor > tol) { R.fuera++; R.fallos++; if (!c.diag) { lg('fuera-de-tiempo', { dt: +(ev.t - E[j]).toFixed(2) }); marcaJ(j, 'mal'); } continue; }
    if (acepta(c.notas[j], ev.n)) { hit[j] = true; (R.tiempos = R.tiempos || []).push(ev.t); R.aciertos++; fz.push(ev.fuerza); V.kb.pista([]); if (!c.diag) marcaJ(j, 'ok'); }
    else { R.fallos++; lg('error', { paso: c.tag, nota: ev.n, esperada: primera(c.notas[j]) }); if (ev.n % 12 === primera(c.notas[j]) % 12) { R.octava = (R.octava || 0) + 1; if (!c.diag) { V.aviso('¡Casi! Esa nota es la correcta, pero en otra octava. Toca la que brilla en el teclado.'); if (!R.octVoz) { R.octVoz = 1; bach('b-oct-002'); } } } if (!c.diag) { marcaJ(j, 'mal'); V.kb.mal(ev.n); V.kb.pista([primera(c.notas[j])], true); T.enAudio(T.vt + .25, at => A.suave(primera(c.notas[j]), at)); } }
  }
  V.pulso.act = false; V.kb.pista([]); V.palabras(null); R.tiempos = R.tiempos || []; for (let k = 0; k < N; k++) if (!hit[k]) R0.fila.omitida(pedidaDe(c.notas[k]));
  if (!hayNotas) { R.noEntra = true; if (c.diag) { await bach('b-c1-005'); } return R; }
  R.ok = R.aciertos >= necesita(N, c.umbralT || .75);
  if (c.fuerza) { const mal = fz.filter(f => (c.fuerza.max != null && f > c.fuerza.max) || (c.fuerza.min != null && f < c.fuerza.min)).length; if (mal > fz.length / 2) { R.fuerzaMala = true; R.ok = false; } }
  if (c.diag && c.alFin) c.alFin(R, hit);
  return R;
}
// ---------- el dúo con Mozart (K. 265) ----------
const Duo = {
  b: 60 / 72,
  // programa un trecho de compases [c0, c1) con ambas manos; devuelve el instante virtual de su fin. omitir: Set 'c:i' de la mano derecha que toca el niño
  trecho(c0, c1, t0, omitir, alCompas, op) {
    op = op || {}; const K = MUSICA.k265, b = Duo.b; let t = t0, velLH = op.lh || 56;
    for (let c = c0; c < c1; c++) {
      const tc = t; if (alCompas) T.en(tc - T.vt, () => alCompas(c));
      [['rh', K.rh[c]], ['lh', K.lh[c]]].forEach(([mano, ns]) => { let on = 0; ns.forEach(([n, d], i) => { if (!(mano === 'rh' && omitir && omitir.has(c + ':' + i))) { const tt = tc + on * b; T.enAudio(tt, at => A.piano(n, mano === 'rh' ? 74 : velLH, at, d * b * 1.05 + .15)); } on += d; }); });
      t += 2 * b;
    }
    if (!op.sinLinea) Part.sigue(t0, 2 * c0, b, t); // la línea dorada avanza sobre la partitura mientras suena
    return t;
  },
  async tocarTodo(hasta) { const t = Duo.trecho(0, hasta || 24, T.vt + .3, null, c => { Part.set({ comp: c }); if (c % 8 === 0) Part.set({ desde: c }); }); await dormir(t - T.vt + .6); Part.set({ comp: -1 }); },
  // el niño toca desde la entrada (c0 = 5 → Sarah «MI MI RE RE DO»; c0 = 6 → David «RE RE DO»). frase: compases de la A (0 o 16)
  // ENTRADA 3 de Sarah (c.22–24): a tempo con Tic, sin calderón ni corrección; se mide ±0,22 s (solo el inicio de cada nota; el último DO no se mide).
  // Si no entra, no es error ni se repite: la app toca el final ella sola para que la obra termine.
  async entradaTempo(cfg) {
    const K = MUSICA.k265, b = Duo.b, base = cfg.base || 16, c0 = base + 5, R = { aciertos: 0, intentos: 1, tocadas: 0, entro: false };
    const esp = [64, 64, 62, 62, 60], T0 = T.vt + .4, t5 = T0 + 2 * b * 5, obj = [0, 1, 2, 3, 4].map(k => t5 + k * b);
    Part.dor = new Set(['21:0', '21:1', '22:0', '22:1', '23:0']); Part.set({ desde: base, comp: -1 });
    T.en(T0 - T.vt, () => { C.arr.serial = (C.arr.serial || 0) + 1; });
    Duo.trecho(base, c0, T0, null, c => Part.set({ comp: c, desde: base }), { sinLinea: true }); Part.sigue(T0, 2 * base, b, t5 + 5 * b + .3);
    for (let k = 0; k < 2 * 8; k++) T.enAudio(T0 + k * b, at => A.tic(k % 2 === 0, at)); // Tic cuenta y marca el pulso desde el compás 17
    for (let c = c0; c < c0 + 3; c++) K.lh[c].forEach(([n, d], i) => { const on = K.lh[c].slice(0, i).reduce((s, x) => s + x[1], 0); T.enAudio(T0 + (c - base) * 2 * b + on * b, at => A.piano(n, 56, at, d * b * 1.05 + .15)); });
    T.en(t5 - T.vt, () => Part.set({ comp: c0 }));
    C.arr.esperando = esp; C.arr.paso = 'duo a tempo'; C.arr.modo = 'tempo'; C.arr.pulsos = obj; C.arr.idx = 0; C.arr.diag = false; C.arr.serial = (C.arr.serial || 0) + 1; Esc.cola = []; Esc.armado = true;
    const fin = t5 + 5 * b + .6; let sonoDespues = false;
    // la semicorchea MI del c.23: la toca la app tras el 2.º RE
    T.enAudio(t5 + 3 * b + .75 * b, at => { if (K.rh[c0 + 1][2]) A.piano(K.rh[c0 + 1][2][0], 70, at, .5); });
    // ¿entró? a media negra del tiempo uno: si no, la app toca el final (menos lo que ya pasó)
    const decide = T.en(t5 + .55 * b - T.vt, () => { if (!R.entro) { for (let c = c0; c < c0 + 3; c++) { let on = 0; K.rh[c].forEach(([n, d], i) => { const tt = T0 + (c - base) * 2 * b + on * b; if (tt > T.vt + .05 && !(c === c0 + 1 && i === 2)) T.enAudio(tt, at => A.piano(n, 74, at, d * b * 1.05 + .15)); on += d; }); } R.sola = true; } });
    let j = 0;
    while (T.vt < fin) {
      const ev = await Esc.sig(Math.max(.05, fin - T.vt)); if (!ev) break; if (ev.n < 60 || ev.n > 83) continue;
      if (ev.t > t5 - .6 * b) { R.entro = true; }
      const ok = j < 4 && ev.n % 12 === esp[j] % 12 && Math.abs(ev.t - obj[j]) <= .22; R.tocadas++; if (ok) R.aciertos++; if (R.entro) { j = Math.min(j + 1, 5); if (j >= 5) break; }
    }
    T.cancelar(decide); C.arr.modo = null; C.arr.pulsos = null; await dormir(Math.max(0, fin - T.vt) + .6); Part.set({ comp: -1 });
    return R;
  },
  async entrada(cfg) {
    const K = MUSICA.k265, b = Duo.b, base = cfg.base || 0, desde = cfg.desde != null ? cfg.desde : base, c0 = cfg.abs ? cfg.c0 : base + cfg.c0, dorados = cfg.notas.map(d => Object.assign({}, d, { c: cfg.abs ? d.c : base + d.c })); // notas relativas a la A: [{c,i,n (octava 5)}]
    const R = { aciertos: 0, intentos: 0, tocadas: 0 };
    const omitir = new Set(dorados.map(d => d.c + ':' + d.i)); omitir.add((base + 6) + ':2'); // la semicorchea la toca la app
    for (;;) { // se repite desde el comienzo de la frase si aporrea
      Part.dor = new Set(dorados.map(d => d.c + ':' + d.i)); if (!cfg.mantener) Part.est = {}; Part.set({ desde: cfg.ver != null ? cfg.ver : base, comp: -1 });
      const t = Duo.trecho(desde, c0, T.vt + .3, null, c => Part.set({ comp: c, desde: cfg.ver != null ? cfg.ver : base })); await dormir(t - T.vt + .1);
      // calderón: espera
      Part.set({ comp: c0 }); let i = 0, ult = null, antes = null;
      const esp = dorados.map(d => d.n - 12); C.arr.esperando = esp; C.arr.paso = 'duo'; C.arr.serial = (C.arr.serial || 0) + 1; C.arr.modo = 'duo'; C.arr.diag = false;
      const marcar = () => { C.arr.idx = i; V.kb.pista(i < dorados.length ? [dorados[i].n - 12] : [], true); Part.dor = new Set(dorados.slice(0, 0).map(d => d.c + ':' + d.i)); dorados.forEach(d => Part.dor.add(d.c + ':' + d.i)); Part.dibujar(); };
      marcar(); let falla = 0, aporr = false, espT = 0, error1 = new Array(dorados.length).fill(false);
      Quieto.poner([[20, 1], [60, 2], [180, 3]]);
      V.palabras('¡Te toca!'); if (cfg.id4) await bachOTexto(cfg.id4); // la señal de entrada: en cuanto la música se detiene, la tecla brilla y Bach dice qué tocar
      while (i < dorados.length) {
        const ev = await Esc.sig(4);
        if (!ev) { espT += 4; if (espT === 12 && i === 0 && cfg.id4) await bachOTexto(cfg.id4); else if (espT >= 8) V.kb.pista([dorados[i].n - 12], true); continue; }
        espT = 0; V.palabras(null);
        if (aporreando(ev)) { await aporreo(); aporr = true; break; }
        const d = dorados[i]; R.tocadas++;
        if (ev.n % 12 === d.n % 12 && ev.n >= 60 && ev.n <= 83) {
          R.aciertos += error1[i] ? 0 : 1; const tt = ev.t; T.enAudio(T.vt + .02, at => { const lh = K.lh[d.c][d.i]; if (lh) A.piano(lh[0], 52, at, 1.2); }); if (!cfg.sinClic) T.enAudio(T.vt + .16, at => A.tic(false, at));
          Part.marca(d.c, d.i, error1[i] ? 'mal' : 'ok');
          if (antes != null) cfg.gap = tt - antes; antes = tt;
          // la semicorchea MI del c. 7 (corchea con puntillo + semicorchea): la toca la app tras el 2.º RE
          if (d.i === 1 && K.rh[d.c][2] && K.rh[d.c][2][1] === .25) { const bb = Math.max(.3, Math.min(1.1, (cfg.gap || b))); T.enAudio(T.vt + bb * .75, at => A.piano(K.rh[d.c][2][0], 70, at, .5)); }
          Part.set({ comp: d.c }); i++; marcar();
        } else { error1[i] = true; Part.marca(d.c, d.i, 'mal'); V.kb.mal(ev.n); V.kb.pista([d.n - 12], true); lg('error', { paso: 'duo', nota: ev.n, esperada: d.n - 12 }); }
      }
      Quieto.parar(); V.palabras(null); if (aporr) { V.kb.pista([]); continue; }
      V.kb.pista([]); await dormir(.9 * (cfg.gap ? Math.min(1.4, cfg.gap) : 1.2)); break;
    }
    return R;
  },
};
