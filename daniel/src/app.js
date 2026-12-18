'use strict';
// «Nivel Daniel»: partitura dibujada por código + revisión de notas y ritmo. Sin dependencias.
const $ = id => document.getElementById(id);
const NOMBRES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const nom = n => NOMBRES[((n % 12) + 12) % 12];
const E = { cat: 'bartok', pz: null, modo: null, tempo: 66, est: {}, notas: [], idx: 0, errores: 0, oct: 0, tocando: new Set(), corre: 0 };
let ac = null;
const audio = () => ac || (ac = new (window.AudioContext || window.webkitAudioContext)());

// ---------- sonido ----------
function tono(midi, t = 0, dur = 1.1, vol = .22) {
  const a = audio(), f = 440 * Math.pow(2, (midi - 69) / 12), t0 = a.currentTime + t, g = a.createGain();
  g.connect(a.destination); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .008); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
  [['triangle', 1, 1], ['sine', 2, .25], ['sine', 3, .08]].forEach(([ty, m, v]) => { const o = a.createOscillator(), gg = a.createGain(); o.type = ty; o.frequency.value = f * m; gg.gain.value = v; o.connect(gg); gg.connect(g); o.start(t0); o.stop(t0 + dur + .05); });
}
function clic(t, fuerte) {
  const a = audio(), t0 = a.currentTime + t, o = a.createOscillator(), g = a.createGain(); o.frequency.value = fuerte ? 1500 : 1000; o.connect(g); g.connect(a.destination);
  g.gain.setValueAtTime(.18, t0); g.gain.exponentialRampToValueAtTime(.0005, t0 + .06); o.start(t0); o.stop(t0 + .08);
}

// ---------- la pieza ----------
function aplana(p) {
  const n = []; let t = 0; const bm = p.compas[0] * 4 / p.compas[1];
  p.medidas.forEach((m, mi) => { let s = 0; m.forEach(([midi, d], k) => { n.push({ mi, k, midi, t: mi * bm + s, d, silencio: !midi }); s += d; }); });
  return { notas: n, bm, total: p.medidas.length * bm };
}
const sonoras = () => E.notas.filter(x => !x.silencio);

