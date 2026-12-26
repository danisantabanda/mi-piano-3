'use strict';
// =====================================================================
//  NIVEL DE DANIEL (dentro de la app): partitura dibujada por código y revisión de notas y ritmo.
//  Mismo estilo que el panel de papá. Las piezas salen de partituras reales (daniel/piezas.json → musica-daniel.js); la IA no compone.
//  Entrada: la de la app (piano MIDI, teclado del computador o teclado en pantalla) vía Esc.libre.
// =====================================================================
const Daniel = (() => {
const q = id => document.getElementById(id);
const NOMBRES_D = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const nom = n => NOMBRES_D[((n % 12) + 12) % 12];
const D = { abierto: false, cat: 'bartok', pz: null, modo: null, tempo: 72, est: {}, notas: [], idx: null, errores: 0, corre: 0, nombres: false, bm: 4, total: 0, cursor: null, jugadas: [], t0: null };
let ac = null, prevLibre = null;
const audio = () => { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); return ac; };
const cvEl = () => q('dn-cv');
// todo lo que programamos (notas de «Escuchar», metrónomo) sale por un solo bus: «Parar» lo corta de golpe y evita que suene encima de lo siguiente
let bus = null;
const salida = () => { const a = audio(); if (!bus) { bus = a.createGain(); bus.connect(a.destination); } return bus; };
const silencio_ya = () => { if (bus) { try { bus.disconnect(); } catch (e) { } bus = null; } };
function tono(midi, t = 0, dur = 1.1, vol = .2) {
  const a = audio(), f = 440 * Math.pow(2, (midi - 69) / 12), t0 = a.currentTime + t, g = a.createGain();
  g.connect(salida()); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .008); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
  [['triangle', 1, 1], ['sine', 2, .25], ['sine', 3, .08]].forEach(([ty, m, v]) => { const o = a.createOscillator(), gg = a.createGain(); o.type = ty; o.frequency.value = f * m; gg.gain.value = v; o.connect(gg); gg.connect(g); o.start(t0); o.stop(t0 + dur + .05); });
}
function clic(t, fuerte) {
  const a = audio(), t0 = a.currentTime + t, o = a.createOscillator(), g = a.createGain(); o.frequency.value = fuerte ? 1500 : 1000; o.connect(g); g.connect(salida());
  g.gain.setValueAtTime(.16, t0); g.gain.exponentialRampToValueAtTime(.0005, t0 + .06); o.start(t0); o.stop(t0 + .08);
}
// espaciado de las notas de un compás: cada nota recibe espacio según su duración (d^0,65), para que las cortas no se amontonen;
// y el cabezal sigue fluido: se mueve de nota en nota (de onset a onset, también al cambiar de compás) y solo salta al cambiar de línea
const posX = (m, mx, mw, pad) => { const w = m.map(n => Math.pow(n[1], .65)), tot = w.reduce((a, b) => a + b, 0) || 1, ava = mw - 2 * pad - 8; let c = 0; return w.map(v => { const x = mx + pad + (c / tot) * ava; c += v; return x; }); };
function cursorX(b, finFila, xFin) { // D.pts = [[beat, x, fila], …] en orden; finFila(fila) = beat donde termina esa fila
  const P = D.pts || []; if (!P.length) return null; let i = 0; for (let q = 0; q < P.length; q++) { if (P[q][0] <= b) i = q; else break; }
  const a = P[i], nx = P[i + 1]; let t1, x1; if (nx && nx[2] === a[2]) { t1 = nx[0]; x1 = nx[1]; } else { t1 = finFila(a[2]); x1 = xFin; }
  return { x: a[1] + (x1 - a[1]) * Math.max(0, Math.min(1, (b - a[0]) / Math.max(1e-6, t1 - a[0]))), fila: a[2] };
}
function aplana(p) {
  const n = []; const bm = p.compas[0] * 4 / p.compas[1];
  p.medidas.forEach((m, mi) => { let s = 0; m.forEach(([midi, d], k) => { n.push({ mi, k, midi, t: mi * bm + s, d, silencio: !midi }); s += d; }); });
  return { notas: n, bm, total: p.medidas.length * bm };
}
const sonoras = () => D.notas.filter(x => !x.silencio);

