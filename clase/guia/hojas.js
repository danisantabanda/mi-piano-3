'use strict';
// =====================================================================
//  LAS HOJAS DE LA GUÍA: dibujadas por código (SVG). Las usan la clase («La guía en papel») y la guía imprimible (guia/index.html).
//  Hojas.html(id, {papel, mano}) → <svg>…</svg>.  papel = true: contornos para trazar y pintar; false: ya dibujadas, para la pantalla.
// =====================================================================
const Hojas = (() => {
  const NC = { DO: '#ff5a5a', RE: '#ff9a3c', MI: '#ffd046', FA: '#5fd36a', SOL: '#3fc7f0', LA: '#5a7dff', SI: '#b86bff' }; // los colores de las notas de la app
  const NO = { DO: '#c23345', RE: '#c8641c', MI: '#c99412', FA: '#2f9a4a', SOL: '#1e8bbd', LA: '#3450c4', SI: '#7f3fc8' };
  const TINTA = '#3b2412', ORO = '#c9971a', AZUL = '#1d3a8a', SELLO = '#8a1414', PAPEL = '#fffdf3';
  const TX = (x, y, t, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-family="' + (o.fam || 'Andika,sans-serif') + '" font-weight="' + (o.w || 700) + '" font-size="' + (o.s || 28) + '" fill="' + (o.c || TINTA) + '" text-anchor="' + (o.a || 'middle') + '"' + (o.i ? ' font-style="italic"' : '') + '>' + t + '</text>'; };
  const SER = 'Cormorant Garamond,serif';
  const estrella = (cx, cy, r, o) => { o = o || {}; let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .42 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
    return '<path d="' + d + 'z" fill="' + (o.relleno || 'none') + '" stroke="' + (o.trazo || '#9a6e10') + '" stroke-width="' + (o.g || 3) + '" stroke-linejoin="round"' + (o.punteado ? ' stroke-dasharray="7 6"' : '') + '/>'; };
  const corazon = (cx, cy, s, c) => '<path transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" d="M0 28C-34 4 -30 -26 -14 -26 -6 -26 0 -20 0 -14 0 -20 6 -26 14 -26 30 -26 34 4 0 28z" fill="' + c + '" stroke="' + TINTA + '" stroke-width="' + (3 / s).toFixed(2) + '" stroke-linejoin="round"/>';
  // negra: cabeza ovalada inclinada + plica a la derecha. (x, y) = centro de la cabeza; s = el espacio entre líneas del pentagrama
  const negra = (x, y, s, o) => { o = o || {}; const rx = s * .66, ry = s * .5, tr = o.punteado ? ' stroke="' + TINTA + '" stroke-width="2.4" stroke-dasharray="5 4" fill="' + (o.relleno || 'none') + '"' : ' fill="' + (o.relleno || TINTA) + '"'; const px = x + rx * .93;
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(-20 ' + x + ' ' + y + ')"' + tr + '/><path d="M' + px + ' ' + (y - ry * .25) + 'V' + (y - (o.tallo || s * 3.4)) + '" stroke="' + TINTA + '" stroke-width="' + Math.max(2.4, s * .13).toFixed(1) + '" fill="none"' + (o.punteado ? ' stroke-dasharray="5 4"' : '') + ' stroke-linecap="round"/>'; };
  // pentagrama con clave de sol (la misma de la partitura). y0 = línea de arriba; s = espacio. Devuelve {svg, y(nota)}: C4 = 0, D4 = 1, E4 = 2…
  const pauta = (x0, y0, w, s) => {
    let g = ''; for (let i = 0; i < 5; i++) g += '<path d="M' + x0 + ' ' + (y0 + i * s) + 'H' + (x0 + w) + '" stroke="' + TINTA + '" stroke-width="2.2"/>';
    const yG = y0 + 3 * s, k = s, cx = x0 + 3.4 * s;
    g += '<g transform="translate(' + cx + ' ' + yG + ')" fill="none" stroke="' + TINTA + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M' + .1 * k + ' ' + 3.2 * k + 'L' + .1 * k + ' ' + -3.4 * k + 'C' + .1 * k + ' ' + -5.6 * k + ' ' + 1.9 * k + ' ' + -5.6 * k + ' ' + 1.7 * k + ' ' + -3.6 * k + 'C' + 1.5 * k + ' ' + -1.9 * k + ' ' + -1.9 * k + ' ' + -1.4 * k + ' ' + -1.7 * k + ' ' + .8 * k + 'C' + -1.5 * k + ' ' + 2.3 * k + ' ' + .9 * k + ' ' + 2.4 * k + ' ' + 1.2 * k + ' ' + .6 * k + 'C' + 1.5 * k + ' ' + -1.2 * k + ' ' + -.6 * k + ' ' + -1.6 * k + ' ' + -.7 * k + ' ' + .2 * k + 'M' + .1 * k + ' ' + 3.2 * k + 'C' + .1 * k + ' ' + 4.4 * k + ' ' + -1.2 * k + ' ' + 4.6 * k + ' ' + -1.2 * k + ' ' + 3.5 * k + '"/></g>';
    const y = idx => y0 + 4 * s + (2 - idx) * s / 2; // E4 en la línea de abajo
    return { svg: g, y, ancho: w };
  };
  const linea = (xc, y, s) => '<path d="M' + (xc - s * 1.1) + ' ' + y + 'H' + (xc + s * 1.1) + '" stroke="' + TINTA + '" stroke-width="2.2"/>'; // línea adicional (DO central)
  // teclado: n blancas desde DO (índice 0 = DO). marcas {i: {c: color, t: etiqueta, lleno: bool}}, estrellas [i], dosNegras: pinta el grupo de dos negras con borde dorado
  const teclado = (x0, y0, w, h, n, o) => {
    o = o || {}; const kw = w / n, bw = kw * .58, bh = h * .62; let g = '', neg = '';
    const NOM = ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI'];
    for (let i = 0; i < n; i++) {
      const m = (o.marcas || {})[i], x = x0 + i * kw;
      g += '<rect x="' + x + '" y="' + y0 + '" width="' + kw + '" height="' + h + '" rx="5" fill="' + (m && m.lleno ? m.c : PAPEL) + '" stroke="' + TINTA + '" stroke-width="2.6"/>';
      if (m && m.lleno) g += '<rect x="' + (x + 3) + '" y="' + (y0 + 3) + '" width="' + (kw - 6) + '" height="' + (h - 6) + '" rx="3" fill="#fff" opacity=".22"/>';
      if (m) { g += TX(x + kw / 2, y0 + h - 18, m.t, { s: Math.min(34, kw * .46), c: m.lleno ? TINTA : NO[m.t] || AZUL }); if (!m.lleno && o.papel) g += '<circle cx="' + (x + kw / 2) + '" cy="' + (y0 + h - 60) + '" r="' + Math.min(20, kw * .26) + '" fill="none" stroke="' + (NO[m.t] || ORO) + '" stroke-width="3" stroke-dasharray="6 5"/>'; }
      else if (o.todas) g += TX(x + kw / 2, y0 + h - 14, NOM[i % 7], { s: Math.min(22, kw * .36), c: '#9a8a6a', w: 600 });
    }
    for (let i = 0; i < n - 1; i++) { const k = i % 7; if (k === 2 || k === 6) continue; neg += '<rect x="' + (x0 + (i + 1) * kw - bw / 2) + '" y="' + y0 + '" width="' + bw + '" height="' + bh + '" rx="4" fill="#2a1a0a" stroke="' + ((o.dosNegras && (k === 0 || k === 1)) ? ORO : '#000') + '" stroke-width="' + ((o.dosNegras && (k === 0 || k === 1)) ? 4 : 1.5) + '"/>'; }
    let ext = '';
    if (o.dosNegras) for (let i = 0; i < n - 1; i++) if (i % 7 === 0) { const xa = x0 + (i + 1) * kw - bw / 2, xb = x0 + (i + 2) * kw + bw / 2; ext += '<path d="M' + xa + ' ' + (y0 + bh + 10) + 'v10H' + xb + 'v-10" fill="none" stroke="' + ORO + '" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>'; }
    (o.estrellas || []).forEach(i => { ext += estrella(x0 + i * kw + kw / 2, y0 + h - 78, Math.min(28, kw * .4), { relleno: o.papel ? 'none' : '#e8b93c', punteado: o.papel, trazo: o.papel ? '#9a6e10' : '#9a6e10' }); });
    return g + neg + ext;
  };
  const R = {};
  // ---------- Lección 1 ----------
  // hoja 1 · la mano: los dedos 1-2-3 llevan DO RE MI. En la clase la mano la dibuja SVG.manoHoja (op.mano); en papel va la acuarela de mano-nino.webp con los números.
  R.mano = {
    titulo: 'Hoja 1 · la mano', pie: 'Escribe el número en cada dedo. El uno, DO. El dos, RE. El tres, MI.',
    svg(op) {
      const k = .78, ox = -88, oy = -84, tip = [[230, 455], [390, 200], [535, 160], [660, 210], [760, 345]], off = [[34, 18], [0, 58], [0, 58], [0, 56], [-8, 54]], col = ['#c23030', '#d97a1a', '#c9971a', '#4a8a3a', '#2a5ab0'], etq = ['DO', 'RE', 'MI', '', ''];
      let g = '<defs><clipPath id="hc"><rect x="0" y="0" width="600" height="640" rx="16"/></clipPath></defs>';
      if (op && !op.papel && op.mano) return '<div class="hj-mano">' + op.mano + '</div>';
      g += '<g clip-path="url(#hc)"><image href="' + ((op && op.base) || 'arte/') + 'mano-nino.webp" x="' + ox + '" y="' + oy + '" width="' + 1024 * k + '" height="' + 1024 * k + '" preserveAspectRatio="none"/></g><rect x="1.5" y="1.5" width="597" height="637" rx="16" fill="none" stroke="' + ORO + '" stroke-width="3"/>';
      tip.forEach(([tx, ty], i) => { const cx = tx * k + ox + off[i][0], cy = ty * k + oy + off[i][1], on = i < 3; g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (on ? 27 : 22) + '" fill="' + (on ? col[i] : '#d9c9a0') + '" stroke="' + TINTA + '" stroke-width="3"/>' + TX(cx, cy + 10, i + 1, { s: on ? 30 : 25, c: '#fff' }); if (etq[i]) g += TX(cx, cy - 36, etq[i], { s: 28, c: NO[etq[i]] }); });
      return g;
    },
  };
  // hoja 2 · las figuras: el pulso y la negra «tan»
  R.figuras = {
    titulo: 'Hoja 2 · el pulso y la negra', pie: 'Traza la negra grande y las cuatro del pentagrama. Cada una dice «tan».',
    svg(op) {
      const p = op && op.papel; let g = '';
      // el pulso: un corazón que late y cuatro latidos
      g += corazon(76, 78, 1.25, '#e86a6a') + TX(212, 56, 'el pulso', { s: 40, fam: SER, i: 1, c: SELLO, a: 'start' });
      for (let i = 0; i < 4; i++) { const cx = 222 + i * 108; g += '<circle cx="' + cx + '" cy="112" r="28" fill="' + (p ? 'none' : '#f5c9b8') + '" stroke="' + SELLO + '" stroke-width="3.4"' + (p ? ' stroke-dasharray="7 5"' : '') + '/>' + TX(cx, 123, i + 1, { s: 30, c: SELLO }); }
      g += '<path d="M24 196H576" stroke="' + ORO + '" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>';
      // la negra grande
      g += negra(124, 364, 92, { punteado: p, relleno: p ? 'none' : TINTA, tallo: 150 });
      g += TX(300, 296, 'negra', { s: 74, fam: SER, i: 1, c: AZUL, a: 'start' }) + TX(300, 358, 'dice «tan»', { s: 44, c: '#7a4a0e', a: 'start' });
      g += '<path d="M24 422H576" stroke="' + ORO + '" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>';
      // cuatro negras en un pentagrama sencillo
      const P = pauta(30, 494, 540, 22), x = [190, 295, 400, 505]; g += P.svg; x.forEach(xx => { g += linea(xx, P.y(0), 22) + negra(xx, P.y(0), 22, { punteado: p, relleno: p ? 'none' : TINTA }); });
      x.forEach(xx => { g += TX(xx, 634, 'tan', { s: 30, c: AZUL }); });
      return g;
    },
  };
  // hoja 3 · el teclado con DO RE MI y la frase MI MI RE RE DO
  R.teclado = {
    titulo: 'Hoja 3 · DO RE MI', pie: 'Pinta DO, RE y MI del color de la nota. Abajo, la frase de Mozart: MI MI RE RE DO.',
    svg(op) {
      const p = op && op.papel, ll = !p; let g = '';
      g += teclado(20, 20, 560, 250, 8, { papel: p, marcas: { 0: { c: NC.DO, t: 'DO', lleno: ll }, 1: { c: NC.RE, t: 'RE', lleno: ll }, 2: { c: NC.MI, t: 'MI', lleno: ll } }, todas: true });
      g += '<path d="M24 322H576" stroke="' + ORO + '" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>' + TX(300, 362, 'la frase de Mozart', { s: 36, fam: SER, i: 1, c: '#7a4a0e' });
      const P = pauta(30, 398, 540, 24), notas = [['MI', 2], ['MI', 2], ['RE', 1], ['RE', 1], ['DO', 0]], x = [190, 270, 350, 430, 510]; g += P.svg;
      notas.forEach(([n, idx], i) => { if (idx === 0) g += linea(x[i], P.y(0), 24); g += negra(x[i], P.y(idx), 24, { punteado: p, relleno: p ? 'none' : TINTA }) + TX(x[i], 556, n, { s: 34, c: NO[n] }); });
      g += TX(300, 612, 'tan · tan · tan · tan · tan', { s: 24, c: '#8a6a40', w: 600 });
      return g;
    },
  };
  // ---------- Preludio (David) ----------
  R.estrellas = {
    titulo: 'La hoja de David · una estrella en cada DO', pie: 'Pega o dibuja una estrella en cada DO, junto a las dos negras.',
    svg(op) {
      const p = op && op.papel; let g = '';
      g += teclado(20, 50, 560, 330, 8, { papel: p, estrellas: [0, 7], dosNegras: true });
      g += TX(300, 450, 'DO vive a la izquierda de las dos negras', { s: 28, c: AZUL });
      g += '<g transform="translate(300 540)">' + estrella(0, 0, 60, { relleno: p ? 'none' : '#e8b93c', punteado: p }) + '</g>' + TX(300, 636, p ? 'tu estrella' : 'la estrella del DO', { s: 26, c: '#8a6a40', w: 600 });
      return g;
    },
  };
  R['do-re'] = {
    titulo: 'La hoja de David · DO y RE', pie: 'DO está a la izquierda de las dos negras. RE, en medio de ellas.',
    svg(op) {
      const p = op && op.papel, ll = !p; let g = '';
      g += teclado(60, 40, 480, 300, 3, { papel: p, dosNegras: true, marcas: { 0: { c: NC.DO, t: 'DO', lleno: ll }, 1: { c: NC.RE, t: 'RE', lleno: ll } } });
      g += estrella(60 + 80, 40 + 300 - 140, 30, { relleno: p ? 'none' : '#e8b93c', punteado: p });
      g += TX(300, 396, 'las dos negras', { s: 30, c: '#7a4a0e', i: 1, fam: SER });
      const P = pauta(30, 470, 540, 22), x = [240, 360]; g += P.svg; g += linea(x[0], P.y(0), 22) + negra(x[0], P.y(0), 22, { punteado: p, relleno: p ? 'none' : TINTA }) + negra(x[1], P.y(1), 22, { punteado: p, relleno: p ? 'none' : TINTA });
      g += TX(x[0], 630, 'DO', { s: 34, c: NO.DO }) + TX(x[1], 622, 'RE', { s: 34, c: NO.RE });
      return g;
    },
  };
  R.palmas = {
    titulo: 'La hoja de David · las palmas con Tic', pie: 'Una palma por cada tan. Pinta una palma cada vez que Tic haga tic.',
    svg(op) {
      const p = op && op.papel; let g = '';
      g += corazon(70, 70, 1.1, '#e86a6a') + TX(190, 84, 'tic · tic · tic · tic', { s: 38, fam: SER, i: 1, c: SELLO, a: 'start' });
      for (let f = 0; f < 2; f++) for (let i = 0; i < 4; i++) { const cx = 90 + i * 140, cy = 250 + f * 170; g += '<circle cx="' + cx + '" cy="' + cy + '" r="56" fill="' + (p ? 'none' : (f ? '#f5e1a0' : '#f5c9b8')) + '" stroke="' + TINTA + '" stroke-width="3.4"' + (p ? ' stroke-dasharray="8 6"' : '') + '/>' + TX(cx, cy + 12, i + 1, { s: 38, c: f ? '#7a4a0e' : SELLO }); }
      g += TX(300, 596, 'palma · palma · palma · palma', { s: 26, c: '#8a6a40', w: 600 });
      return g;
    },
  };
  const orden = { l1: ['mano', 'figuras', 'teclado'], preludio: ['estrellas', 'do-re', 'palmas'] };
  return {
    NC, NO, R, orden,
    titulo: id => R[id].titulo, pie: id => R[id].pie,
    // el dibujo de la hoja (600 × 640)
    svg(id, op) { const s = R[id].svg(op || {}); return s.charAt(0) === '<' && s.indexOf('<div') === 0 ? s : '<svg viewBox="0 0 600 640" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:100%">' + s + '</svg>'; },
  };
})();