// ---------- dibujo ----------
const S = 12; // espacio entre líneas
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
  const p = E.pz, cv = $('cv'); if (!p) return;
  const W = Math.max(520, cv.parentElement.clientWidth - 12), por = W < 700 ? 2 : 4, filas = Math.ceil(p.medidas.length / por), sep = 150, H = filas * sep + 40, dpr = window.devicePixelRatio || 1;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  const bm = E.bm, x0 = 20, xIni = 100, xFin = W - 16, mw = (xFin - xIni) / por; E.geo = { por, sep, xIni, mw, bm, W };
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
    let s = 0; m.forEach(([midi, d, dia, alt], i) => {
      const x = mx + pad + (s / bm) * (mw - 2 * pad), y = yb - (dia - 30) * S / 2, est = E.est[mi + ':' + i], col = est ? COL[est] || '#2c1a0c' : '#2c1a0c';
      s += d; if (!midi) { silencio(c, x, yb, d); return; }
      if (E.idx !== null && E.modo === 'paso' && E.notas.length && sonoras()[E.idx] && sonoras()[E.idx].mi === mi && sonoras()[E.idx].k === i) { c.save(); c.fillStyle = 'rgba(255,208,70,.5)'; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); c.restore(); }
      c.strokeStyle = '#2c1a0c'; c.lineWidth = 1.4; if (dia <= 28) for (let l = 28; l >= dia; l -= 2) { const yy = yb - (l - 30) * S / 2; c.beginPath(); c.moveTo(x - 11, yy); c.lineTo(x + 11, yy); c.stroke(); }
      if (dia >= 40) for (let l = 40; l <= dia; l += 2) { const yy = yb - (l - 30) * S / 2; c.beginPath(); c.moveTo(x - 11, yy); c.lineTo(x + 11, yy); c.stroke(); }
      c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 2;
      if (alt) { c.font = '700 20px serif'; c.textAlign = 'right'; c.fillText(alt === '#' ? '♯' : '♭', x - 12, y + 6); }
      c.save(); c.translate(x, y); c.rotate(-.35); c.beginPath(); c.ellipse(0, 0, 7.6, 5.4, 0, 0, 7); if (d >= 2) { c.lineWidth = 2.2; c.stroke(); } else c.fill(); c.restore();
      if (d < 4) { const ab = dia >= 34, sx = ab ? x - 7 : x + 7, ey = ab ? y + 34 : y - 34; c.beginPath(); c.moveTo(sx, y); c.lineTo(sx, ey); c.stroke();
        const bandera = d < 1 ? (d <= .25 ? 2 : 1) : 0; for (let b = 0; b < bandera; b++) { const dy = (ab ? -1 : 1) * b * 6; c.beginPath(); c.moveTo(sx, ey + dy); c.quadraticCurveTo(sx + 10, ey + dy + (ab ? -8 : 8), sx + 8, ey + dy + (ab ? -16 : 16)); c.stroke(); } }
      if ([3, 1.5, .75, .375].includes(d)) { c.beginPath(); c.arc(x + 13, y - 3, 2.2, 0, 7); c.fill(); }
      if ($('nombres').checked) { c.fillStyle = '#7a4a0e'; c.font = '700 13px Andika,sans-serif'; c.textAlign = 'center'; c.fillText(nom(midi), x, yb + 30); }
    });
  });
  if (E.cursor != null) { const b = E.cursor, mi = Math.min(p.medidas.length - 1, Math.floor(b / bm)), f = Math.floor(mi / por), k = mi % por, pad = Math.min(24, mw * .14), x = xIni + k * mw + pad + ((b - mi * bm) / bm) * (mw - 2 * pad), yb = 60 + f * sep + 4 * S;
    c.save(); c.strokeStyle = '#e0a21a'; c.lineWidth = 3; c.shadowColor = '#ffcf3a'; c.shadowBlur = 10; c.beginPath(); c.moveTo(x, yb - 4 * S - 18); c.lineTo(x, yb + 40); c.stroke(); c.restore(); }
}
function silencio(c, x, yb, d) {
  c.fillStyle = '#2c1a0c'; c.strokeStyle = '#2c1a0c';
  if (d >= 3) c.fillRect(x - 8, yb - 3 * S, 16, 6); else if (d >= 2) c.fillRect(x - 8, yb - 2 * S - 6, 16, 6);
  else { c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 4, yb - 3.4 * S); c.lineTo(x + 4, yb - 2.6 * S); c.lineTo(x - 4, yb - 1.8 * S); c.lineTo(x + 3, yb - 1.1 * S); c.stroke(); }
}

// ---------- teclado en pantalla ----------
const BLANCAS = [0, 2, 4, 5, 7, 9, 11], NEGRAS = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 };
function armaTeclado() {
  const k = $('teclado'); k.innerHTML = ''; const base = 60 + 12 * E.oct, nb = 14, w = 100 / nb;
  for (let i = 0; i < nb; i++) { const midi = base + 12 * Math.floor(i / 7) + BLANCAS[i % 7], d = document.createElement('div'); d.className = 't'; d.dataset.m = midi; d.style.cssText = `left:${i * w}%;width:${w}%`; d.textContent = nom(midi); k.appendChild(d); }
  for (let o = 0; o < 2; o++) for (const [pc, pos] of Object.entries(NEGRAS)) { const midi = base + 12 * o + +pc, d = document.createElement('div'); d.className = 't n'; d.dataset.m = midi; d.style.cssText = `left:${(o * 7 + pos + 1) * w - w * .3}%;width:${w * .6}%`; k.appendChild(d); }
}
const luz = (midi, on) => { const e = document.querySelector(`.t[data-m="${midi}"]`); if (e) e.classList.toggle('on', on); };
$('teclado').addEventListener('pointerdown', e => { const m = e.target.dataset && e.target.dataset.m; if (m) { e.preventDefault(); entrada(+m, 'pantalla'); setTimeout(() => nota_fuera(+m), 220); } });
const MAPA = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ';': 16 };
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT/.test((e.target.tagName || ''))) return;
  const k = e.key.toLowerCase(); if (k === 'z') { E.oct = Math.max(-2, E.oct - 1); armaTeclado(); return; } if (k === 'x') { E.oct = Math.min(2, E.oct + 1); armaTeclado(); return; }
  if (k in MAPA) { const m = 60 + 12 * E.oct + MAPA[k]; entrada(m, 'teclado'); }
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k in MAPA) nota_fuera(60 + 12 * E.oct + MAPA[k]); });
function nota_fuera(m) { luz(m, false); }