// ---------- dibujo ----------
const S = 11;
function clave(c, x, yG) {
  c.save(); c.translate(x, yG); c.strokeStyle = '#2c1a0c'; c.fillStyle = '#2c1a0c'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round'; const s = S;
  c.beginPath(); c.moveTo(.1 * s, 3.2 * s); c.lineTo(.1 * s, -3.4 * s); c.bezierCurveTo(.1 * s, -5.6 * s, 1.9 * s, -5.6 * s, 1.7 * s, -3.6 * s);
  c.bezierCurveTo(1.5 * s, -1.9 * s, -1.9 * s, -1.4 * s, -1.7 * s, .8 * s); c.bezierCurveTo(-1.5 * s, 2.3 * s, .9 * s, 2.4 * s, 1.2 * s, .6 * s);
  c.bezierCurveTo(1.5 * s, -1.2 * s, -.6 * s, -1.6 * s, -.7 * s, .2 * s); c.stroke();
  c.beginPath(); c.moveTo(.1 * s, 3.2 * s); c.bezierCurveTo(.1 * s, 4.4 * s, -1.2 * s, 4.6 * s, -1.2 * s, 3.5 * s); c.stroke();
  c.beginPath(); c.arc(-1.2 * s, 3.5 * s, .35 * s, 0, 7); c.fill(); c.restore();
}
const COL = { ok: '#1f7a43', mal: '#b3261e', tarde: '#b87d0c', pronto: '#b87d0c', falta: '#8a8398', sig: '#e0a21a' };
function dibujar() {
  const p = D.pz, cv = cvEl(); if (!p) return; if (p.gran) return dibujarGran();
  const W = Math.max(520, cv.parentElement.clientWidth - 12), por = 4, filas = Math.ceil(p.medidas.length / por), sep = 128, H = filas * sep + 40, dpr = window.devicePixelRatio || 1;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); D.pts = [];
  const bm = D.bm, x0 = 20, xIni = 100, xFin = W - 16, mw = (xFin - xIni) / por; D.geo = { por, sep, xIni, mw, bm, W };
  for (let f = 0; f < filas; f++) {
    const yb = 60 + f * sep + 4 * S; c.strokeStyle = '#4a3220'; c.lineWidth = 1.2;
    for (let l = 0; l < 5; l++) { c.beginPath(); c.moveTo(x0, yb - l * S); c.lineTo(xFin, yb - l * S); c.stroke(); }
    c.beginPath(); c.moveTo(x0, yb); c.lineTo(x0, yb - 4 * S); c.stroke(); clave(c, x0 + 26, yb - S);
    if (f === 0) { c.fillStyle = '#1b1626'; c.font = '800 30px "Cormorant Garamond",serif'; c.textAlign = 'center'; c.fillText(p.compas[0], x0 + 66, yb - 2 * S - 2); c.fillText(p.compas[1], x0 + 66, yb - 2); }
  }
  p.medidas.forEach((m, mi) => {
    const f = Math.floor(mi / por), k = mi % por, mx = xIni + k * mw, yb = 60 + f * sep + 4 * S;
    c.strokeStyle = '#4a3220'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(mx + mw, yb); c.lineTo(mx + mw, yb - 4 * S); c.stroke();
    if (mi === p.medidas.length - 1) { c.lineWidth = 4; c.beginPath(); c.moveTo(mx + mw + 4, yb); c.lineTo(mx + mw + 4, yb - 4 * S); c.stroke(); }
    c.fillStyle = 'rgba(60,40,20,.6)'; c.font = '700 14px Alegreya,serif'; c.textAlign = 'left'; c.fillText(mi + 1, mx + 4, yb - 4 * S - 22);
    const pad = Math.min(24, mw * .14);
    let s = 0; const PX = posX(m, mx, mw, pad); m.forEach(([midi, d, dia, alt], i) => {
      D.pts.push([mi * bm + s, PX[i], f]); const x = PX[i], y = yb - (dia - 30) * S / 2, est = D.est[mi + ':' + i], col = est ? COL[est] || '#2c1a0c' : '#2c1a0c';
      s += d; if (!midi) { silencio(c, x, yb, d); return; }
      if (D.idx !== null && D.modo === 'paso' && D.notas.length && sonoras()[D.idx] && sonoras()[D.idx].mi === mi && sonoras()[D.idx].k === i) { c.save(); c.fillStyle = 'rgba(255,208,70,.5)'; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); c.restore(); }
      c.strokeStyle = '#2c1a0c'; c.lineWidth = 1.4; if (dia <= 28) for (let l = 28; l >= dia; l -= 2) { const yy = yb - (l - 30) * S / 2; c.beginPath(); c.moveTo(x - 11, yy); c.lineTo(x + 11, yy); c.stroke(); }
      if (dia >= 40) for (let l = 40; l <= dia; l += 2) { const yy = yb - (l - 30) * S / 2; c.beginPath(); c.moveTo(x - 11, yy); c.lineTo(x + 11, yy); c.stroke(); }
      c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 2;
      if (alt) { c.font = '700 20px serif'; c.textAlign = 'right'; c.fillText(alt === '#' ? '♯' : '♭', x - 12, y + 6); }
      c.save(); c.translate(x, y); c.rotate(-.35); c.beginPath(); c.ellipse(0, 0, 7.6, 5.4, 0, 0, 7); if (d >= 2) { c.lineWidth = 2.2; c.stroke(); } else c.fill(); c.restore();
      if (d < 4) { const ab = dia >= 34, sx = ab ? x - 7 : x + 7, ey = ab ? y + 34 : y - 34; c.beginPath(); c.moveTo(sx, y); c.lineTo(sx, ey); c.stroke();
        const bandera = d < 1 ? (d <= .25 ? 2 : 1) : 0; for (let b = 0; b < bandera; b++) { const dy = (ab ? -1 : 1) * b * 6; c.beginPath(); c.moveTo(sx, ey + dy); c.quadraticCurveTo(sx + 10, ey + dy + (ab ? -8 : 8), sx + 8, ey + dy + (ab ? -16 : 16)); c.stroke(); } }
      if ([3, 1.5, .75, .375].includes(d)) { c.beginPath(); c.arc(x + 13, y - 3, 2.2, 0, 7); c.fill(); }
      if (D.nombres) { c.fillStyle = '#7a4a0e'; c.font = '700 13px Andika,sans-serif'; c.textAlign = 'center'; c.fillText(nom(midi), x, yb + 30); }
    });
  });
  if (D.cursor != null) { const cu = cursorX(D.cursor, f => Math.min(p.medidas.length, (f + 1) * por) * bm, xFin); if (cu) { const x = cu.x, yb = 60 + cu.fila * sep + 4 * S;
    c.save(); c.strokeStyle = '#e0a21a'; c.lineWidth = 3; c.shadowColor = '#ffcf3a'; c.shadowBlur = 10; c.beginPath(); c.moveTo(x, yb - 4 * S - 18); c.lineTo(x, yb + 40); c.stroke(); c.restore(); } }
}

