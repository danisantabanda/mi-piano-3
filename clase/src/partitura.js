'use strict';
// =====================================================================
//  PARTITURA dibujada por código (nunca una imagen): pentagrama de clave de sol, 2/4, duraciones reales del JSON
// =====================================================================
const Part = {
  cv: null, op: null, dor: new Set(), comp: -1, pag: 0, visible: false, ph: null, est: {},
  S: 14, // espacio entre líneas
  pts: [], // [beat, x, fila] de cada nota: el cabezal se mueve de nota en nota (fluido) y solo salta al cambiar de línea
  posX(notas, mx, mw, pad) { const w = notas.map(n => Math.pow(n[1], .65)), tot = w.reduce((a, b) => a + b, 0) || 1, ava = mw - 2 * pad - 8; let c = 0; return w.map(v => { const x = mx + pad + (c / tot) * ava; c += v; return x; }); }, // espaciado: cada nota según su duración, para que las cortas no se amontonen
  diat(n) { const pc = ((n % 12) + 12) % 12, oct = Math.floor(n / 12) - 1, L = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6, 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 }[pc]; return L + 7 * oct; },
  clave(c, x, yG) { const s = Part.S; c.save(); c.translate(x, yG); c.strokeStyle = '#2c1a0c'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(.1 * s, 3.2 * s); c.lineTo(.1 * s, -3.4 * s);
    c.bezierCurveTo(.1 * s, -5.6 * s, 1.9 * s, -5.6 * s, 1.7 * s, -3.6 * s);
    c.bezierCurveTo(1.5 * s, -1.9 * s, -1.9 * s, -1.4 * s, -1.7 * s, .8 * s);
    c.bezierCurveTo(-1.5 * s, 2.3 * s, .9 * s, 2.4 * s, 1.2 * s, .6 * s);
    c.bezierCurveTo(1.5 * s, -1.2 * s, -.6 * s, -1.6 * s, -.7 * s, .2 * s);
    c.stroke();
    c.beginPath(); c.moveTo(.1 * s, 3.2 * s); c.bezierCurveTo(.1 * s, 4.4 * s, -1.2 * s, 4.6 * s, -1.2 * s, 3.5 * s); c.stroke();
    c.beginPath(); c.arc(-1.2 * s, 3.5 * s, .35 * s, 0, 7); c.fillStyle = '#2c1a0c'; c.fill(); c.restore(); },
  // medidas = [[ [midi,dur], … ], …] ; dibuja filas de 4
  dibujar() {
    const op = Part.op; if (!op || !Part.cv) return; const esc = op.escala || 1, cv = Part.cv, c = cv.getContext('2d'), W = cv.width / 2 / esc, H = cv.height / 2 / esc, s = Part.S; // escala: la partitura grande del dúo (todo crece parejo)
    c.setTransform(2 * esc, 0, 0, 2 * esc, 0, 0); c.clearRect(0, 0, W, H); Part.pts = [];
    const ms = op.medidas, desde = op.desde || 0, hasta = Math.min(ms.length, desde + (op.cuantos || 8)), filas = Math.ceil((hasta - desde) / 4);
    const yIni = op.yIni != null ? op.yIni : (filas === 1 ? H / 2 - 20 : 74), sep = op.sep || 128;
    for (let f = 0; f < filas; f++) {
      const yb = yIni + f * sep + 4 * s /* línea inferior */, yG = yb - s, x0 = 34, xCl = x0 + 26, xIni = f === 0 && !op.sinCompas ? 150 : 112, xFin = W - 30;
      c.strokeStyle = '#4a3220'; c.lineWidth = 1.4; for (let l = 0; l < 5; l++) { c.beginPath(); c.moveTo(x0, yb - l * s); c.lineTo(xFin, yb - l * s); c.stroke(); }
      c.beginPath(); c.moveTo(x0, yb); c.lineTo(x0, yb - 4 * s); c.lineWidth = 2.4; c.stroke();
      Part.clave(c, xCl, yG);
      if (f === 0 && !op.sinCompas) { // cifra de compás de grabado: dos cifras gruesas apiladas, cada una ocupa exactamente dos espacios (la de arriba entre las líneas 3 y 5, la de abajo entre 1 y 3), centradas justo después de la clave
        c.fillStyle = '#1b1626'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '800 40px "Cormorant Garamond",serif'; const m = c.measureText('4'), k = 2 * s / (m.actualBoundingBoxAscent || 26), fs = Math.round(40 * k);
        c.font = '800 ' + fs + 'px "Cormorant Garamond",serif'; const xt = xCl + 2.4 * s + 10; c.fillText('2', xt, yb - 2 * s); c.fillText('4', xt, yb); c.lineWidth = 1.2; c.strokeStyle = '#1b1626'; c.strokeText('2', xt, yb - 2 * s); c.strokeText('4', xt, yb);
      }
      const nk = Math.min(4, hasta - desde - f * 4), mw = (xFin - xIni) / nk, pad = Math.min(28, mw * .16); // los compases de la fila se reparten por todo el ancho (sin hueco al final) y las notas, en proporción a su duración
      for (let k = 0; k < nk; k++) {
        const mi = desde + f * 4 + k; if (mi >= hasta) break; const mx = xIni + k * mw, notas = ms[mi];
        if (Part.comp === mi) { c.fillStyle = 'rgba(232,185,60,.28)'; c.fillRect(mx, yb - 4 * s - 34, mw, 4 * s + 80); }
        c.strokeStyle = '#4a3220'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(mx + mw, yb); c.lineTo(mx + mw, yb - 4 * s); c.stroke();
        if (mi === ms.length - 1) { c.lineWidth = 4; c.beginPath(); c.moveTo(mx + mw + 5, yb); c.lineTo(mx + mw + 5, yb - 4 * s); c.stroke(); }
        c.fillStyle = 'rgba(60,40,20,.68)'; c.font = '700 20px Alegreya,serif'; c.textAlign = 'left'; c.fillText(String((op.numero0 || 1) + mi), mx + 5, Math.max(yb - 4 * s - 38, 22));
        let on = 0; const xs = []; const PX = Part.posX(notas, mx, mw, pad);
        notas.forEach(([n, d], i) => { Part.pts.push([(mi - desde) * 2 + on, PX[i], f]); const x = PX[i], dia = Part.diat(n), y = yb - (dia - 30) * s / 2, dor = Part.dor.has(mi + ':' + i) || (op.todoDorado && op.todoDorado.has(mi + ':' + i)); xs.push({ x, y, d, n, dor, dia, st: Part.est && Part.est[mi + ':' + i] }); on += d; });
        xs.forEach((p, i) => { // adornos: rayitas adicionales
          c.strokeStyle = '#2c1a0c'; c.lineWidth = 1.5; for (let l = 40; l >= 40 && p.dia >= 40; l -= 2) { if (p.dia >= l) { const yy = yb - (l - 30) * s / 2; c.beginPath(); c.moveTo(p.x - 13, yy); c.lineTo(p.x + 13, yy); c.stroke(); } }
          if (p.dia <= 28) for (let l = 28; l >= p.dia; l -= 2) { const yy = yb - (l - 30) * s / 2; c.beginPath(); c.moveTo(p.x - 13, yy); c.lineTo(p.x + 13, yy); c.stroke(); }
          const tinta = p.st === 'ok' ? '#1f7a43' : p.st === 'mal' ? '#7a7392' : p.dor ? '#b87d0c' : '#2c1a0c';
          if (p.dor || p.st) { c.save(); c.fillStyle = p.st === 'ok' ? 'rgba(90,200,120,.55)' : p.st === 'mal' ? 'rgba(185,178,205,.5)' : 'rgba(255,208,70,.55)'; c.shadowColor = p.st === 'ok' ? '#4fd17c' : p.st === 'mal' ? '#b9b2cd' : '#ffcf3a'; c.shadowBlur = 18; c.beginPath(); c.arc(p.x, p.y, 17, 0, 7); c.fill(); c.restore(); }
          c.save(); c.translate(p.x, p.y); c.rotate(-.35); c.beginPath(); c.ellipse(0, 0, 8.6, 6, 0, 0, 7); const hueco = p.d >= 2;
          if (hueco) { c.lineWidth = (p.dor || p.st) ? 3.2 : 2.4; c.strokeStyle = tinta; if (p.dor || p.st) { c.fillStyle = p.st === 'ok' ? '#9be3b0' : p.st === 'mal' ? '#d9d4e6' : '#ffe28a'; c.fill(); } c.stroke(); }
          else { c.fillStyle = p.st === 'ok' ? '#2fae63' : p.st === 'mal' ? '#a39bb8' : p.dor ? '#d98200' : '#2c1a0c'; c.fill(); if (p.dor || p.st) { c.lineWidth = 1.6; c.strokeStyle = p.st === 'ok' ? '#14502b' : p.st === 'mal' ? '#5b5470' : '#8a5a08'; c.stroke(); } } c.restore();
          if (p.d >= 4) return; c.strokeStyle = tinta; c.fillStyle = tinta; c.lineWidth = p.dor ? 2.6 : 2;
          const abajo = p.dia >= 34, sx = abajo ? p.x - 8 : p.x + 8, ey = abajo ? p.y + 40 : p.y - 40;
          if (p.d >= 2 || true) { c.beginPath(); c.moveTo(sx, p.y); c.lineTo(sx, ey); c.stroke(); }
          if (p.d === .75) { c.beginPath(); c.arc(p.x + 14, p.y - 4, 2.4, 0, 7); c.fill(); }
          p.sx = sx; p.ey = ey;
        });
        // ligaduras de corchea/semicorchea: la corchea con puntillo + semicorchea van unidas con doble barra
        for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1]; if (a.d === .75 && b.d === .25) { c.strokeStyle = '#2c1a0c'; c.lineWidth = 5; c.beginPath(); c.moveTo(a.sx, a.ey); c.lineTo(b.sx, b.ey); c.stroke(); c.beginPath(); c.moveTo(a.sx + (b.sx - a.sx) * .6, a.ey - 8 + (b.ey - a.ey) * .6 + 8); c.moveTo(b.sx - 14, b.ey - 7); c.lineTo(b.sx, b.ey - 7); c.stroke(); } }
        // nombre de la nota dorada
        xs.forEach(p => { if (p.dor) { c.fillStyle = '#7a4a0e'; c.font = '700 17px Andika,sans-serif'; c.textAlign = 'center'; c.fillText(nom(p.n), p.x, yb + 40); } });
      }
    }
    if (Part.ph != null && Part.pts.length) { // la línea que avanza a tempo sobre las notas (Part.ph = posición en negras desde la primera nota); fluida: va de nota en nota, también al cambiar de compás
      const n = hasta - desde, beat = Math.min(Part.ph, 2 * n), P = Part.pts; let i = 0; for (let q = 0; q < P.length; q++) { if (P[q][0] <= beat) i = q; else break; }
      const a = P[i], nx = P[i + 1], xFin2 = W - 30; let t1, x1; if (nx && nx[2] === a[2]) { t1 = nx[0]; x1 = nx[1]; } else { t1 = Math.min(n, (a[2] + 1) * 4) * 2; x1 = xFin2; }
      const x = a[1] + (x1 - a[1]) * Math.max(0, Math.min(1, (beat - a[0]) / Math.max(1e-6, t1 - a[0]))), yb = yIni + a[2] * sep + 4 * s;
      c.save(); c.shadowColor = '#ffcf3a'; c.shadowBlur = 14; c.strokeStyle = '#e0a21a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, yb - 4 * s - 24); c.lineTo(x, yb + 22); c.stroke(); c.restore();
    }
    if (op.titulo) { c.fillStyle = '#7a4a0e'; c.font = 'italic 700 22px "Cormorant Garamond",serif'; c.textAlign = 'right'; c.fillText(op.titulo, W - 24, esc > 1 ? H - 5 : 24); /* en la partitura chica el título va arriba, para no tapar los nombres de las notas */ }
  },
  // la línea que avanza: ph = (compás absoluto · 2) + negras transcurridas − (compás de la primera fila · 2); sigue mientras suena y se queda en el último punto
  sigue(t0, beat0, b, fin) {
    const id = Part.cur = (Part.cur || 0) + 1;
    const paso = () => { if (Part.cur !== id || !Part.visible || !Part.op) return; const bt = beat0 + Math.max(-.45, (T.vt - t0) / b); Part.ph = bt - 2 * (Part.op.desde || 0); Part.dibujar(); if (T.vt < fin) requestAnimationFrame(paso); };
    paso();
  },
  // la figura reacciona: verde si la tocó bien, rojo suave si no era esa
  marca(c, i, st) { Part.est = Part.est || {}; Part.est[c + ':' + i] = st; Part.dibujar(); },
  // pentagrama vivo: pinta la nota número j (contando desde la primera que se ve)
  avanza(j, st) { const op = Part.op; if (!op) return; let k = 0; for (let c = op.desde || 0; c < op.medidas.length; c++) for (let i = 0; i < op.medidas[c].length; i++) if (k++ === j) return Part.marca(c, i, st); },
  quitaLinea() { Part.cur = (Part.cur || 0) + 1; Part.ph = null; },
  set(o) { if (!Part.op) return; Object.assign(Part.op, o); Part.dibujar(); },
};
// V.partitura(null) la oculta; V.partitura({medidas, desde, cuantos, titulo}) la muestra
V.partitura = function (op, pos) {
  if (!Part.cv) { Part.cv = el('canvas', 'musica-cv', V.E); Part.cv.width = 2400; Part.cv.height = 680; Part.cv.style.opacity = 0; Part.cv.style.zIndex = 10; }
  if (!op) { Part.cv.style.opacity = 0; Part.visible = false; Part.quitaLinea(); return; }
  Part.quitaLinea();
  if (pos && pos.escala) op.escala = pos.escala; else op.escala = op.escala || 1; Part.op = op; Part.dor = new Set(); Part.est = {}; Part.comp = -1; const sty = Part.cv.style; sty.left = ((pos && pos.x != null) ? pos.x : 40) + 'px'; sty.right = 'auto'; sty.width = (pos && pos.w ? pos.w : 1200) + 'px'; sty.top = ((pos && pos.top) || 100) + 'px'; sty.height = ((pos && pos.h) || 340) + 'px';
  Part.cv.width = 2 * parseInt(sty.width); Part.cv.height = 2 * parseInt(sty.height); Part.visible = true; Part.cv.style.opacity = 1; Part.dibujar();
};

// la figura que se escribe sola: la pluma dibuja la cabeza, la rellena y sube la plica. V.escribeFigura(null) la quita.
V.escribeFigura = function (fig) {
  let h = V.figE; if (!fig) { if (h) h.style.opacity = 0; return; }
  if (!h) { h = V.figE = el('div', 'hoja', V.E); h.id = 'figura'; h.style.width = '420px'; h.style.transition = 'opacity .5s'; }
  h.innerHTML = '<svg viewBox="0 0 420 380" style="width:100%;height:100%"><ellipse id="fig-cab" cx="185" cy="270" rx="58" ry="42" transform="rotate(-20 185 270)" fill="#1b1626" fill-opacity="0" stroke="#1b1626" stroke-width="7" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>'
    + '<path id="fig-pli" d="M238 252 L238 60" fill="none" stroke="#1b1626" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>';
  h.style.opacity = 1; const c = h.querySelector('#fig-cab'), p = h.querySelector('#fig-pli');
  c.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, fill: 'forwards' });
  c.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 500, delay: 900, fill: 'forwards' });
  p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 600, delay: 1400, fill: 'forwards' });
};
