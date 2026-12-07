'use strict';
// =====================================================================
//  MI PIANO · EL CUADERNO DE BACH · núcleo: tiempo virtual, tareas cancelables, sonido, voces, guardado y entrada
// =====================================================================
const CANCELA = { cancelado: true };
const Q = new URLSearchParams(location.search);
const $ = (s, r) => (r || document).querySelector(s);
const el = (t, c, p, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; if (p) p.appendChild(e); return e; };
const NOMBRE = ['DO', 'DO#', 'RE', 'RE#', 'MI', 'FA', 'FA#', 'SOL', 'SOL#', 'LA', 'LA#', 'SI'];
const nom = n => NOMBRE[((n % 12) + 12) % 12];
const esNegra = n => [1, 3, 6, 8, 10].includes(((n % 12) + 12) % 12);
const rnd = (a, b) => a + Math.random() * (b - a);
const C = { log: [], arr: {}, pausa: null, accion: null, clase: null, pantalla: 'cargando', listo: false, gestoAudio: false };
const lg = (tipo, o) => { const x = Object.assign({ t: +T.vt.toFixed(2), tipo }, o); C.log.push(x); if (C.log.length > 3000) C.log.splice(0, 500); return x; };

// ---------- tiempo virtual: todo temporizador y toda la música pasan por aquí (vel(x) lo acelera) ----------
const T = { vt: 0, vel: 1, congelado: 0, timers: [], seq: 0, ahora() { return this.vt; } };
T.en = (seg, fn, global) => { const x = { due: T.vt + Math.max(0, seg), fn, id: ++T.seq, g: !!global }; T.timers.push(x); return x; };
T.cancelar = x => { const i = T.timers.indexOf(x); if (i >= 0) T.timers.splice(i, 1); };
// para sonidos exactos: la función recibe el instante del reloj de audio; se dispara 70 ms (reales) antes
T.enAudio = (vtDue, fn) => { const ant = 0.07 * T.vel; return T.en(Math.max(0, vtDue - T.vt - ant), () => fn(A.deVirtual(vtDue))); };
(function () {
  let ult = performance.now();
  setInterval(() => {
    const ah = performance.now(), dt = Math.min(0.25, (ah - ult) / 1000); ult = ah;
    if (T.congelado) return;
    const fin = T.vt + dt * T.vel;
    for (;;) {
      let mi = -1; for (let i = 0; i < T.timers.length; i++) { const x = T.timers[i]; if (x.due <= fin && (mi < 0 || x.due < T.timers[mi].due || (x.due === T.timers[mi].due && x.id < T.timers[mi].id))) mi = i; }
      if (mi < 0) break; const x = T.timers.splice(mi, 1)[0]; if (x.due > T.vt) T.vt = x.due; try { x.fn(); } catch (e) { console.error(e); }
    }
    T.vt = Math.max(T.vt, fin);
  }, 8);
})();

// ---------- tareas cancelables ----------
const M = { tok: 0, pend: new Set() };
M.dormir = seg => new Promise((res, rej) => { const p = { rej }; M.pend.add(p); p.x = T.en(seg, () => { M.pend.delete(p); res(); }); });
M.cancelar = () => { M.tok++; T.timers = T.timers.filter(x => x.g); for (const p of [...M.pend]) p.rej(CANCELA); M.pend.clear(); Esc.limpiar(); try { A.silencio(); Voz.parar(); } catch (e) { } };
M.espera = (fn) => new Promise((res, rej) => { const p = { rej }; M.pend.add(p); fn(v => { M.pend.delete(p); res(v); }, p); });
const dormir = M.dormir;
addEventListener('unhandledrejection', e => { if (e.reason === CANCELA) e.preventDefault(); });