// ---------- el pentagrama del libro de Pozzoli: dos pentagramas unidos, clave de Do en el centro; se ven dos sistemas a la vez ----------
function filaDe(mi) { let a = 0; for (let r = 0; r < D.pz.filas.length; r++) { a += D.pz.filas[r].n; if (mi < a) return r; } return D.pz.filas.length - 1; }
function claveDo(c, x, yc, st) {
  c.save(); c.strokeStyle = '#2c1a0c'; c.fillStyle = '#2c1a0c'; const h = 4 * st; c.lineCap = 'round';
  c.fillRect(x, yc - h, 3.2, 2 * h); c.fillRect(x + 6, yc - h, 1.3, 2 * h); c.lineWidth = 2.4;
  [-1, 1].forEach(sg => { c.beginPath(); c.moveTo(x + 9, yc + sg * 3.2 * st); c.bezierCurveTo(x + 22, yc + sg * 5 * st, x + 22, yc + sg * .6 * st, x + 10, yc + sg * .9 * st); c.stroke(); c.beginPath(); c.arc(x + 19, yc + sg * 2 * st, 1.9, 0, 7); c.fill(); });
  c.restore();
}
function dibujarGran() {
  const p = D.pz, cv = cvEl(), F = p.filas, dpr = window.devicePixelRatio || 1, st = 4.8, W = Math.max(520, cv.parentElement.clientWidth - 12), sysH = 36 * st, bm = D.bm;
  if (D.modo === 'paso' || D.modo === 'tempo' || D.modo === 'oir') { let foco = null; if (D.modo === 'paso' && D.idx != null && sonoras()[D.idx]) foco = sonoras()[D.idx].mi; else if (D.cursor != null) foco = Math.max(0, Math.min(p.medidas.length - 1, Math.floor(D.cursor / bm))); if (foco != null) D.pag = Math.floor(filaDe(foco) / 2) * 2; }
  D.pag = Math.max(0, Math.min(F.length - 1, D.pag || 0)); D.pag -= D.pag % 2;
  const r0 = D.pag, filas = F.slice(r0, r0 + 2), H = filas.length * sysH + 12; let m0 = 0; for (let r = 0; r < r0; r++) m0 += F[r].n;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); D.pts = [];
  const x0 = 24, xIni = 84, xFin = W - 16; let mi = m0;
  filas.forEach((f, k) => {
    const yc = 6 + k * sysH + sysH / 2, mw = (xFin - xIni) / f.n, y = pos => yc - pos * st;
    c.strokeStyle = '#4a3220'; c.lineWidth = 1.1;
    [1, -1].forEach(sg => { for (let j = 0; j < 5; j++) { const yy = y(sg * (f.g + 2 * j)); c.beginPath(); c.moveTo(x0, yy); c.lineTo(xFin, yy); c.stroke(); } });
    if (f.punteada) { c.save(); c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x0 + 40, yc); c.lineTo(xFin, yc); c.stroke(); c.restore(); }
    c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, y(f.g + 8)); c.lineTo(x0, y(-f.g - 8)); c.stroke(); c.beginPath(); c.moveTo(x0 - 5, y(f.g + 8)); c.quadraticCurveTo(x0 - 11, yc, x0 - 5, y(-f.g - 8)); c.stroke();
    claveDo(c, x0 + 10, yc, st);
    if (r0 + k === 0) { c.fillStyle = '#1b1626'; c.font = '800 21px "Cormorant Garamond",serif'; c.textAlign = 'center'; [1, -1].forEach(sg => { c.fillText(p.compas[0], x0 + 56, y(sg * (f.g + 5)) - 1); c.fillText(p.compas[1], x0 + 56, y(sg * (f.g + 1)) + 10); }); }
    for (let n = 0; n < f.n; n++, mi++) {
      const mx = xIni + n * mw, m = p.medidas[mi], pad = Math.min(16, mw * .2);
      c.strokeStyle = '#4a3220'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(mx + mw, y(f.g + 8)); c.lineTo(mx + mw, y(-f.g - 8)); c.stroke();
      if (mi === p.medidas.length - 1) { c.lineWidth = 3.6; c.beginPath(); c.moveTo(mx + mw + 3, y(f.g + 8)); c.lineTo(mx + mw + 3, y(-f.g - 8)); c.stroke(); }
      c.fillStyle = 'rgba(60,40,20,.55)'; c.font = '700 11px Alegreya,serif'; c.textAlign = 'left'; c.fillText(mi + 1, mx + 3, y(f.g + 8) - 4);
      let s2 = 0; const PX = posX(m, mx, mw, pad); m.forEach(([midi, d, dia], i) => {
        D.pts.push([mi * bm + s2, PX[i], k]); const x = PX[i], pos = dia - 28, yy = y(pos), est = D.est[mi + ':' + i], col = est ? COL[est] || '#2c1a0c' : '#2c1a0c'; s2 += d;
        if (!midi) { c.fillStyle = '#2c1a0c'; if (d >= 4) c.fillRect(x - 7, y(f.g + 2) , 14, 4); else if (d >= 2) c.fillRect(x - 7, y(f.g + 2) - 4, 14, 4); else { c.lineWidth = 2; c.strokeStyle = '#2c1a0c'; c.beginPath(); c.moveTo(x - 3, y(f.g + 6)); c.lineTo(x + 3, y(f.g + 4)); c.lineTo(x - 3, y(f.g + 2)); c.lineTo(x + 2, y(f.g)); c.stroke(); } return; }
        if (D.modo === 'paso' && D.idx != null && sonoras()[D.idx] && sonoras()[D.idx].mi === mi && sonoras()[D.idx].k === i) { c.save(); c.fillStyle = 'rgba(255,208,70,.55)'; c.beginPath(); c.arc(x, yy, 14, 0, 7); c.fill(); c.restore(); }
        c.strokeStyle = '#2c1a0c'; c.lineWidth = 1.2; const lw = d >= 4 ? 12 : 9;
        if (Math.abs(pos) >= f.g + 9) for (let l = f.g + 10; l <= Math.abs(pos) + 1; l += 2) { const yl = y(Math.sign(pos) * l); c.beginPath(); c.moveTo(x - lw, yl); c.lineTo(x + lw, yl); c.stroke(); }
        if (pos === 0 && !f.punteada) { c.beginPath(); c.moveTo(x - lw, yc); c.lineTo(x + lw, yc); c.stroke(); }
        c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 2;
        if (d >= 4) { c.beginPath(); c.ellipse(x, yy, 9.5, 6, 0, 0, 7); c.lineWidth = 2.4; c.stroke(); c.beginPath(); c.ellipse(x, yy, 3.6, 5.2, .5, 0, 7); c.lineWidth = 1.6; c.stroke(); }
        else { c.save(); c.translate(x, yy); c.rotate(-.35); c.beginPath(); c.ellipse(0, 0, 7, 4.8, 0, 0, 7); if (d >= 2) { c.lineWidth = 2; c.stroke(); } else c.fill(); c.restore();
          const ab = pos >= 0, sx = ab ? x - 6.5 : x + 6.5, ey = ab ? yy + 30 : yy - 30; c.beginPath(); c.moveTo(sx, yy); c.lineTo(sx, ey); c.stroke(); }
        if ($n()) { c.fillStyle = '#7a4a0e'; c.font = '700 11px Andika,sans-serif'; c.textAlign = 'center'; c.fillText(nom(midi), x, y(-f.g - 8) + 13); }
      });
    }
    if (D.cursor != null && k === 0) { const fin = r => { let a = 0; for (let q = 0; q <= r0 + r; q++) a += F[q].n; return a * bm; }, cu = cursorX(D.cursor, fin, xFin); if (cu) { const kk = cu.fila, y2 = 6 + kk * sysH + sysH / 2, g2 = filas[kk].g; c.save(); c.strokeStyle = '#e0a21a'; c.lineWidth = 2.6; c.shadowColor = '#ffcf3a'; c.shadowBlur = 8; c.beginPath(); c.moveTo(cu.x, y2 - (g2 + 9) * st); c.lineTo(cu.x, y2 + (g2 + 9) * st); c.stroke(); c.restore(); } }
  });
  c.fillStyle = 'rgba(60,40,20,.55)'; c.font = 'italic 700 12px Alegreya,serif'; c.textAlign = 'right'; c.fillText('líneas ' + (r0 + 1) + '–' + Math.min(F.length, r0 + 2) + ' de ' + F.length, W - 8, H - 2);
}
const $n = () => D.nombres;

