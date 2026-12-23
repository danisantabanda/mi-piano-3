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
  if (C.pantalla === 'portada') { if (!Sim.pn && dt >= 2.2 && Esc.libre) { Sim.pn = 1; simTocar(60); } return; } else Sim.pn = 0;
  if (C.pantalla === 'quien') {
    if (!a.quienListo) return; const nota = Sim.quien === 'david' ? 48 : 72;
    if (Sim.qn === 0 && dt >= 1.5) { Sim.qn = 1; Sim.tq = T.vt; simTocar(nota); } else if (Sim.qn === 1 && T.vt - Sim.tq >= 2.8) { Sim.qn = 2; simTocar(nota); } return;
  } else Sim.qn = 0;
  if (!C.clase || tipo === 'quieto') return;
  if (tipo === 'aporrea' && !a.control) { if (T.vt - Sim.lastAp >= 1.6) { Sim.lastAp = T.vt; const x = 50 + Math.floor(rnd1() * 30); simTocar(x); T.en(.05, () => simTocar(x + 2 + Math.floor(rnd1() * 5)), true); T.en(.1, () => simTocar(x + 7), true); } return; }
  if (a.control) { if (!Sim.ok && dt >= (tipo === 'duda' ? 6 : 1.5)) { Sim.ok = 1; simTocar(G.d.calib.hi); } else if (Sim.ok && dt > 12 && !(dt % 1 > .5)) { /* por si se perdió */ if (dt > 30) { Sim.ok = 0; Sim.desde = T.vt - 3; } } return; }
  const esp = a.esperando || []; if (!esp.length) return;
  const idx = a.idx || 0, fz = simFuerza();
  if (a.modo === 'tempo' && a.pulsos) {
    if (tipo === 'duda') return; if (Sim.serieT === a.serial) return; Sim.serieT = a.serial; let malo = tipo === 'bueno' && rnd1() < .08 ? Math.floor(rnd1() * esp.length) : -1;
    a.pulsos.forEach((p, j) => { if (esp[j] == null) return; /* silencio: el niño bueno no toca */ const n = j === malo ? esp[j] + 3 : esp[j], jit = (rnd1() - .5) * .14; T.en(Math.max(0, p - T.vt + jit), () => { if (C.arr.serial === Sim.serieT) simTocar(n, fz); }, true); });
    return;
  }
  if (a.modo === 'ritmo' && tipo !== 'duda') {
    if (Sim.serieR === a.serial) return; Sim.serieR = a.serial; const g = 1.0; esp.forEach((n, j) => T.en(1.2 + j * g * (1 + (rnd1() - .5) * .08), () => { if (C.arr.serial === Sim.serieR) simTocar(n, fz); }, true)); return;
  }
  if (idx >= esp.length) return;
  if (Sim.ok === 0 && dt >= Sim.d) { const malo = tipo === 'bueno' && a.modo !== 'diag-do' && a.modo !== 'guia' && a.modo !== 'casilla' && !a.diag && rnd1() < .08; Sim.ok = malo ? 1 : 2; Sim.t = T.vt; simTocar(malo ? esp[idx] + 3 : esp[idx], fz, a.sostSeg ? a.sostSeg + .5 : undefined); }
  else if (Sim.ok === 1 && T.vt - Sim.t >= 2) { Sim.ok = 2; Sim.t = T.vt; simTocar(esp[idx], fz, a.sostSeg ? a.sostSeg + .5 : undefined); }
  else if (Sim.ok === 2 && T.vt - Sim.t >= 5 && a.modo !== 'guia' && a.modo !== 'casilla') { Sim.t = T.vt; simTocar(esp[idx], fz, a.sostSeg ? a.sostSeg + .5 : undefined); }
}
// las pausas congelan el reloj: el niño simulado responde con un reloj real
let simPausaT = 0;
setInterval(() => { if (!Sim.activo || Sim.tipo === 'nada' || Sim.tipo === 'quieto') { simPausaT = 0; return; } if (C.pausa && C.pausa.tecla && C.pausa.motivo !== 'boton') { simPausaT = simPausaT || performance.now(); if (performance.now() - simPausaT > 900) { simPausaT = 0; Entrada.bytes([0x90, G.d.calib.hi, 90], performance.now(), 'midi', 'simulado'); Entrada.bytes([0x80, G.d.calib.hi, 0], performance.now(), 'midi', 'simulado'); } } else simPausaT = 0; }, 200);
T.en(.25, simPoll, true);
window.__clase = {
  listo: false,
  estado(completo) { const a = C.arr; return { pantalla: C.pantalla, nino: C.clase ? C.clase.nino : C.quien || null, leccion: C.clase ? C.clase.tipo : null, momento: C.clase ? C.clase.momento : null, momentoIdx: C.clase ? C.clase.idx : null, paso: a.paso || null, modo: a.modo || null, esperando: (a.esperando || []).slice(), pausa: C.pausa ? C.pausa.motivo : null, vt: +T.vt.toFixed(1), vel: T.vel, dia: Dia.hoy(), cnt: Object.assign({}, C.cnt), ultimaClase: C.ultimaClase || null, reposo: !!C.reposo, vela: !!(C.clase && C.clase.velaApagada), log: completo ? C.log.slice() : C.log.slice(-60) }; },
  fecha(f) { Dia.fijo = f; G.d.diaFijo = f; G.guardar(); },
  hechas(n, ids) { if (!navigator.webdriver && !Q.get('sim')) return; const k = G.d.ninos[n]; k.hechas = ids.map(id => ({ id, fecha: '2027-01-25' })); k.ultima = '2027-01-25'; Object.keys(k.conoce).forEach(x => { k.conoce[x] = true; }); G.guardar(); },
  vel(x) { T.vel = Math.max(1, +x || 1); },
  reset() { try { localStorage.removeItem(G.k); sessionStorage.clear(); } catch (e) { } location.reload(); },
  nino(tipo, quien) { if (!navigator.webdriver && !Q.get('sim')) return; /* el niño simulado SOLO existe en pruebas automáticas (navegador de prueba o ?sim=1), nunca en la app real */ Sim.tipo = tipo || 'bueno'; Sim.quien = quien || 'sarah'; Sim.activo = Sim.tipo !== 'nada' || true; Sim.sig = ''; Sim.qn = 0; Sim.pn = 0; Sim.serieR = Sim.serieT = -1; lg('nino', { tipo: Sim.tipo, quien: Sim.quien }); },
  // choques(): para Bach y Tic visibles (cajas reales), ¿se salen de la pantalla o los tapa (>8 % de su área) algo con z mayor?
  choques() {
    const E = V.E, er = E.getBoundingClientRect(), k = er.width / 1280, out = [];
    const caja = e => { const r = e.getBoundingClientRect(); return { x0: (r.left - er.left) / k, y0: (r.top - er.top) / k, x1: (r.right - er.left) / k, y1: (r.bottom - er.top) / k }; };
    const vis = e => { if (!e) return false; for (let n = e; n && n !== E; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .3) return false; } const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; };
    const zde = e => { let n = e; while (n && n !== E) { const z = getComputedStyle(n).zIndex; if (z !== 'auto') return +z; n = n.parentElement; } return 0; };
    const nombre = e => e.id ? '#' + e.id : (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : e.tagName);
    const sujetos = [['bach', V.pj.bach], ['tic', V.pj.tic]].concat(V.est.duo && C.clase ? [['nino', V.pj[C.clase.nino]]] : []).filter(([, e]) => vis(e)); // en el dúo también se vigila al niño que toca: ni se sale ni lo tapa la partitura
    // candidatos: todo lo que cuelga de #esc y no es fondo ni capa; los sprites de la capa de personajes cuentan por separado
    const cand = []; [...E.children].forEach(e => { if (e === V.capaPj || e.classList.contains('bg') || e.id === 'oscuro') return; if (vis(e)) cand.push(e); });
    [...V.capaPj.children].forEach(e => { if (vis(e)) cand.push(e); });
    // y las pantallas internas (cartela de ya-hizo, etc.) no tapan a nadie: solo se miran los elementos directos y los sprites
    sujetos.forEach(([q, e]) => {
      if (e.getAnimations().some(an => ['left', 'top', 'opacity'].includes(an.transitionProperty))) return; // en pleno desplazamiento: se mide cuando se asienta
      let b = caja(e); const body = b, zs = zde(e); let pend = null;
      // el péndulo es parte de Tic: su caja (varilla + bola) se suma a la de Tic, y no debe meterse en el teclado
      if (q === 'tic' && vis(V.pj.ticp)) { const rod = V.pj.ticp.firstChild, r1 = caja(rod), r2 = caja(rod.firstChild); pend = { x0: Math.min(r1.x0, r2.x0), y0: Math.min(r1.y0, r2.y0), x1: Math.max(r1.x1, r2.x1), y1: Math.max(r1.y1, r2.y1), z: zde(V.pj.ticp) }; b = { x0: Math.min(b.x0, pend.x0), y0: Math.min(b.y0, pend.y0), x1: Math.max(b.x1, pend.x1), y1: Math.max(b.y1, pend.y1) }; }
      if (b.x0 < -2 || b.y0 < -2 || b.x1 > 1282 || b.y1 > V.H + 2) out.push({ quien: q, tipo: 'fuera', caja: [b.x0, b.y0, b.x1, b.y1].map(Math.round) });
      if (pend && V.kbVisible && pend.y1 > V.kbTop() + .5) out.push({ quien: q, tipo: 'pendulo-sobre-teclado', pct: Math.round(pend.y1 - V.kbTop()), por: 'péndulo baja a ' + Math.round(pend.y1) + ' y el teclado empieza en ' + Math.round(V.kbTop()) });
      const rs = [];
      cand.forEach(c => { if (c === e || c === V.pj[q === 'tic' ? 'ticp' : '__']) return; if (c.classList.contains('pant') && !c.classList.contains('on')) return; if (zde(c) <= zs) return; if (c.getAnimations().some(an => an.transitionProperty === 'opacity' && an.playState === 'running')) return; if (c.classList.contains('pant')) return; if (['sello', 'btn-pausa', 'tira'].includes(c.id)) return; const r = caja(c); rs.push({ c, r, z: zde(c) }); });
      const dentro = (p, r) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;
      let tapados = 0, N = 30, por = {};
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = { x: b.x0 + (i + .5) / N * (b.x1 - b.x0), y: b.y0 + (j + .5) / N * (b.y1 - b.y0) }; const zp = pend && dentro(p, pend) && !dentro(p, body) ? pend.z : zs; const hit = rs.find(h => h.z > zp && dentro(p, h.r)); if (hit) { tapados++; const nm = nombre(hit.c); por[nm] = (por[nm] || 0) + 1; } }
      const pc = tapados / (N * N);
      if (pc > .08) out.push({ quien: q, tipo: 'tapado', pct: Math.round(pc * 100), por: Object.keys(por).map(n => n + ' ' + Math.round(por[n] / (N * N) * 100) + '%').join(', ') });
    });
    // escena del dúo: se ve al niño que toca (izquierda) y a Mozart (derecha); la partitura grande no la tapa ninguna cartela ni personaje
    if (V.est.duo) {
      ['bach', 'tic'].forEach(q => { if (q === 'tic' && V.est.tic && V.est.tic.cuenta) return; /* Tic cuenta a propósito en la última vuelta */ const e = V.pj[q], apaga = x => !x || x.getAnimations().some(an => an.transitionProperty === 'opacity' && an.playState === 'running'); /* aún desvaneciéndose de la escena anterior: no cuenta */ if ((vis(e) && !apaga(e)) || (q === 'tic' && vis(V.pj.ticp) && !apaga(V.pj.ticp))) out.push({ quien: q, tipo: 'no-debe-verse-en-el-duo' }); });
      if (Part.visible && Part.cv && vis(Part.cv)) { const pb = caja(Part.cv), area = (pb.x1 - pb.x0) * (pb.y1 - pb.y0); const choca = (nombre, b) => { const w = Math.min(pb.x1, b.x1) - Math.max(pb.x0, b.x0), h = Math.min(pb.y1, b.y1) - Math.max(pb.y0, b.y0); if (w > 0 && h > 0 && w * h / area > .015) out.push({ quien: nombre, tipo: 'sobre-partitura', pct: Math.round(w * h / area * 100) }); };
        if (V.cartelaE && vis(V.cartelaE)) choca('cartela', caja(V.cartelaE)); if (vis(V.pal)) choca('palabras', caja(V.pal)); const nn = C.clase && V.pj[C.clase.nino]; if (nn && vis(nn)) choca('nino', caja(nn)); }
    }
    return out;
  },
  piano() { return Mus.info(); }, midiLog() { return Salida.log.slice(); }, sfx() { return { cargados: Object.keys(Sfx.buf), lista: window.SFX_LISTA || [] }; },
  frases() { return (C.frases || []).slice(); },
  guardado() { return JSON.parse(JSON.stringify(G.d)); },
  pausar() { Pausa.abrir('boton', { tecla: false }); }, panel() { Panel.abrir(); },
};
// ---------- arranque ----------
(async function arrancar() {
  Voz.txt = (window.VOZ || {}).txt || {}; Voz.dur = (window.VOZ || {}).dur || {};
  V.iniciar();
  await Promise.all(ARTE.map(cargarImg)); prepararSprites(); try { await Pers.cargar(); } catch (e) { console.warn('hojas', e); }
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
  Entrada.alCambiar = () => {
    const hay = Entrada.dispositivos.length > 0; if (hay) C.arr.huboPiano = true;
    if (C.arr.huboPiano !== undefined && C.huboPiano2 && !hay && C.clase && C.clase.enMomento && !C.pausa) { Pausa.abrir('cable', { cable: true, tecla: false }); try { new Audio('voces/b-gen-011b.ogg').play().catch(() => { }); } catch (e) { } C.clase.cable = true; }
    else if (hay && C.pausa && C.pausa.cable) { try { new Audio('voces/b-gen-012.' + Voz.ext).play().catch(() => { }); } catch (e) { } Pausa.seguir(); }
    if (hay) C.huboPiano2 = true;
  };
  const alCamb = Entrada.alCambiar; Entrada.alCambiar = () => { alCamb && alCamb(); try { Salida.buscar(); } catch (e) { } };
  try { Entrada.iniciarMidi(); } catch (e) { } try { Salida.iniciar(); } catch (e) { }
  window.__clase.listo = true; C.listo = true; lg('listo', {});
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => { }); const hubo = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (hubo && !window.__recargo && (C.pantalla === 'logo' || C.pantalla === 'portada')) { window.__recargo = 1; location.reload(); } }); // versión nueva: si aún está en la portada, se recarga sola
  sesion().catch(e => { if (e !== CANCELA) console.error(e); });
})();