// ---------- guardado ----------
const G = {
  k: 'mi-piano-clase-v1',
  d: null,
  vacio() { return { calib: { lo: 21, hi: 108 }, ninos: { sarah: G.nino(), david: G.nino() }, ajustes: { teclado: false }, pasadas: 0 }; },
  nino() { return { hechas: [], ultima: null, reg: {}, parcial: null, conoce: { cuaderno: false, tic: false, mozart: false }, grab: null, fecha_inicio: null }; },
  cargar() { try { G.d = JSON.parse(localStorage.getItem(G.k)) || G.vacio(); } catch (e) { G.d = G.vacio(); } G.d.ninos = G.d.ninos || {}; ['sarah', 'david'].forEach(n => { G.d.ninos[n] = Object.assign(G.nino(), G.d.ninos[n] || {}); }); },
  guardar() { try { localStorage.setItem(G.k, JSON.stringify(G.d)); } catch (e) { } },
  borrar() { try { localStorage.removeItem(G.k); } catch (e) { } G.d = G.vacio(); },
};
const Dia = { fijo: null, hoy() { if (Dia.fijo) return Dia.fijo; const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  ms() { return Dia.fijo ? new Date(Dia.fijo + 'T09:00:00').getTime() + T.vt * 1000 : Date.now(); } };
G.cargar(); Dia.fijo = G.d.diaFijo || null;

// ---------- piano de Mozart y sonidos de la tablet ----------
const A = {
  listo: false, ctxOk: false, pianoOk: false,
  iniciar() {
    if (A.listo) { try { KitSonido.reanudar(); } catch (e) { } return; }
    try { KitSonido.iniciar({ perfil: 'tablet' }); A.listo = true; } catch (e) { A.listo = false; console.warn('sonido', e); return; }
    try { KitSonido.nivel('voz', 0); } catch (e) { }
    const s = document.createElement('script'); s.src = '../piano-datos.js'; s.async = true;
    s.onload = () => { if (window.PIANO_SALAMANDER && window.PIANO_SALAMANDER.datos) A.salamander(window.PIANO_SALAMANDER).catch(() => A.hornear()); else A.hornear(); };
    s.onerror = () => A.hornear(); document.head.appendChild(s);
    // por si el archivo tarda mucho o no llega: el respaldo
    setTimeout(() => { if (!A.pianoOk) A.hornear(); }, 6000);
  },
  hornear() { if (A.horneando) return; A.horneando = true; try { KitSonido.piano.hornear({ desde: 36, hasta: 96 }).then(() => { if (!A.pianoOk) A.pianoOk = true; }); } catch (e) { } },
  b64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; },
  salamander(P) {
    const K = KitSonido, ctx = K.contexto(), man = P.manifiesto || {}, zonas = man.zonas || [];
    const dec = buf => new Promise((res, rej) => { const pr = ctx.decodeAudioData(buf, res, rej); if (pr && pr.then) pr.then(res, rej); });
    return Promise.all(zonas.map(z => P.datos[z.archivo] ? dec(A.b64(P.datos[z.archivo])).then(buffer => ({ z, buffer })).catch(() => null) : Promise.resolve(null))).then(lista => {
      const por = {}; lista.filter(Boolean).forEach(({ z, buffer }) => { (por[z.nota] = por[z.nota] || []).push({ hasta: z.velMax || (man.capas && man.capas[z.capa]) || 127, buffer, ganancia: 1 }); });
      const notas = Object.keys(por).map(Number).sort((a, b) => a - b); if (!notas.length) throw new Error('sin muestras');
      const PI = K.piano; PI.zonas = {}; notas.forEach(n => { PI.zonas[n] = por[n].sort((a, b) => a.hasta - b.hasta); });
      PI.notasZona = notas; PI.filtroVel = false; PI.fuente = 'salamander'; PI.listo = true; A.pianoOk = true; try { PI.recorte = .004; } catch (e) { }
    });
  },
  // reloj de audio ↔ virtual
  deVirtual(vt) { return KitSonido.ahora() + Math.max(0, (vt - T.vt)) / T.vel; },
  silencio() { try { if (A.listo) KitSonido.piano.silencio(); } catch (e) { } },
  lat(fuente) { return fuente === 'simulado' ? 0 : (A.listo ? Math.min(.15, KitSonido.latenciaSalida()) : .03) + .01; },
  // piano (Mozart/tablet). at = instante de audio; dur en segundos reales
  piano(n, v = 80, at, dur = .9) { if (!A.listo) return; try { const K = KitSonido; at = Math.max(at || 0, K.ahora()); if (K.piano.notasZona.length) K.instrumentos.piano(K.bus('piano'), n, at, dur, v / 127); else K.instrumentos.ep(K.bus('piano'), n, at, dur, v / 127 * .8); } catch (e) { } },
  suave(n, at) { A.piano(n, 34, at, .7); },
  // el clave de Bach (cuerda pulsada)
  clave(n, at, dur = .5, v = .8) { if (!A.listo) return; try { const K = KitSonido; K.instrumentos.arpa(K.bus('efectos'), n, Math.max(at || 0, K.ahora()), dur, v); } catch (e) { } },
  tic(uno, at) { if (!A.listo) return; try { const K = KitSonido, t = Math.max(at || 0, K.ahora()); K.percusion.palitos(K.bus('efectos'), t, uno ? .75 : .5); if (uno) K.instrumentos.celesta(K.bus('efectos'), 91, t, .5, .3); } catch (e) { } },
  // la cuenta de Tic: pitido que sube en el uno
  cuenta(k, at) { if (!A.listo) return; try { const K = KitSonido; K.instrumentos.flauta(K.bus('efectos'), k === 1 ? 91 : 86, Math.max(at || 0, K.ahora()), .1, .35); } catch (e) { } },
  pito(notas, at) { if (!A.listo) return; try { const K = KitSonido; let t = Math.max(at || 0, K.ahora()); notas.forEach((n, i) => { K.instrumentos.flauta(K.bus('efectos'), n, t + i * .13, .11, .45); K.instrumentos.celesta(K.bus('efectos'), n, t + i * .13, .2, .2); }); } catch (e) { } },
  hola() { A.pito([84, 88, 91]); }, feliz() { A.pito([88, 91, 96, 100]); },
  palma(at, v = .7) { if (!A.listo) return; try { const K = KitSonido, t = Math.max(at || 0, K.ahora()); K.percusion.rim(K.bus('efectos'), t, v); K.percusion.shaker(K.bus('efectos'), t + .01, v * .6); } catch (e) { } },
  aplauso() { if (!A.listo) return; try { const K = KitSonido, t0 = K.ahora() + .05; for (let i = 0; i < 36; i++) { const t = t0 + Math.random() * 2.4; K.percusion.rim(K.bus('efectos'), t, .18 + Math.random() * .2); K.percusion.shaker(K.bus('efectos'), t + .01, .25); } } catch (e) { } },
  glissando() { if (!A.listo) return; try { const K = KitSonido, t = K.ahora() + .03; for (let i = 0; i < 14; i++) K.instrumentos.arpa(K.bus('efectos'), 60 + [0, 2, 4, 5, 7, 9, 11][i % 7] + 12 * Math.floor(i / 7), t + i * .055, .9, .7 - i * .02); K.instrumentos.celesta(K.bus('efectos'), 96, t + .8, 1, .3); } catch (e) { } },
  pluma() { if (!A.listo) return; try { const K = KitSonido, ac = K.contexto(), t = K.ahora() + .01, n = Math.floor(ac.sampleRate * .9), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y = y * .6 + (Math.random() * 2 - 1) * .4; d[i] = y * (.5 + .5 * Math.sin(i / 900)) * Math.min(1, i / 800) * Math.min(1, (n - i) / 3000); } const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = .5; const g = ac.createGain(); g.gain.value = .12; s.connect(f); f.connect(g); g.connect(K.bus('efectos').entrada); s.start(t); } catch (e) { } },
  sello() { if (!A.listo) return; try { const K = KitSonido, t = K.ahora() + .01; K.percusion.timbal(K.bus('efectos'), t, .6, 40); } catch (e) { } },
  pagina() { A.pluma(); },
  suspender() { try { if (A.listo) KitSonido.contexto().suspend(); } catch (e) { } },
  reanudar() { try { if (A.listo) KitSonido.contexto().resume(); } catch (e) { } },
};