function silencio(c, x, yb, d) {
  c.fillStyle = '#2c1a0c'; c.strokeStyle = '#2c1a0c';
  if (d >= 3) c.fillRect(x - 8, yb - 3 * S, 16, 6); else if (d >= 2) c.fillRect(x - 8, yb - 2 * S - 6, 16, 6);
  else { c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 4, yb - 3.4 * S); c.lineTo(x + 4, yb - 2.6 * S); c.lineTo(x - 4, yb - 1.8 * S); c.lineTo(x + 3, yb - 1.1 * S); c.stroke(); }
}


function msg(t, c) { const m = q('dn-msg'); if (m) { m.textContent = t; m.style.color = c || '#7a4a0e'; } }
// ---------- paso a paso ----------
function paso(midi) {
  const s = sonoras(), n = s[D.idx]; if (!n) return;
  if (midi === n.midi) { D.est[n.mi + ':' + n.k] = D.fallo ? 'tarde' : 'ok'; D.fallo = false; D.idx++; msg(''); if (D.idx >= s.length) { D.idx = null; terminarPaso(); } }
  else { D.errores++; D.fallo = true; msg('Tocaste ' + nom(midi) + '. Busca ' + (D.nombres ? nom(n.midi) : 'la nota dorada') + '.', '#8a1414'); }
  dibujar();
}
function terminarPaso() {
  const s = sonoras(), limpias = s.filter(n => D.est[n.mi + ':' + n.k] === 'ok').length, pct = Math.round(100 * limpias / s.length);
  informe(pct, 'Paso a paso completo. ' + limpias + ' de ' + s.length + ' notas a la primera; ' + D.errores + ' intento(s) fallidos.', []);
  guarda('paso', pct); msg(pct === 100 ? '¡Perfecto!' : 'Terminaste.', '#4f8a5b');
}
function empiezaPaso() { parar(); D.modo = 'paso'; D.est = {}; D.idx = 0; D.errores = 0; D.fallo = false; q('dn-inf').innerHTML = ''; msg('Toca la nota dorada.'); dibujar(); }
// ---------- a tempo ----------
function aTempo() {
  parar(); const p = D.pz, spb = 60 / D.tempo, num = p.compas[0], cuenta = num; D.modo = 'tempo'; D.est = {}; D.jugadas = []; D.cursor = null; q('dn-inf').innerHTML = '';
  const a = audio(); a.resume(); const ini = a.currentTime + .4, tot = D.total + cuenta; D.t0 = ini + cuenta * spb; const corre = ++D.corre;
  const bpc = D.bm / num;
  for (let b = 0; b < tot / bpc; b++) clic(ini - a.currentTime + b * bpc * spb, b % num === 0);
  const marco = () => { if (D.corre !== corre) return; const b = (a.currentTime - D.t0) / spb; D.cursor = b < 0 ? null : b;
    if (b < 0) msg('Cuenta… ' + (Math.floor(-b / bpc) + 1), '#7a4a0e'); else msg('¡Toca!', '#4f8a5b'); dibujar();
    if (b > D.total + 1) { finTempo(); return; } requestAnimationFrame(marco); };
  requestAnimationFrame(marco);
}
function finTempo() {
  const spb = 60 / D.tempo, s = sonoras(), ev = D.jugadas.slice(), usado = new Set(), res = new Map(), vent = .5;
  const cerca = (n, mismo) => { let mejor = -1, md = 9; ev.forEach((x, j) => { if (usado.has(j)) return; if ((x.midi === n.midi) !== mismo) return; const d = Math.abs(x.t / spb - n.t); if (d <= vent && d < md) { md = d; mejor = j; } }); return mejor; };
  s.forEach(n => { const j = cerca(n, true); if (j >= 0) { usado.add(j); res.set(n, { tipo: 'ok', err: ev[j].t / spb - n.t }); } });
  s.forEach(n => { if (res.has(n)) return; const j = cerca(n, false); if (j >= 0) { usado.add(j); res.set(n, { tipo: 'mal', toco: ev[j].midi }); } else res.set(n, { tipo: 'falta' }); });
  const extra = ev.length - usado.size, probs = []; let bien = 0; const errs = [];
  s.forEach(n => { const r = res.get(n), id = n.mi + ':' + n.k; let est = r.tipo;
    if (r.tipo === 'ok') { errs.push(r.err); if (Math.abs(r.err) <= .22) { est = 'ok'; bien++; } else { est = r.err > 0 ? 'tarde' : 'pronto'; probs.push('Compás ' + (n.mi + 1) + ': ' + nom(n.midi) + (r.err > 0 ? ' tarde' : ' antes de tiempo') + ' (' + Math.abs(r.err).toFixed(2) + ' tiempos)'); } }
    else if (r.tipo === 'mal') probs.push('Compás ' + (n.mi + 1) + ': tocaste ' + nom(r.toco) + ' y era ' + nom(n.midi)); else probs.push('Compás ' + (n.mi + 1) + ': faltó ' + nom(n.midi));
    D.est[id] = est; });
  if (extra > 0) probs.push(extra + ' nota(s) de más');
  const pct = Math.round(100 * bien / s.length), med = errs.length ? errs.sort((x, y) => x - y)[Math.floor(errs.length / 2)] : 0;
  const resumen = bien + ' de ' + s.length + ' notas perfectas (altura y ritmo).' + (errs.length > 4 && Math.abs(med) > .12 ? ' En general vas ' + (med > 0 ? 'atrasado' : 'adelantado') + '.' : '');
  D.modo = null; D.cursor = null; D.t0 = null; informe(pct, resumen, probs); guarda('tempo', pct); msg(pct >= 90 ? '¡Muy bien tocada!' : 'Mira el informe y repite.', pct >= 90 ? '#4f8a5b' : '#7a4a0e'); dibujar();
}
function informe(pct, resumen, probs) {
  q('dn-inf').innerHTML = '<div class="dn-pct">' + pct + '%</div><div class="dn-res"><b>' + resumen + '</b>' + (probs.length ? '<ul>' + probs.slice(0, 8).map(x => '<li>' + x + '</li>').join('') + (probs.length > 8 ? '<li>…y ' + (probs.length - 8) + ' más</li>' : '') + '</ul>' : '') + '</div>';
}
function guarda(modo, pct) { const k = 'daniel.progreso', d = JSON.parse(localStorage.getItem(k) || '{}'), r = d[D.pz.id] || { intentos: 0, mejor: 0 }; r.intentos++; r.mejor = Math.max(r.mejor, pct); r.ultimo = pct; r.modo = modo; d[D.pz.id] = r; localStorage.setItem(k, JSON.stringify(d)); lista(); }
function oir() {
  parar(); const spb = 60 / D.tempo, a = audio(); a.resume(); const ini = a.currentTime + .3, corre = ++D.corre; D.modo = 'oir';
  sonoras().forEach(n => tono(n.midi, ini - a.currentTime + n.t * spb, Math.max(.4, n.d * spb * 1.1), .2));
  const marco = () => { if (D.corre !== corre) return; const b = (a.currentTime - ini) / spb; D.cursor = b < 0 ? null : b; dibujar(); if (b > D.total) { D.cursor = null; D.modo = null; dibujar(); return; } requestAnimationFrame(marco); }; requestAnimationFrame(marco);
}
function parar() { silencio_ya(); D.corre++; D.modo = null; D.cursor = null; D.t0 = null; msg(''); dibujar(); }
// ---------- la nota que llega desde la app (Esc.libre) ----------
function alNota(e) {
  if (!D.abierto) return;
  if (D.modo === 'paso') paso(e.n);
  else if (D.modo === 'tempo' && D.t0 != null) D.jugadas.push({ midi: e.n, t: audio().currentTime - (typeof A !== 'undefined' && A.lat ? A.lat(e.fuente) : 0) - D.t0 });
}
// ---------- pantalla ----------
function lista() {
  const d = JSON.parse(localStorage.getItem('daniel.progreso') || '{}'), l = q('dn-lista'); if (!l) return; l.innerHTML = '';
  const ps = (window.PIEZAS_DANIEL || []).filter(p => p.categoria === D.cat); if (!ps.length) l.innerHTML = '<div class="dn-vacio">' + (D.cat === 'bartok' ? 'Mikrokosmos se abre desde tu equipo, en El Conservatorio.' : 'Aquí irán las lecciones de solfeo cuando estén las partituras reales bajadas y revisadas.') + '</div>';
  ps.forEach(p => { const r = d[p.id], e = document.createElement('div'); e.className = 'dn-pz' + (D.pz && D.pz.id === p.id ? ' on' : ''); e.innerHTML = '<b>' + p.titulo + '</b><small>' + p.subtitulo + '</small>' + (r ? '<div class="av">mejor ' + r.mejor + ' % · ' + r.intentos + ' vez(ces)</div>' : ''); e.onpointerdown = ev => { ev.stopPropagation(); elige(p); }; l.appendChild(e); });
  document.querySelectorAll('#p-daniel .pest button').forEach(b => b.classList.toggle('on', b.dataset.c === D.cat));
}
function elige(p) {
  parar(); D.pz = p; if (!p) { q('dn-tit').innerHTML = ''; const c = cvEl(); c.width = 0; c.style.height = '0'; q('dn-inf').innerHTML = ''; lista(); return; }
  const r = aplana(p); D.notas = r.notas; D.bm = r.bm; D.total = r.total; D.est = {}; D.idx = null; D.pag = 0; D.tempo = p.tempo; ['dn-ant', 'dn-sig'].forEach(id => { q(id).style.display = p.gran ? '' : 'none'; }); q('dn-tempo').value = p.tempo; q('dn-tv').textContent = p.tempo;
  q('dn-tit').innerHTML = '<h2>' + p.titulo + '</h2><div class="dn-fuente">' + p.fuente + ' · ' + p.estado + '</div>'; q('dn-inf').innerHTML = ''; lista(); dibujar();
}
function abrir(id) {
  if (D.abierto) return; D.abierto = true; try { Portada.parar(); } catch (e) { } { const z = (window.PIEZAS_DANIEL || []).find(x => x.id === id); if (z) { D.cat = z.categoria; D.pz = z; } } const p = V.pantalla('daniel', true); Panel.tapa(true); if (V.sello) V.sello.style.visibility = 'hidden'; V.kb.mostrar(true, { grande: true, lo: 36, hi: 84 }); /* el teclado de la app queda abajo, para tocar y ver las teclas */
  p.innerHTML = '<div class="dn"><header><div class="sellojsb">D</div><div class="tit"><h1>Nivel de Daniel</h1><div class="psub">Toca la partitura y el cuaderno te dice si va bien</div></div>' +
    '<div class="pest"><button data-c="bartok">Bartók</button><button data-c="solfeo">Solfeo</button></div><button class="bt" id="dn-volver">Volver</button></header>' +
    '<div class="dn-cuerpo"><aside id="dn-lista"></aside><section><div id="dn-tit"></div><div class="dn-hoja"><canvas id="dn-cv"></canvas></div>' +
    '<div class="dn-barra"><button class="bt on" id="dn-paso">Paso a paso</button><button class="bt on" id="dn-tmp">A tempo</button><button class="bt" id="dn-oir">Escuchar</button><button class="bt" id="dn-par">Parar</button>' +
    '<label>Tempo <input type="range" id="dn-tempo" min="40" max="120" step="2"> <b id="dn-tv"></b></label><button class="bt" id="dn-nom">Nombres</button><button class="bt" id="dn-ant" title="Líneas anteriores">◀</button><button class="bt" id="dn-sig" title="Líneas siguientes">▶</button></div>' +
    '<div id="dn-msg"></div><div id="dn-inf"></div></section></div></div>';
  p.querySelectorAll('.pest button').forEach(b => b.onpointerdown = ev => { ev.stopPropagation(); D.cat = b.dataset.c; const x = (window.PIEZAS_DANIEL || []).find(z => z.categoria === D.cat); elige(x || null); });
  const on = (id, f) => { q(id).onpointerdown = ev => { ev.stopPropagation(); f(); }; };
  on('dn-volver', cerrar); on('dn-paso', () => D.pz && empiezaPaso()); on('dn-tmp', () => D.pz && aTempo()); on('dn-oir', () => D.pz && oir()); on('dn-par', parar);
  on('dn-nom', () => { D.nombres = !D.nombres; q('dn-nom').classList.toggle('on', D.nombres); dibujar(); });
  on('dn-ant', () => { if (D.pz && D.pz.gran && !D.modo) { D.pag = Math.max(0, (D.pag || 0) - 2); dibujar(); } }); on('dn-sig', () => { if (D.pz && D.pz.gran && !D.modo) { D.pag = (D.pag || 0) + 2; dibujar(); } });
  q('dn-tempo').oninput = ev => { D.tempo = +ev.target.value; q('dn-tv').textContent = D.tempo; };
  prevLibre = Esc.libre; Esc.libre = alNota; lista(); elige(D.pz && D.pz.categoria === D.cat ? D.pz : (window.PIEZAS_DANIEL || []).find(z => z.categoria === D.cat) || null);
}
function cerrar() { if (!D.abierto) return; parar(); if (D.alCerrar) { const f = D.alCerrar; D.alCerrar = null; setTimeout(f, 0); } D.abierto = false; Esc.libre = prevLibre; prevLibre = null; V.pantalla('daniel', false); Panel.tapa(false); if (V.sello) V.sello.style.visibility = ''; }
addEventListener('resize', () => D.abierto && dibujar());
// enlace directo (?daniel=mk-001): abre su nivel desde el arranque y, al volver, sigue el flujo normal de la app
const abrirDirecto = id => new Promise(res => { D.alCerrar = () => { try { V.kb.mostrar(false); } catch (e) { } res(); }; abrir(id); });
return { abrir, abrirDirecto, cerrar, D, _nota: alNota, _fin: finTempo };
})();