// ---------- MIDI ----------
let hayMidi = false;
if (navigator.requestMIDIAccess) navigator.requestMIDIAccess().then(acc => {
  const enlaza = () => { let n = 0; acc.inputs.forEach(i => { n++; i.onmidimessage = ev => { const [st, nn, v] = ev.data, cmd = st & 0xf0; if (cmd === 0x90 && v > 0) entrada(nn, 'midi'); else if (cmd === 0x80 || (cmd === 0x90 && !v)) nota_fuera(nn); }; });
    hayMidi = n > 0; $('entrada').textContent = n ? '🎹 Piano MIDI conectado' : 'Sin piano MIDI: usa el teclado del computador o el de la pantalla'; if (n) $('sonar').checked = false; };
  acc.onstatechange = enlaza; enlaza();
}).catch(() => { $('entrada').textContent = 'Sin permiso MIDI: usa el teclado del computador o el de la pantalla'; }); else $('entrada').textContent = 'Este navegador no tiene MIDI: usa el teclado del computador o el de la pantalla (para MIDI, Chrome)';

// ---------- entrada de una nota ----------
function entrada(midi, via) {
  luz(midi, true); if ($('sonar').checked || via !== 'midi') { if ($('sonar').checked) tono(midi); }
  if (E.modo === 'paso') paso(midi);
  else if (E.modo === 'tempo' && E.t0 != null) E.jugadas.push({ midi, t: audio().currentTime - E.t0 });
}
function msg(t, c) { $('msg').textContent = t; $('msg').style.color = c || '#ffe28a'; }

// ---------- paso a paso ----------
function paso(midi) {
  const s = sonoras(), n = s[E.idx]; if (!n) return;
  if (midi === n.midi) { E.est[n.mi + ':' + n.k] = E.fallo ? 'tarde' : 'ok'; E.fallo = false; E.idx++; msg(E.idx < s.length ? '' : ''); if (E.idx >= s.length) { E.idx = null; terminarPaso(); } }
  else { E.errores++; E.fallo = true; msg(`Tocaste ${nom(midi)}. Busca ${$('nombres').checked ? nom(n.midi) : 'la nota marcada'}.`, '#ff9c94'); }
  dibujar();
}
function terminarPaso() {
  const s = sonoras(), limpias = s.filter(n => E.est[n.mi + ':' + n.k] === 'ok').length, pct = Math.round(100 * limpias / s.length);
  informe(pct, `Paso a paso completo. ${limpias} de ${s.length} notas a la primera; ${E.errores} intento(s) fallidos.`, []);
  guarda('paso', pct); msg(pct === 100 ? '¡Perfecto!' : 'Terminaste.', '#9be3b0');
}