// ---------- voces: Bach (audio real), Mozart y Tic (texto en pantalla) ----------
const Voz = {
  txt: {}, dur: {}, actual: null, audios: new Set(),
  parar() { for (const a of Voz.audios) { try { a.pause(); } catch (e) { } } Voz.audios.clear(); Voz.actual = null; V.habla(false); V.cartelaOculta(); },
  // devuelve una promesa que termina cuando acaba la frase (en tiempo virtual)
  decir(quien, id, op) {
    op = op || {};
    const texto = (op.texto || (quien === 'bach' ? Voz.txt[id] : Voz.txtOtros[id]) || id), real = quien === 'bach' ? (Voz.dur[id] || Math.max(1.5, texto.length * .07)) : Math.max(2.4, texto.length * .075);
    const dur = T.vel > 1 ? Math.min(real, .3 * T.vel) : real;
    lg('frase', { id, quien });
    C.frases = C.frases || []; C.frases.push(id);
    if (quien === 'bach') { V.habla(true); try { Portada.duck(true); } catch (e) { } } else V.cartela(quien, texto);
    if (Q.get('subtitulos') === '1' && quien === 'bach') V.subtitulo(texto);
    let a = null;
    if (quien === 'bach' && Voz.dur[id] && !(window.__sinVoz)) {
      try { a = new Audio('voces/' + id + '.ogg'); a.volume = 1; Voz.audios.add(a); a.play().catch(() => { }); if (T.vel > 1) T.en(.3 * T.vel, () => { try { a.pause(); } catch (e) { } }); } catch (e) { }
    }
    Voz.actual = { a, id };
    return M.espera((fin, p) => {
      const prev = p.cancel; p.x = T.en(dur + (op.pausa || 0.12), () => { if (a) Voz.audios.delete(a); if (quien === 'bach') { V.habla(false); try { Portada.duck(false); } catch (e) { } } else if (!op.quedar) V.cartelaOculta(); V.subtitulo(null); Voz.actual = null; fin(); });
    });
  },
};
Voz.txtOtros = {
  'm-gen-001': '¡Bravo!', 'm-gen-002': '¡Hola otra vez! Hoy escuchas una variación nueva.', 'm-c1-001-s': '¡Hola, Sarah! Soy Wolfgang Amadeus Mozart.', 'm-c1-001-d': '¡Hola, David! Soy Wolfgang Amadeus Mozart.',
  'm-c1-002': 'Esta canción la cantaban los niños de Francia. Yo le hice doce variaciones.', 'm-c1-003': '¡Qué bonito terminaste mi canción!', 'm-c1-004': 'Vuelvo pronto con otra variación.',
  't-gen-001': 'un', 't-gen-002': 'dos', 't-gen-003': 'tres', 't-gen-004': 'cuá',
  'c-01': 'tan, tan, tan, tan', 'c-02': 'do', 'c-03': 'la, la, la, la, la…', 'c-04': 'DO, RE, MI, RE, DO',
};
const bach = (id, op) => Voz.decir('bach', id, op);
const moz = (id, op) => Voz.decir('mozart', id, op);
// Voz de Bach: el reloj de voces pausa con la pausa
function pausarVoces(si) { for (const a of Voz.audios) { try { si ? a.pause() : a.play().catch(() => { }); } catch (e) { } } }

