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
  nino() { return { hechas: [], ultima: null, reg: {}, parcial: null, conoce: { cuaderno: false, tic: false, mozart: false }, grab: null, fecha_inicio: null, sesiones: [] }; },
  cargar() { try { G.d = JSON.parse(localStorage.getItem(G.k)) || G.vacio(); } catch (e) { G.d = G.vacio(); } G.d.ninos = G.d.ninos || {}; ['sarah', 'david'].forEach(n => { G.d.ninos[n] = Object.assign(G.nino(), G.d.ninos[n] || {}); if (!Array.isArray(G.d.ninos[n].sesiones)) G.d.ninos[n].sesiones = []; }); if (Q.get('demo') === '1') G.demo = true; },
  guardar() { if (G.demo || G.efimero) return; try { localStorage.setItem(G.k, JSON.stringify(G.d)); } catch (e) { } }, // con ?demo=1 nada se guarda: el historial de muestra vive solo en memoria
  borrar() { try { localStorage.removeItem(G.k); } catch (e) { } G.d = G.vacio(); },
};
const Dia = { fijo: null, hoy() { if (Dia.fijo) return Dia.fijo; const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  ms() { return Dia.fijo ? new Date(Dia.fijo + 'T09:00:00').getTime() + T.vt * 1000 : Date.now(); } };
G.cargar(); Dia.fijo = G.d.diaFijo || null;
// ---------- historial de sesiones (para las gráficas del panel de papá): G.d.ninos[n].sesiones, máx. 120 ----------
const Hist = {
  MAX: 120,
  // al terminar una lección (completa o «terminar por hoy»): fecha, minutos, lección, ejercicios [{tag, ok, total}], aporreos, ayudas, pausas
  registrar(n, tipo, reg, fin) {
    const k = G.d.ninos[n]; if (!k) return; const c = C.cnt || {};
    const s = { fecha: reg.fecha, min: +(Math.max(0, T.vt - reg.t0 + (reg.acum0 || 0) - (reg.lapiz || 0)) / 60).toFixed(1), leccion: tipo, fin: fin === 'completa' ? 'completa' : 'terminada',
      ejercicios: (reg.medido || []).map(m => ({ tag: m.tag, ok: m.aciertos || 0, total: m.total || 0 })), aporreos: c.aporreos || 0, ayudas: { demos: c.demos || 0, tic: c.tic || 0 }, pausas: (reg.pausas || []).length, manos: reg.manosPct, vozFalla: reg.vozFalla || 0, saltados: (reg.saltados || []).map(x => x.momento) }; // saltados: «saltado por papá», no cuentan para dominado ni para las gráficas
    k.sesiones.push(s); if (k.sesiones.length > Hist.MAX) k.sesiones.splice(0, k.sesiones.length - Hist.MAX); G.guardar(); lg('historial', { n, tipo, min: s.min }); return s;
  },
  // ?demo=1: 14 días ficticios, solo en memoria (G.demo impide guardarlos)
  sembrar() {
    const hoy = new Date(Dia.hoy() + 'T12:00:00'), dia = i => { const d = new Date(hoy); d.setDate(d.getDate() - i); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const ej = (bien) => [['reto DO×4 a tempo', 4], ['DO×4 a tu ritmo', 4], ['DO RE MI espera', 3], ['DO RE MI RE DO a tu ritmo', 5], ['r3 MI suave', 4], ['r5 MI MI RE RE (Mozart)', 4]].map(([tag, total], i) => ({ tag, total, ok: bien[i] == null ? total : bien[i] }));
    const plan = { sarah: { dias: [13, 12, 10, 9, 8, 6, 5, 3, 2, 1, 0], min: [9, 11, 8, 12, 14, 10, 13, 15, 12, 16, 14] }, david: { dias: [13, 11, 9, 8, 6, 5, 4, 2, 1, 0], min: [6, 8, 9, 7, 10, 12, 9, 11, 13, 10] } };
    ['sarah', 'david'].forEach(n => {
      const k = G.d.ninos[n], P = plan[n]; k.sesiones = P.dias.map((d, i) => ({ fecha: dia(d), min: P.min[i], leccion: n === 'david' && i < 5 ? 'preludio' : 'l1', fin: 'completa', ejercicios: ej([null, null, 3 - (i % 3 === 0 ? 1 : 0), i % 2 ? 4 : 5, i % 4 === 1 ? 2 : null, i % 3 === 2 ? 3 : null]), aporreos: i % 4 === 1 ? 2 : i % 5 === 0 ? 1 : 0, ayudas: { demos: i % 3 === 0 ? 1 : 0, tic: i % 5 === 2 ? 1 : 0 }, pausas: i % 6 === 3 ? 1 : 0 }));
      k.hechas = [n === 'david' ? { id: 'preludio', fecha: dia(P.dias[0]) } : { id: 'l1', fecha: dia(P.dias[0]) }]; if (n === 'david') k.hechas.push({ id: 'l1', fecha: dia(P.dias[5]) }); k.ultima = dia(0);
      k.reg = { l1: { tipo: 'l1', fecha: dia(0), dur: P.min[P.min.length - 1] * 60, medido: [], pausas: [], aporreos: [], cnt: {} } };
      if (n === 'david') k.grab = [[72, 0, 70], [74, .6, 72], [76, 1.2, 68], [74, 1.8, 70], [72, 2.4, 66]];
    }); lg('demo', {});
  },
};
if (G.demo) Hist.sembrar();

// ---------- piano de Mozart y sonidos de la tablet ----------
const A = {
  listo: false, ctxOk: false, pianoOk: false,
  iniciar() {
    if (A.listo) { try { KitSonido.reanudar(); } catch (e) { } return; }
    try { KitSonido.iniciar({ perfil: 'tablet' }); KitSonido.nivel('efectos', -4); /* Daniel: Tic y piano se perdían junto a la voz (+6 y +3 dB) */ KitSonido.nivel('piano', 0); A.listo = true; } catch (e) { A.listo = false; console.warn('sonido', e); return; }
    try { KitSonido.nivel('voz', 0); } catch (e) { }
    Sfx.precargar();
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
  silencio() { try { if (A.listo) KitSonido.piano.silencio(); } catch (e) { } try { Salida.silencio(); } catch (e) { } },
  lat(fuente) { return fuente === 'simulado' ? 0 : (A.listo ? Math.min(.15, KitSonido.latenciaSalida()) : .03) + .01; },
  // piano (Mozart/tablet). at = instante de audio; dur en segundos reales
  // Toda la música del adulto (Mozart, demostraciones, la Invención) pasa por aquí: según «Sonido del piano» suena en la tablet (Salamander)
  // o se manda por MIDI de salida al piano del niño. op.local = siempre en la tablet (teclado del computador, pantalla, pruebas).
  piano(n, v = 80, at, dur = .9, op) { if (Mus.aMidi(op)) { Salida.nota(n, v, at, dur); return; } A.pianoApp(n, v, at, dur); },
  pianoApp(n, v = 80, at, dur = .9) { if (!A.listo) return; try { const K = KitSonido; at = Math.max(at || 0, K.ahora()); if (K.piano.notasZona.length) K.instrumentos.piano(K.bus('piano'), n, at, dur, v / 127); else K.instrumentos.ep(K.bus('piano'), n, at, dur, v / 127 * .8); } catch (e) { } },
  // lo que toca el niño en su piano MIDI, cuando se elige «Piano de la app»: suena en la tablet mientras la tecla está abajo
  ninoOn(n, v) { if (!A.listo) return; try { const K = KitSonido, bus = K.bus('piano'); A.vivas = A.vivas || {}; const t = K.ahora(); A.vivas[n] = K.piano.notasZona.length ? K.instrumentos.piano(bus, n, t, null, (v || 90) / 127) : K.instrumentos.ep(bus, n, t, 1.2, (v || 90) / 127 * .8); } catch (e) { } },
  ninoOff(n) { try { if (A.vivas && A.vivas[n] && A.listo) { KitSonido.piano.soltar(n); } if (A.vivas) delete A.vivas[n]; } catch (e) { } },
  suave(n, at) { A.piano(n, 34, at, .7); },
  // el clave de Bach (cuerda pulsada)
  clave(n, at, dur = .5, v = .8) { if (Mus.aMidi()) { Salida.nota(n, Math.round(v * 110), at, Math.max(.25, dur)); return; } if (!A.listo) return; try { const K = KitSonido; K.instrumentos.arpa(K.bus('efectos'), n, Math.max(at || 0, K.ahora()), dur, v); } catch (e) { } },
  tic(uno, at) { if (!A.listo) return; try { const K = KitSonido, t = Math.max(at || 0, K.ahora()); K.percusion.palitos(K.bus('efectos'), t, uno ? .75 : .5); if (uno) K.instrumentos.celesta(K.bus('efectos'), 91, t, .5, .3); } catch (e) { } },
  // la cuenta de Tic: pitido que sube en el uno
  cuenta(k, at) { if (!A.listo) return; A.tic(k === 1, at); /* cada número de Tic va con su clic */ if (Sfx.hay('tic-' + k)) { try { const ac = KitSonido.contexto(), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = Sfx.buf['tic-' + k]; g.gain.value = .95; s.connect(g); g.connect(KitSonido.bus('efectos').entrada); const ahora = KitSonido.ahora(), ini = (at || 0) - ({ 1: .168, 2: .175, 3: .16, 4: .183 }[k] || .1); /* el pulso se oye en la vocal (medido en la energía de cada audio), no al inicio del archivo: se adelanta para que la vocal caiga justo en el clic */ s.start(Math.max(ahora, ini), Math.max(0, ahora - ini)); lg('tic-voz', { k }); return; } catch (e) { } } try { const K = KitSonido; K.instrumentos.flauta(K.bus('efectos'), k === 1 ? 91 : 86, Math.max(at || 0, K.ahora()), .1, .35); } catch (e) { } },
  pito(notas, at) { if (!A.listo) return; try { const K = KitSonido; let t = Math.max(at || 0, K.ahora()); notas.forEach((n, i) => { K.instrumentos.flauta(K.bus('efectos'), n, t + i * .13, .11, .45); K.instrumentos.celesta(K.bus('efectos'), n, t + i * .13, .2, .2); }); } catch (e) { } },
  hola() { Sfx.suena('campanita-tic', () => A.pito([84, 88, 91])); }, feliz() { A.pito([88, 91, 96, 100]); },
  palma(at, v = .7) { if (!A.listo) return; try { const K = KitSonido, t = Math.max(at || 0, K.ahora()); K.percusion.rim(K.bus('efectos'), t, v); K.percusion.shaker(K.bus('efectos'), t + .01, v * .6); } catch (e) { } },
  aplauso() { Sfx.suena('aplauso-sala', () => A.aplausoSint()); },
  aplausoSint() { if (!A.listo) return; try { const K = KitSonido, t0 = K.ahora() + .05; for (let i = 0; i < 36; i++) { const t = t0 + Math.random() * 2.4; K.percusion.rim(K.bus('efectos'), t, .18 + Math.random() * .2); K.percusion.shaker(K.bus('efectos'), t + .01, .25); } } catch (e) { } },
  // cambio de sección (al tocar DO en la portada): archivo de ElevenLabs si existe; si no, un glissando en el piano Salamander con pedal (nunca el arpa sintética)
  glissando() { Sfx.suena('arpa-seccion', () => A.glissandoPiano()); },
  glissandoPiano() { if (!A.listo) return; try { const K = KitSonido, t = K.ahora() + .04, esc = [0, 2, 4, 5, 7, 9, 11], N = 19; try { K.piano.pedal(true); } catch (e) { } for (let i = 0; i < N; i++) { const n = 60 + esc[i % 7] + 12 * Math.floor(i / 7); A.pianoApp(n, 30 + Math.round(i * .9) + (i === N - 1 ? 8 : 0), t + i * .072, 2.2); } setTimeout(() => { try { K.piano.pedal(false); } catch (e) { } }, 3600); } catch (e) { } },
  pluma() { Sfx.suena('pluma', () => A.plumaSint()); },
  // pad muy suave de fondo (síntesis: acorde abierto, filtrado) para la preparación y la respiración; entra y sale con fade
  padOn(seg) { if (!A.listo || A.pad) return; try { const K = KitSonido, ctx = K.contexto(), t0 = K.ahora() + .05, g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(.05, t0 + (seg || 3));
    const os = []; [[130.81, 0], [196, 4], [329.63, -3], [392, 3], [293.66, 0]].forEach(([f, dt], i) => { [-4, 4].forEach(d => { const o = ctx.createOscillator(); o.type = i < 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d + dt; const gi = ctx.createGain(); gi.gain.value = i < 2 ? .5 : .22; o.connect(gi); gi.connect(lp); o.start(t0); os.push(o); }); });
    lp.connect(g); g.connect(K.bus('efectos')); A.pad = { g, os, ctx }; } catch (e) { A.pad = null; } },
  padOff(seg) { const P = A.pad; if (!P) return; A.pad = null; try { const t = P.ctx.currentTime, s = seg || 3; P.g.gain.cancelScheduledValues(t); P.g.gain.setValueAtTime(Math.max(.0001, P.g.gain.value), t); P.g.gain.linearRampToValueAtTime(.0001, t + s); P.os.forEach(o => o.stop(t + s + .1)); } catch (e) { } },
  // respirar: un soplo suave de aire (ruido filtrado) que sube al inhalar y baja al exhalar, del largo del círculo
  // la respiración real (inhalar / exhalar, ElevenLabs); si faltan los archivos, el soplo de ruido filtrado
  soplo(dir, seg) { Sfx.suena(dir === 'in' ? 'respira-in' : 'respira-out', () => A.soploSint(dir, seg)); },
  soploSint(dir, seg) { if (!A.listo) return; try { const K = KitSonido, ctx = K.contexto(), t0 = K.ahora() + .03, n = Math.floor(ctx.sampleRate * (seg + .3)), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * .86 + (Math.random() * 2 - 1) * .14; d[i] = l * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .8; const g = ctx.createGain(), ent = dir === 'in';
    bp.frequency.setValueAtTime(ent ? 700 : 1700, t0); bp.frequency.linearRampToValueAtTime(ent ? 1700 : 650, t0 + seg);
    g.gain.setValueAtTime(.0001, t0); if (ent) { g.gain.linearRampToValueAtTime(.55, t0 + seg * .85); g.gain.linearRampToValueAtTime(.0001, t0 + seg + .2); } else { g.gain.linearRampToValueAtTime(.5, t0 + seg * .15); g.gain.linearRampToValueAtTime(.0001, t0 + seg); }
    src.connect(bp); bp.connect(g); g.connect(K.bus('efectos')); src.start(t0); src.stop(t0 + seg + .3); } catch (e) { } },
  plumaSint() { if (!A.listo) return; try { const K = KitSonido, ac = K.contexto(), t = K.ahora() + .01, n = Math.floor(ac.sampleRate * .9), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y = y * .6 + (Math.random() * 2 - 1) * .4; d[i] = y * (.5 + .5 * Math.sin(i / 900)) * Math.min(1, i / 800) * Math.min(1, (n - i) / 3000); } const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = .5; const g = ac.createGain(); g.gain.value = .12; s.connect(f); f.connect(g); g.connect(K.bus('efectos').entrada); s.start(t); } catch (e) { } },
  // sello de lacre sobre papel grueso: archivo si existe; si no, un golpe sordo de baja frecuencia (ruido filtrado), nada de tono
  sello() { Sfx.suena('sello', () => A.selloSint()); },
  // sello de la página del día (cuaderno) y arpas de sección/cierre: solo suenan si existe el archivo real (sin respaldo sintético que suene a MIDI)
  selloPagina() { Sfx.suena('sello-pagina', () => A.selloSint()); },
  seccion() { Sfx.juega('arpa-seccion', .7); },
  selloSint() { if (!A.listo) return; try { const K = KitSonido, ac = K.contexto(), t = K.ahora() + .01, sr = ac.sampleRate, n = Math.floor(sr * .42), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y = y * .93 + (Math.random() * 2 - 1) * .07; d[i] = y * 9 * Math.exp(-i / sr * 17) * Math.min(1, i / 40); } const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 190; f.Q.value = .9; const g = ac.createGain(); g.gain.value = 1.15; s.connect(f); f.connect(g); g.connect(K.bus('efectos').entrada); s.start(t);
    const m = Math.floor(sr * .05), b2 = ac.createBuffer(1, m, sr), d2 = b2.getChannelData(0); for (let i = 0; i < m; i++) d2[i] = (Math.random() * 2 - 1) * Math.exp(-i / sr * 90); const s2 = ac.createBufferSource(); s2.buffer = b2; const f2 = ac.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1500; f2.Q.value = .6; const g2 = ac.createGain(); g2.gain.value = .08; s2.connect(f2); f2.connect(g2); g2.connect(K.bus('efectos').entrada); s2.start(t + .004); } catch (e) { } },
  velaSoplo() { Sfx.suena('vela-soplo', () => A.velaSint()); },
  velaSint() { if (!A.listo) return; try { const K = KitSonido, ac = K.contexto(), t = K.ahora() + .01, sr = ac.sampleRate, n = Math.floor(sr * .9), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { const x = i / n; y = y * .5 + (Math.random() * 2 - 1) * .5; d[i] = y * Math.sin(Math.PI * Math.pow(x, .6)) * .9; } const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(450, t + .9); const g = ac.createGain(); g.gain.value = .22; s.connect(f); f.connect(g); g.connect(K.bus('efectos').entrada); s.start(t); } catch (e) { } },
  pagina() { Sfx.suena('pagina', () => A.paginaSint()); },
  paginaSint() { if (!A.listo) return; try { const K = KitSonido, ac = K.contexto(), t = K.ahora() + .01, sr = ac.sampleRate, n = Math.floor(sr * .5), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { const x = i / n; y = y * .55 + (Math.random() * 2 - 1) * .45; d[i] = y * Math.pow(Math.sin(Math.PI * Math.pow(x, .5)), 2) * (.6 + .4 * Math.sin(i / 380)); } const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .45; const g = ac.createGain(); g.gain.value = .14; s.connect(f); f.connect(g); g.connect(K.bus('efectos').entrada); s.start(t); } catch (e) { } },
  suspender() { try { if (A.listo) KitSonido.contexto().suspend(); } catch (e) { } },
  reanudar() { try { if (A.listo) KitSonido.contexto().resume(); } catch (e) { } },
};

// ---------- salida MIDI: la música de la app suena en el piano del niño ----------
// Web MIDI entrega entradas y salidas en el mismo MIDIAccess (requestMIDIAccess pide ambos permisos); aquí se piden las salidas.
const Salida = {
  acc: null, out: null, nombre: '', lista: [], pedido: null, estado: 'sin-pedir', sonando: {}, log: [], enviados: 0,
  iniciar() {
    if (Salida.pedido) return Salida.pedido;
    if (!navigator.requestMIDIAccess) { Salida.estado = 'sin-soporte'; return (Salida.pedido = Promise.resolve()); }
    Salida.pedido = navigator.requestMIDIAccess({ sysex: false }).then(acc => { Salida.acc = acc; Salida.estado = 'listo'; const f = () => Salida.buscar(); if (acc.addEventListener) acc.addEventListener('statechange', f); else acc.onstatechange = f; Salida.buscar(); }).catch(() => { Salida.estado = 'sin-permiso'; });
    return Salida.pedido;
  },
  // la salida del mismo piano que toca el niño (mismo nombre que la entrada); si no, la primera que no sea «Midi Through»
  buscar() {
    const ls = []; if (Salida.acc) Salida.acc.outputs.forEach(o => { if (o.state !== 'disconnected') ls.push(o); });
    const reales = ls.filter(o => !/through|thru/i.test(o.name || '')), ent = (window.Entrada && Entrada.dispositivos || []).map(String);
    const igual = reales.find(o => ent.some(n => n && o.name && (o.name.includes(n) || n.includes(o.name))));
    const antes = Salida.out; Salida.out = igual || reales[0] || null; Salida.nombre = Salida.out ? (Salida.out.name || 'Piano MIDI') : ''; Salida.lista = reales.map(o => o.name || 'MIDI');
    if (antes !== Salida.out && C.pantalla === 'panel') { try { Panel.dibujar(); } catch (e) { } }
    lg('midi-salidas', { n: Salida.lista.length, usa: Salida.nombre });
  },
  hay() { return !!Salida.out; },
  // instante de audio (reloj de AudioContext) → reloj de performance.now() para send(msg, timestamp); la latencia de salida de la tablet alinea el piano con Tic y las voces
  ts(at) { const K = window.KitSonido; let ah = 0; try { ah = K.ahora(); } catch (e) { } let lat = 0; try { lat = A.listo ? Math.min(.15, K.latenciaSalida()) : 0; } catch (e) { } return performance.now() + Math.max(0, (at || 0) - ah) * 1000 + lat * 1000; },
  nota(n, v, at, dur) {
    if (!Salida.out || n < 0 || n > 127) return; n = Math.round(n); const vel = Math.max(1, Math.min(127, Math.round(v == null ? 80 : v))), ts = Salida.ts(at), tOff = ts + Math.max(.05, dur == null ? .5 : dur) * 1000;
    try {
      if (Salida.sonando[n] != null && Salida.sonando[n] > ts) Salida.out.send([0x80, n, 0], Math.max(performance.now(), ts - 2)); // la misma tecla otra vez: se suelta antes
      Salida.out.send([0x90, n, vel], ts); Salida.out.send([0x80, n, 0], tOff); Salida.sonando[n] = tOff; Salida.enviados++;
      Salida.log.push({ n, vel, on: ts, off: tOff, at: at || 0 }); if (Salida.log.length > 600) Salida.log.splice(0, 200);
    } catch (e) { }
  },
  silencio() { if (!Salida.out) return; try { if (Salida.out.clear) Salida.out.clear(); } catch (e) { } try { const t = performance.now(); Object.keys(Salida.sonando).forEach(n => Salida.out.send([0x80, +n, 0], t)); Salida.sonando = {}; Salida.out.send([0xb0, 123, 0], t); Salida.out.send([0xb0, 64, 0], t); } catch (e) { } },
};
// «Sonido del piano»: 'app' (Salamander en la tablet) o 'mio' (el piano que tocamos, por MIDI de salida). Sin ajuste: «Mi piano» si hay salida MIDI; si no, Salamander.
const Mus = {
  ajuste() { return (G.d.ajustes && G.d.ajustes.piano) || 'auto'; },
  modo() { const a = Mus.ajuste(); if (a === 'app') return 'app'; return Salida.hay() ? 'mio' : 'app'; },
  cayo() { return Mus.ajuste() === 'mio' && !Salida.hay(); }, // pidió su piano y no hay salida MIDI: suena el Salamander
  aMidi(op) { return !(op && op.local) && Mus.modo() === 'mio'; },
  poner(a) { G.d.ajustes = G.d.ajustes || {}; G.d.ajustes.piano = a; G.guardar(); lg('piano-ajuste', { a, modo: Mus.modo() }); },
  info() { return { ajuste: Mus.ajuste(), modo: Mus.modo(), salida: Salida.nombre || null, salidas: Salida.lista.slice(), cayo: Mus.cayo(), enviados: Salida.enviados }; },
};
// ---------- efectos de sonido opcionales: web/clase/sfx/<id>.mp3 (de ElevenLabs). Si el archivo existe se usa; si no, el respaldo ----------
const Sfx = {
  buf: {}, pidio: {},
  precargar() {
    if (!A.listo) return; const K = KitSonido;
    (window.SFX_LISTA || []).forEach(id => { if (Sfx.pidio[id]) return; Sfx.pidio[id] = 1; try { fetch('sfx/' + id + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && new Promise((res, rej) => { const p = K.contexto().decodeAudioData(b, res, rej); if (p && p.then) p.then(res, rej); })).then(buf => { if (buf) Sfx.buf[id] = buf; }).catch(() => { }); } catch (e) { } });
  },
  hay(id) { return !!Sfx.buf[id]; },
  juega(id, vol) { if (!Sfx.buf[id] || !A.listo) return false; try { const K = KitSonido, ac = K.contexto(), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = Sfx.buf[id]; g.gain.value = vol == null ? .9 : vol; s.connect(g); g.connect(K.bus('efectos').entrada); s.start(K.ahora() + .01); lg('sfx', { id }); return true; } catch (e) { return false; } },
  suena(id, respaldo) { if (!Sfx.juega(id)) { lg('sfx-respaldo', { id }); try { respaldo && respaldo(); } catch (e) { } } },
};

// ---------- voces: Bach (audio real), Mozart y Tic (texto en pantalla) ----------
const Voz = {
  ext: (() => { try { return new Audio().canPlayType('audio/ogg; codecs="opus"') ? 'ogg' : 'mp3'; } catch (e) { return 'ogg'; } })(), /* Safari de iPhone/iPad: mp3 */
  txt: {}, dur: {}, actual: null, audios: new Set(),
  parar() { for (const a of Voz.audios) { try { a.pause(); } catch (e) { } } Voz.audios.clear(); Voz.actual = null; V.habla(false); V.cartelaOculta(); },
  // devuelve una promesa que termina cuando acaba la frase (en tiempo virtual)
  decir(quien, id, op) {
    op = op || {};
    const texto = (op.texto || (quien === 'bach' ? Voz.txt[id] : (Voz.txtOtros[id] || Voz.txt[id])) || id), real = Voz.dur[id] ? Voz.dur[id] : quien === 'bach' ? (Voz.dur[id] || Math.max(1.5, texto.length * .07)) : Math.max(2.4, texto.length * .075);
    const rate = /^b-gui-00[15]$|^b-c1-(067|068|103|104)$/.test(id) ? .92 : 1; /* instrucciones de las hojas: un poquito más despacio (Daniel, 11-dic) */ const real2 = real / rate, dur = T.vel > 1 ? Math.min(real2, .3 * T.vel) : real2;
    lg('frase', { id, quien });
    C.frases = C.frases || []; C.frases.push(id);
    if (quien === 'bach') { V.habla(true); try { Portada.duck(true); } catch (e) { } } else { V.cartela(quien, texto); if (!Voz.dur[id]) Pers.texto(quien, texto, dur); } // Mozart y Tic (sin voz): la boca sigue las sílabas del texto
    if (Q.get('subtitulos') === '1' && quien === 'bach') V.subtitulo(texto);
    let a = null;
    if (Voz.dur[id] && !(window.__sinVoz)) {
      try { a = new Audio('voces/' + id + '.' + Voz.ext); a.volume = 1; if (rate !== 1) { a.preservesPitch = true; a.playbackRate = rate; } Voz.audios.add(a); Pers.voz(quien, a, texto, dur); const sinVoz = err => { if (err && err.name === 'AbortError') return; if (quien === 'bach' && !(op.sinSub)) V.subtitulo(texto); Voz.falla = (Voz.falla || 0) + 1; if (C.clase && C.clase.reg) C.clase.reg.vozFalla = (C.clase.reg.vozFalla || 0) + 1; lg('voz-falla', { id, err: (err && err.name) || 'error' }); if (err && err.name === 'NotAllowedError' && !C.gestoAudio) { try { V.toque.style.display = 'block'; } catch (e) { } } }; a.addEventListener('error', sinVoz); a.play().catch(sinVoz); if (T.vel > 1) T.en(.3 * T.vel, () => { try { a.pause(); } catch (e) { } }); } catch (e) { }
    }
    Voz.actual = { a, id };
    return M.espera((fin, p) => {
      const termina = () => { if (a) Voz.audios.delete(a); if (quien === 'bach') { V.habla(false); try { Portada.duck(false); } catch (e) { } } else if (!op.quedar) V.cartelaOculta(); V.subtitulo(null); Voz.actual = null; fin(); };
      p.x = T.en(dur + (op.pausa || 0.12), termina);
      Voz.actual.salta = () => { T.cancelar(p.x); try { a && a.pause(); } catch (e) { } termina(); }; // «Saltar frase» del modo padres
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
  const sim = Entrada.ultimoDispositivo === 'simulado' && ev.fuente === 'midi';
  const fuente = sim ? 'simulado' : ev.fuente;
  if (!ev.on) { Sost.alOff(ev.nota); Registro.suelta(ev.nota); if ((fuente === 'midi' || fuente === 'simulado') && Mus.modo() === 'app') A.ninoOff(ev.nota); return; }
  if (fuente !== 'midi' && fuente !== 'simulado') C.arr.teclado = true;
  if (!C.gestoAudio) { A.iniciar(); }
  const n = ev.nota, t = T.vt - A.lat(fuente) * T.vel; Sost.alOn(n);
  const e = { n, fuerza: ev.fuerza, t, fuente, tv: T.vt };
  C.cnt.notas = (C.cnt.notas || 0) + 1;
  { const M = C.manos = C.manos || { ult: null, seg: 0 }; if (M.ult != null) M.seg += Math.min(7, Math.max(0, T.vt - M.ult)); M.ult = T.vt; } // «manos en las teclas»: una nota hace menos de 7 s
  // lo que toca el niño suena en SU piano; solo el teclado del computador o el de pantalla suenan en la tablet,
  // y con «Piano de la app (Salamander)» también suena en la tablet lo que toca en su piano MIDI
  if (fuente === 'teclado' || fuente === 'pantalla') A.piano(n, ev.fuerza || 90, 0, 1, { local: true });
  else if (Mus.modo() === 'app') A.ninoOn(n, ev.fuerza || 90);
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
function primerGesto() { C.gestoAudio = true; A.iniciar(); try { Salida.iniciar(); } catch (e) { } try { Portada.arrancaTrasGesto(); } catch (e) { } try { Entrada.iniciarMidi && Entrada.estado === 'sin-midi' && Entrada.iniciarMidi(); } catch (e) { } const t = $('#toque-sonido'); if (t) t.style.display = 'none'; }
['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, primerGesto, { capture: true, once: false }));

// ---------- pausa ----------
// modo padres: Pausa.abrir('padres', { tecla: false }): congela reloj, voces y música; NINGUNA tecla ni el tiempo la reanudan (solo «Seguir» de la barra)
const Pausa = {
  abrir(motivo, op) {
    if (C.pausa || C.pantalla === 'logo') return; op = op || {};
    C.pausa = { motivo, tecla: op.tecla !== false, cable: !!op.cable }; T.congelado = 1; A.suspender(); pausarVoces(true); lg('pausa', { motivo });
    C.cnt.pausas = (C.cnt.pausas || 0) + 1; if (C.clase) { (C.clase.reg.pausas = C.clase.reg.pausas || []).push({ motivo, t: +T.vt.toFixed(1), momento: C.clase.idx }); }
    V.pausaUI(true, op);
  },
  seguir() { if (!C.pausa) return; const p = C.pausa; C.pausa = null; T.congelado = 0; A.reanudar(); pausarVoces(false); V.pausaUI(false); V.oscuro(false); lg('seguir', {});
    /* tras la pausa sola (vela) el momento sí empieza otra vez; botón, cable, cambio de pestaña o panel: sigue donde iba */
    if (p.motivo === 'sola') { if (C.clase && C.clase.enMomento) { C.accion = 'reiniciar'; C.clase.retomo = true; M.cancelar(); } } else { try { Quieto.reiniciar(); } catch (e) { } } },
  otra() { if (!C.pausa) return; C.pausa = null; T.congelado = 0; A.reanudar(); V.pausaUI(false); V.oscuro(false); if (C.clase && C.clase.enMomento) { C.accion = 'reiniciar'; M.cancelar(); } },
  otro() { if (!C.pausa) return; C.pausa = null; T.congelado = 0; A.reanudar(); V.pausaUI(false); V.oscuro(false); if (C.clase && C.clase.enMomento) { C.accion = 'otro'; M.cancelar(); } }, // «No soy yo»: vuelve a elegir niño sin guardar nada
  terminar() { if (!C.pausa) return; C.pausa = null; T.congelado = 0; A.reanudar(); V.pausaUI(false); V.oscuro(false); if (C.clase && C.clase.enMomento) { C.accion = 'terminar'; M.cancelar(); } },
};
document.addEventListener('visibilitychange', () => { if (document.hidden && C.clase && C.clase.enMomento && !C.pausa) Pausa.abrir('auto'); });
// ---------- modo padres (la barra vive en vistas.js · V.padres) ----------
const Padres = {
  activa() { return !!(C.pausa && C.pausa.motivo === 'padres'); },
  enClase() { return !!(C.clase && C.pantalla === 'clase' && !C.clase.libre); },
  atajos() { return !!(Q.get('sim') || Q.get('padres')); }, // P y → solo para pruebas en computador
  // sello 3 s durante una clase: pausa de apuntes + barra
  abrir() {
    if (!Padres.enClase() || C.panel) return;
    if (!C.pausa) Pausa.abrir('padres', { tecla: false, padres: true });
    else if (C.pausa.motivo !== 'padres') { C.pausa.motivo = 'padres'; C.pausa.tecla = false; C.pausa.cable = false; V.pausaUI(false); V.oscuro(false); V.vela(false); lg('pausa', { motivo: 'padres' }); }
    V.padres.mostrar(true); lg('padres', { que: 'abrir' });
  },
  // sigue en el PASO ACTUAL: no cancela nada, solo descongela (la frase, el reloj y la música siguen donde iban)
  seguir() {
    if (!Padres.activa()) return; V.padres.mostrar(false); V.padres.cinta(false); C.pausa = null; T.congelado = 0; A.reanudar(); pausarVoces(false); lg('seguir', { que: 'padres', paso: C.arr.paso || null });
    Quieto.reiniciar();
  },
  frase() { if (Padres.activa() && Voz.actual && Voz.actual.salta) { lg('padres', { que: 'saltar-frase' }); Voz.actual.salta(); } },
  // saltar / ir: cierra el momento y sigue pausado en el nuevo (papá decide cuándo «Seguir»)
  ir(dest) {
    if (!Padres.activa() || !C.clase || !C.clase.enMomento) return; const N = LECCIONES[C.clase.tipo].momentos.length; dest = Math.max(0, Math.min(N - 1, dest));
    C.accion = 'ir'; C.accionA = dest; lg('padres', { que: 'ir', de: C.clase.idx, a: dest }); M.cancelar();
  },
  saltar() { if (C.clase) Padres.ir(C.clase.idx + 1); },
  anterior() { if (C.clase) Padres.ir(Math.max(0, C.clase.idx - 1)); },
  terminar() { if (!Padres.activa()) return; V.padres.mostrar(false); V.padres.cinta(false); lg('padres', { que: 'terminar' }); Pausa.terminar(); },
  panel() { if (!Padres.activa()) return; V.padres.mostrar(false); Panel.abrir(); },
};
let wl = null;
async function wakeLock(si) { try { if (si && navigator.wakeLock) wl = await navigator.wakeLock.request('screen'); else if (wl) { await wl.release(); wl = null; } } catch (e) { } }