// ---------- a tempo ----------
function aTempo() {
  parar(); const p = E.pz, spb = 60 / E.tempo, num = p.compas[0], cuenta = num; E.modo = 'tempo'; E.est = {}; E.jugadas = []; E.cursor = null; $('informe').innerHTML = '';
  const a = audio(); a.resume(); const ini = a.currentTime + .4, tot = E.total + cuenta; E.t0 = ini + cuenta * spb; const corre = ++E.corre;
  const bpc = p.compas[0] * 4 / p.compas[1] / p.compas[0]; // negras por pulso del compás
  for (let b = 0; b < tot / bpc; b++) clic(ini - a.currentTime + b * bpc * spb, b % num === 0);
  msg('Cuenta… ' + cuenta + ' pulsos', '#ffe28a');
  const marco = () => { if (E.corre !== corre) return; const b = (a.currentTime - E.t0) / spb; E.cursor = Math.max(-cuenta, b) < 0 ? null : b;
    if (b < 0) msg('Cuenta… ' + (Math.floor(-b / bpc) + 1), '#ffe28a'); else msg('¡Toca!', '#9be3b0'); dibujar();
    if (b > E.total + 1) { fin_tempo(); return; } requestAnimationFrame(marco); };
  requestAnimationFrame(marco);
}
function fin_tempo() {
  const spb = 60 / E.tempo, s = sonoras(), ev = E.jugadas.slice(), usado = new Set(), res = new Map(), vent = .5;
  const cerca = (n, mismo) => { let mejor = -1, md = 9; ev.forEach((x, j) => { if (usado.has(j)) return; if ((x.midi === n.midi) !== mismo) return; const d = Math.abs(x.t / spb - n.t); if (d <= vent && d < md) { md = d; mejor = j; } }); return mejor; };
  s.forEach(n => { const j = cerca(n, true); if (j >= 0) { usado.add(j); res.set(n, { tipo: 'ok', err: ev[j].t / spb - n.t }); } });
  s.forEach(n => { if (res.has(n)) return; const j = cerca(n, false); if (j >= 0) { usado.add(j); res.set(n, { tipo: 'mal', toco: ev[j].midi }); } else res.set(n, { tipo: 'falta' }); });
  const extra = ev.length - usado.size, probs = []; let bien = 0; const errs = [];
  s.forEach(n => { const r = res.get(n), id = n.mi + ':' + n.k; let est = r.tipo;
    if (r.tipo === 'ok') { errs.push(r.err); if (Math.abs(r.err) <= .22) { est = 'ok'; bien++; } else { est = r.err > 0 ? 'tarde' : 'pronto'; probs.push(`Compás ${n.mi + 1}: ${nom(n.midi)} ${r.err > 0 ? 'tarde' : 'antes de tiempo'} (${Math.abs(r.err).toFixed(2)} tiempos)`); } }
    else if (r.tipo === 'mal') probs.push(`Compás ${n.mi + 1}: tocaste ${nom(r.toco)} y era ${nom(n.midi)}`); else probs.push(`Compás ${n.mi + 1}: faltó ${nom(n.midi)}`);
    E.est[id] = est; });
  if (extra > 0) probs.push(`${extra} nota(s) de más`);
  const pct = Math.round(100 * bien / s.length), med = errs.length ? errs.sort((a, b) => a - b)[Math.floor(errs.length / 2)] : 0;
  const resumen = `${bien} de ${s.length} notas perfectas (altura y ritmo).` + (errs.length > 4 && Math.abs(med) > .12 ? ` En general vas ${med > 0 ? 'atrasado' : 'adelantado'}.` : '');
  E.modo = null; E.cursor = null; E.t0 = null; informe(pct, resumen, probs); guarda('tempo', pct); msg(pct >= 90 ? '¡Muy bien tocada!' : 'Mira el informe y repite.', pct >= 90 ? '#9be3b0' : '#ffe28a'); dibujar();
}
function informe(pct, resumen, probs) {
  $('informe').innerHTML = `<h3>${pct}%</h3><div>${resumen}</div>` + (probs.length ? '<ul>' + probs.slice(0, 14).map(x => `<li>${x}</li>`).join('') + (probs.length > 14 ? `<li>…y ${probs.length - 14} más</li>` : '') + '</ul>' : '');
}
function guarda(modo, pct) { const k = 'daniel.progreso', d = JSON.parse(localStorage.getItem(k) || '{}'), r = d[E.pz.id] || { intentos: 0, mejor: 0 }; r.intentos++; r.mejor = Math.max(r.mejor, pct); r.ultimo = pct; r.modo = modo; d[E.pz.id] = r; localStorage.setItem(k, JSON.stringify(d)); lista(); }