// ---------- escucha: lo que toca el niño ----------
const Esc = {
  cola: [], armado: false, espera: null, control: null, ultima: 0, recientes: [], vigil: null, ultT: -9,
  limpiar() { Esc.cola = []; Esc.armado = false; Esc.espera = null; Esc.control = null; Esc.vigil = null; Esc.recientes = []; C.arr.esperando = []; C.arr.control = null; V.controles(null); },
  // espera la siguiente nota (o null al pasar seg segundos virtuales)
  sig(seg) {
    Esc.armado = true;
    if (Esc.cola.length) return Promise.resolve(Esc.cola.shift());
    return M.espera((fin, p) => { const w = { fin }; Esc.espera = w; if (seg != null) w.x = T.en(seg, () => { if (Esc.espera === w) { Esc.espera = null; fin(null); } }); w.cancelarT = () => w.x && T.cancelar(w.x); });
  },
  entregar(ev) {
    if (Esc.espera) { const w = Esc.espera; Esc.espera = null; w.cancelarT(); w.fin(ev); } else if (Esc.armado) { Esc.cola.push(ev); if (Esc.cola.length > 12) Esc.cola.shift(); }
  },
};
// vigilante de «se queda quieto»: umbrales en segundos virtuales (20, 60, 180) desde la última nota
const Quieto = {
  x: [], umbrales: [20, 60, 180], activo: false,
  poner(u) { Quieto.parar(); Quieto.activo = true; Quieto.u = u || [[20, 1], [60, 2], [180, 3]]; Quieto.desde = T.vt; Quieto.fase = 0; Quieto.armar(); },
  parar() { Quieto.activo = false; Quieto.x.forEach(T.cancelar); Quieto.x = []; },
  reiniciar() { if (!Quieto.activo) return; Quieto.x.forEach(T.cancelar); Quieto.x = []; if (Quieto.fase > 0) { V.controles(null); V.sentarse(false); } Quieto.fase = 0; Quieto.desde = T.vt; Quieto.armar(); },
  armar() { Quieto.u.forEach(([s, n]) => Quieto.x.push(T.en(s, () => Quieto.dispara(n)))); },
  dispara(n) { if (!Quieto.activo || C.pausa) return; Quieto.fase = n; lg('quieto', { nivel: n }); C.cnt.quieto = (C.cnt.quieto || 0) + 1; if (Quieto.alQuieto) Quieto.alQuieto(n); },
};

