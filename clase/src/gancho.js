'use strict';
// =====================================================================
//  GANCHO DE PRUEBAS: window.__clase y el niño simulado (toca por Entrada.bytes, como un piano MIDI)
// =====================================================================
const Sim = { tipo: null, quien: 'sarah', activo: false, sig: '', desde: 0, ok: 0, t: 0, d: 1.3, serieR: -1, serieT: -1, lastAp: -9, pn: 0, qn: 0, nW: 0 };
function simTocar(n, fuerza, dur) { Entrada.bytes([0x90, n, Math.max(1, Math.min(127, Math.round(fuerza || (62 + Math.random() * 20))))], performance.now(), 'midi', 'simulado'); lg('sim-nota', { n }); T.en(dur || .18, () => Entrada.bytes([0x80, n, 0], performance.now(), 'midi', 'simulado'), true); }
function simFuerza() { const f = C.arr.fuerza; if (!f) return null; if (f.max != null && f.min == null) return f.max * .62; if (f.min != null && f.max != null) return (f.min + f.max) / 2; return null; }
function simPoll() {
  T.en(.25, simPoll, true);
  if (!Sim.activo || Sim.tipo === 'nada' || C.pausa) return;
  const a = C.arr, tipo = Sim.tipo, rnd1 = Math.random;
  const sig = [C.pantalla, a.control ? 1 : 0, a.serial, a.idx, a.modo, (a.esperando || []).length, a.quienListo ? 1 : 0, C.clase ? C.clase.idx : -1].join('|');
  if (sig !== Sim.sig) { Sim.sig = sig; Sim.desde = T.vt; Sim.ok = 0; Sim.d = tipo === 'duda' ? 5 + rnd1() * 4 : 1.3; if (a.guiaMin) Sim.d = Math.max(Sim.d, a.guiaMin); }
  const dt = T.vt - Sim.desde;
  if (C.pantalla === 'portada') { if (!Sim.pn && dt >= 2.2) { Sim.pn = 1; simTocar(60); } return; } else Sim.pn = 0;
  if (C.pantalla === 'quien') {
    if (!a.quienListo) return; const nota = Sim.quien === 'david' ? 48 : 72;
    if (Sim.qn === 0 && dt >= 1.5) { Sim.qn = 1; Sim.tq = T.vt; simTocar(nota); } else if (Sim.qn === 1 && T.vt - Sim.tq >= 2.8) { Sim.qn = 2; simTocar(nota + 2); } return;
  } else Sim.qn = 0;
  if (!C.clase || tipo === 'quieto') return;
  if (tipo === 'aporrea' && !a.control) { if (T.vt - Sim.lastAp >= 1.6) { Sim.lastAp = T.vt; const x = 50 + Math.floor(rnd1() * 30); simTocar(x); T.en(.05, () => simTocar(x + 2 + Math.floor(rnd1() * 5)), true); } return; }
  if (a.control) { if (!Sim.ok && dt >= (tipo === 'duda' ? 6 : 1.5)) { Sim.ok = 1; simTocar(G.d.calib.hi); } else if (Sim.ok && dt > 12 && !(dt % 1 > .5)) { /* por si se perdió */ if (dt > 30) { Sim.ok = 0; Sim.desde = T.vt - 3; } } return; }
  const esp = a.esperando || []; if (!esp.length) return;
  const idx = a.idx || 0, fz = simFuerza();
  if (a.modo === 'tempo' && a.pulsos) {
    if (tipo === 'duda') return; if (Sim.serieT === a.serial) return; Sim.serieT = a.serial; let malo = tipo === 'bueno' && rnd1() < .08 ? Math.floor(rnd1() * esp.length) : -1;
    a.pulsos.forEach((p, j) => { const n = j === malo ? esp[j] + 3 : esp[j], jit = (rnd1() - .5) * .14; T.en(Math.max(0, p - T.vt + jit), () => { if (C.arr.serial === Sim.serieT) simTocar(n, fz); }, true); });
    return;
  }
  if (a.modo === 'ritmo' && tipo !== 'duda') {
    if (Sim.serieR === a.serial) return; Sim.serieR = a.serial; const g = 1.0; esp.forEach((n, j) => T.en(1.2 + j * g * (1 + (rnd1() - .5) * .08), () => { if (C.arr.serial === Sim.serieR) simTocar(n, fz); }, true)); return;
  }
  if (idx >= esp.length) return;
  if (Sim.ok === 0 && dt >= Sim.d) { const malo = tipo === 'bueno' && a.modo !== 'diag-do' && a.modo !== 'guia' && a.modo !== 'casilla' && !a.diag && rnd1() < .08; Sim.ok = malo ? 1 : 2; Sim.t = T.vt; simTocar(malo ? esp[idx] + 3 : esp[idx], fz); }
  else if (Sim.ok === 1 && T.vt - Sim.t >= 2) { Sim.ok = 2; Sim.t = T.vt; simTocar(esp[idx], fz); }
  else if (Sim.ok === 2 && T.vt - Sim.t >= 5 && a.modo !== 'guia' && a.modo !== 'casilla') { Sim.t = T.vt; simTocar(esp[idx], fz); }
}
// las pausas congelan el reloj: el niño simulado responde con un reloj real
let simPausaT = 0;
setInterval(() => { if (!Sim.activo || Sim.tipo === 'nada' || Sim.tipo === 'quieto') { simPausaT = 0; return; } if (C.pausa && C.pausa.tecla && C.pausa.motivo !== 'boton') { simPausaT = simPausaT || performance.now(); if (performance.now() - simPausaT > 900) { simPausaT = 0; Entrada.bytes([0x90, G.d.calib.hi, 90], performance.now(), 'midi', 'simulado'); Entrada.bytes([0x80, G.d.calib.hi, 0], performance.now(), 'midi', 'simulado'); } } else simPausaT = 0; }, 200);
T.en(.25, simPoll, true);
window.__clase = {
  listo: false,
  estado(completo) { const a = C.arr; return { pantalla: C.pantalla, nino: C.clase ? C.clase.nino : C.quien || null, leccion: C.clase ? C.clase.tipo : null, momento: C.clase ? C.clase.momento : null, momentoIdx: C.clase ? C.clase.idx : null, paso: a.paso || null, modo: a.modo || null, esperando: (a.esperando || []).slice(), pausa: C.pausa ? C.pausa.motivo : null, vt: +T.vt.toFixed(1), vel: T.vel, dia: Dia.hoy(), cnt: Object.assign({}, C.cnt), ultimaClase: C.ultimaClase || null, reposo: !!C.reposo, vela: !!(C.clase && C.clase.velaApagada), log: completo ? C.log.slice() : C.log.slice(-60) }; },
  fecha(f) { Dia.fijo = f; G.d.diaFijo = f; G.guardar(); },
  vel(x) { T.vel = Math.max(1, +x || 1); },
  reset() { try { localStorage.removeItem(G.k); sessionStorage.clear(); } catch (e) { } location.reload(); },
  nino(tipo, quien) { Sim.tipo = tipo || 'bueno'; Sim.quien = quien || 'sarah'; Sim.activo = Sim.tipo !== 'nada' || true; Sim.sig = ''; Sim.qn = 0; Sim.pn = 0; Sim.serieR = Sim.serieT = -1; lg('nino', { tipo: Sim.tipo, quien: Sim.quien }); },
  frases() { return (C.frases || []).slice(); },
  guardado() { return JSON.parse(JSON.stringify(G.d)); },
  pausar() { Pausa.abrir('boton', { tecla: false }); }, panel() { Panel.abrir(); },
};
// ---------- arranque ----------
(async function arrancar() {
  Voz.txt = (window.VOZ || {}).txt || {}; Voz.dur = (window.VOZ || {}).dur || {};
  V.iniciar();
  await Promise.all(ARTE.map(cargarImg)); prepararSprites();
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
  Entrada.alCambiar = () => {
    const hay = Entrada.dispositivos.length > 0; if (hay) C.arr.huboPiano = true;
    if (C.arr.huboPiano !== undefined && C.huboPiano2 && !hay && C.clase && C.clase.enMomento && !C.pausa) { Pausa.abrir('cable', { cable: true, tecla: false }); try { new Audio('voces/b-gen-011b.ogg').play().catch(() => { }); } catch (e) { } C.clase.cable = true; }
    else if (hay && C.pausa && C.pausa.cable) { try { new Audio('voces/b-gen-012.ogg').play().catch(() => { }); } catch (e) { } Pausa.seguir(); }
    if (hay) C.huboPiano2 = true;
  };
  try { Entrada.iniciarMidi(); } catch (e) { }
  window.__clase.listo = true; C.listo = true; lg('listo', {});
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => { });
  sesion().catch(e => { if (e !== CANCELA) console.error(e); });
})();