// ---------- escuchar / parar ----------
function oir() {
  parar(); const spb = 60 / E.tempo, a = audio(); a.resume(); const ini = a.currentTime + .3, corre = ++E.corre; E.modo = 'oir';
  sonoras().forEach(n => tono(n.midi, ini - a.currentTime + n.t * spb, Math.max(.4, n.d * spb * 1.1), .2));
  const marco = () => { if (E.corre !== corre) return; const b = (a.currentTime - ini) / spb; E.cursor = b < 0 ? null : b; dibujar(); if (b > E.total) { E.cursor = null; E.modo = null; dibujar(); return; } requestAnimationFrame(marco); }; requestAnimationFrame(marco);
}
function parar() { E.corre++; E.modo = null; E.cursor = null; E.t0 = null; msg(''); dibujar(); }
function empiezaPaso() { parar(); E.modo = 'paso'; E.est = {}; E.idx = 0; E.errores = 0; E.fallo = false; $('informe').innerHTML = ''; msg('Toca la nota marcada en dorado.'); dibujar(); }

// ---------- lista y elección ----------
function lista() {
  const d = JSON.parse(localStorage.getItem('daniel.progreso') || '{}'), l = $('lista'); l.innerHTML = '';
  const ps = window.PIEZAS.filter(p => p.categoria === E.cat); if (!ps.length) l.innerHTML = '<div class="nota-pie">Aún no hay piezas aquí.</div>';
  ps.forEach(p => { const r = d[p.id], e = document.createElement('div'); e.className = 'pz' + (E.pz && E.pz.id === p.id ? ' on' : ''); e.innerHTML = `<b>${p.titulo}</b><small>${p.subtitulo}</small>` + (r ? `<div class="av">mejor ${r.mejor}% · ${r.intentos} intento(s)</div>` : ''); e.onclick = () => elige(p); l.appendChild(e); });
  document.querySelectorAll('.cat button').forEach(b => b.classList.toggle('on', b.dataset.c === E.cat));
}
function elige(p) {
  parar(); E.pz = p; const r = aplana(p); E.notas = r.notas; E.bm = r.bm; E.total = r.total; E.est = {}; E.idx = null; E.tempo = p.tempo; $('tempo').value = p.tempo; $('tv').textContent = p.tempo; $('nombres').checked = E.cat === 'solfeo' ? false : false;
  $('titulo').innerHTML = `<h2 style="margin:0;color:#e0a21a;font-family:'Cormorant Garamond',serif">${p.titulo}</h2><div class="nota-pie">${p.fuente}<br>Estado de la transcripción: ${p.estado}${p.dudas.length ? '<br>Dudas: ' + p.dudas.join(' · ') : ''}</div>`;
  $('informe').innerHTML = ''; lista(); dibujar();
}
document.querySelectorAll('.cat button').forEach(b => b.onclick = () => { E.cat = b.dataset.c; lista(); const p = window.PIEZAS.find(x => x.categoria === E.cat); if (p) elige(p); else { E.pz = null; $('titulo').innerHTML = '<div class="nota-pie">Esta sección se llena con las partituras reales cuando estén bajadas y revisadas.</div>'; $('cv').height = 0; $('cv').style.height = '0'; } });
$('bPaso').onclick = () => E.pz && empiezaPaso(); $('bTempo').onclick = () => E.pz && aTempo(); $('bOir').onclick = () => E.pz && oir(); $('bParar').onclick = parar;
$('tempo').oninput = e => { E.tempo = +e.target.value; $('tv').textContent = E.tempo; }; $('nombres').onchange = dibujar; addEventListener('resize', dibujar);
armaTeclado(); E.cat = window.PIEZAS[0] ? window.PIEZAS[0].categoria : 'bartok'; lista(); if (window.PIEZAS[0]) elige(window.PIEZAS[0]);
window.__daniel = { E, entrada, fin_tempo, aplana }; // para las pruebas