// ---------- entrada del piano ----------
const Ctl = {
  rango() { return G.d.calib; },
  // teclas de control: la más aguda y 4 blancas vecinas; la más grave y 4 vecinas
  agudas() { const hi = G.d.calib.hi, r = [hi]; for (let n = hi - 1; r.length < 5 && n > 0; n--) if (!esNegra(n)) r.push(n); return r; },
  graves() { const lo = G.d.calib.lo, r = [lo]; for (let n = lo + 1; r.length < 5; n++) if (!esNegra(n)) r.push(n); return r; },
  esAguda(n) { return Ctl.agudas().includes(n); }, esGrave(n) { return Ctl.graves().includes(n); },
  esControl(n) { return Ctl.esAguda(n) || Ctl.esGrave(n); },
};
C.cnt = {};
const Grab = { activa: false, notas: [], t0: 0, inicio() { Grab.activa = true; Grab.notas = []; Grab.t0 = T.vt; }, fin() { Grab.activa = false; return Grab.notas.slice(); } };
function alNota(ev) {
  if (!ev.on) { if (ev.fuente !== 'midi') A.listo && 0; return; }
  const sim = Entrada.ultimoDispositivo === 'simulado' && ev.fuente === 'midi';
  const fuente = sim ? 'simulado' : ev.fuente;
  if (fuente !== 'midi' && fuente !== 'simulado') C.arr.teclado = true;
  if (!C.gestoAudio) { A.iniciar(); }
  const n = ev.nota, t = T.vt - A.lat(fuente) * T.vel;
  const e = { n, fuerza: ev.fuerza, t, fuente, tv: T.vt };
  C.cnt.notas = (C.cnt.notas || 0) + 1;
  // lo que toca el niño suena en SU piano; solo el teclado del computador o el de pantalla suenan en la tablet
  if (fuente === 'teclado' || fuente === 'pantalla') A.piano(n, ev.fuerza || 90, 0, 1);
  V.kb && V.kb.tocar(n);
  if (Grab.activa) Grab.notas.push([n, +(T.vt - Grab.t0).toFixed(3), ev.fuerza]);
  // pausa: solo las teclas de control (y solo para reanudar)
  if (C.pausa) { if (C.pausa.tecla && Ctl.esAguda(n) || (C.pausa.tecla && fuente !== 'midi' && fuente !== 'simulado' && n === G.d.calib.hi)) Pausa.seguir(); return; }
  if (T.congelado) return;
  Quieto.reiniciar();
  Esc.ultima = T.vt;
  if (Esc.control) { const c = Esc.control; if (Ctl.esAguda(n)) { Esc.control = null; c.fin('aguda'); } else if (Ctl.esGrave(n) && c.grave) { Esc.control = null; c.fin('grave'); } else if (c.otra) c.otra(e); return; }
  if (Esc.libre) { Esc.libre(e); return; }
  Esc.entregar(e);
}
Entrada.on(alNota);
// teclas del computador para probar: sigamos = Enter o L; otra vez = Backspace o Z (solo en pausas de control)
addEventListener('keydown', e => {
  if (!(Esc.control || (C.pausa && C.pausa.tecla))) return;
  const aguda = e.code === 'Enter' || e.code === 'KeyL', grave = e.code === 'Backspace' || e.code === 'KeyZ';
  if (!aguda && !grave) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return;
  Entrada._nota(aguda ? G.d.calib.hi : G.d.calib.lo, 90, true, performance.now(), 'teclado');
}, true);
// pantalla: «Toca la pantalla una vez para encender el sonido»
function primerGesto() { C.gestoAudio = true; A.iniciar(); try { Entrada.iniciarMidi && Entrada.estado === 'sin-midi' && Entrada.iniciarMidi(); } catch (e) { } const t = $('#toque-sonido'); if (t) t.style.display = 'none'; }
['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, primerGesto, { capture: true, once: false }));

// ---------- pausa ----------
const Pausa = {
  abrir(motivo, op) {
    if (C.pausa || C.pantalla === 'logo') return; op = op || {};
    C.pausa = { motivo, tecla: op.tecla !== false, cable: !!op.cable }; T.congelado = 1; A.suspender(); pausarVoces(true); lg('pausa', { motivo });
    C.cnt.pausas = (C.cnt.pausas || 0) + 1; if (C.clase) { (C.clase.reg.pausas = C.clase.reg.pausas || []).push({ motivo, t: +T.vt.toFixed(1), momento: C.clase.idx }); }
    V.pausaUI(true, op);
  },
  seguir() { if (!C.pausa) return; const p = C.pausa; C.pausa = null; T.congelado = 0; A.reanudar(); pausarVoces(false); V.pausaUI(false); V.oscuro(false); lg('seguir', {});
    if (C.clase && C.clase.enMomento) { C.accion = 'reiniciar'; C.clase.retomo = true; M.cancelar(); } },
  otra() { if (!C.pausa) return; C.pausa = null; T.congelado = 0; A.reanudar(); V.pausaUI(false); V.oscuro(false); if (C.clase && C.clase.enMomento) { C.accion = 'reiniciar'; M.cancelar(); } },
  terminar() { if (!C.pausa) return; C.pausa = null; T.congelado = 0; A.reanudar(); V.pausaUI(false); V.oscuro(false); if (C.clase && C.clase.enMomento) { C.accion = 'terminar'; M.cancelar(); } },
};
document.addEventListener('visibilitychange', () => { if (document.hidden && C.clase && C.clase.enMomento && !C.pausa) Pausa.abrir('auto'); });
let wl = null;
async function wakeLock(si) { try { if (si && navigator.wakeLock) wl = await navigator.wakeLock.request('screen'); else if (wl) { await wl.release(); wl = null; } } catch (e) { } }
