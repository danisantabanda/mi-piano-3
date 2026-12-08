'use strict';
// =====================================================================
//  LAS HOJAS DE LA GUÍA: UNA hoja A4 por niño y por lección, dibujada por código (SVG, 1 unidad = 1 mm).
//  Sarah · Lección 1, David · Preludio, David · Lección 1. La usan la clase («La guía en papel») y la guía imprimible (guia/index.html).
//  Impresión a color: papel blanco, línea negra fina, y color SOLO en el sello JSB y en las bolitas numeradas de los dedos.
//  Hojas.svg(id, { base }) → <svg>…</svg> (base = carpeta de arte/: 'arte/' en la clase, '../arte/' en la guía).
// =====================================================================
const Hojas = (() => {
  const TINTA = '#1b1626', GRIS = '#6b6270', ORO = '#c9971a', SELLO = '#8a1414', SER = 'Cormorant Garamond,Georgia,serif', SAN = 'Andika,Arial,sans-serif';
  const DEDO = ['#1d3a8a', '#1d3a8a', '#1d3a8a', '#1d3a8a', '#1d3a8a']; // las bolitas de los dedos 1-5 (lo único con relleno, junto al sello)
  const NOM = ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI'];
  const TX = (x, y, t, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-family="' + (o.fam || SAN) + '" font-weight="' + (o.w || 700) + '" font-size="' + (o.s || 5) + '" fill="' + (o.c || TINTA) + '" text-anchor="' + (o.a || 'middle') + '"' + (o.i ? ' font-style="italic"' : '') + '>' + t + '</text>'; };
  const L = (x1, y1, x2, y2, w, c, d) => '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + (c || TINTA) + '" stroke-width="' + (w || .4) + '" fill="none"' + (d ? ' stroke-dasharray="' + d + '"' : '') + ' stroke-linecap="round"/>';
  const estrella = (cx, cy, r, o) => { o = o || {}; let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .42 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2); }
    return '<path d="' + d + 'z" fill="none" stroke="' + (o.c || GRIS) + '" stroke-width="' + (o.g || .45) + '" stroke-linejoin="round"' + (o.punteado ? ' stroke-dasharray="1.6 1.4"' : '') + '/>'; };
  // sello JSB a color (rojo lacre)
  const sello = (id, cx, cy, r) => '<defs><radialGradient id="sg-' + id + '" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#b02a2a"/><stop offset=".62" stop-color="' + SELLO + '"/><stop offset="1" stop-color="#5e0c0c"/></radialGradient></defs>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#sg-' + id + ')"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .84) + '" fill="none" stroke="#f3d9a0" stroke-width="' + (r * .05) + '" opacity=".6"/>' + TX(cx, cy + r * .24, 'JSB', { s: r * .78, fam: SER, i: 1, c: '#f3d9a0' });
  // negra: cabeza ovalada inclinada + plica a la derecha. (x, y) = centro de la cabeza; s = el espacio entre líneas del pentagrama. Sin relleno (para colorear); traza = punteada
  const negra = (x, y, s, o) => { o = o || {}; const rx = s * .66, ry = s * .5, px = x + rx * .93, g = Math.max(.4, s * .13);
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(-20 ' + x + ' ' + y + ')" fill="' + (o.hueca ? '#fff' : o.traza ? '#d9d5df' : TINTA) + '" stroke="' + TINTA + '" stroke-width="' + g.toFixed(2) + '"' + (o.traza ? ' stroke-dasharray="' + (s * .22).toFixed(2) + ' ' + (s * .2).toFixed(2) + '"' : '') + '/>' +
      '<path d="M' + px.toFixed(2) + ' ' + (y - ry * .25).toFixed(2) + 'V' + (y - (o.tallo || s * 3.4)).toFixed(2) + '" stroke="' + TINTA + '" stroke-width="' + g.toFixed(2) + '" fill="none" stroke-linecap="round"' + (o.traza ? ' stroke-dasharray="' + (s * .22).toFixed(2) + ' ' + (s * .2).toFixed(2) + '"' : '') + '/>'; };
  // pentagrama con clave de sol. y0 = línea de arriba; s = espacio. y(idx): C4 = 0, D4 = 1, E4 = 2… (E4 en la línea de abajo)
  const pauta = (x0, y0, w, s) => {
    let g = ''; for (let i = 0; i < 5; i++) g += L(x0, y0 + i * s, x0 + w, y0 + i * s, .35);
    const k = s * .7, cx = x0 + 3 * s, yG = y0 + 2.9 * s;
    g += '<g transform="translate(' + cx + ' ' + yG + ')" fill="none" stroke="' + TINTA + '" stroke-width="' + (s * .13).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"><path d="M' + .1 * k + ' ' + 3.2 * k + 'L' + .1 * k + ' ' + -3.4 * k + 'C' + .1 * k + ' ' + -5.6 * k + ' ' + 1.9 * k + ' ' + -5.6 * k + ' ' + 1.7 * k + ' ' + -3.6 * k + 'C' + 1.5 * k + ' ' + -1.9 * k + ' ' + -1.9 * k + ' ' + -1.4 * k + ' ' + -1.7 * k + ' ' + .8 * k + 'C' + -1.5 * k + ' ' + 2.3 * k + ' ' + .9 * k + ' ' + 2.4 * k + ' ' + 1.2 * k + ' ' + .6 * k + 'C' + 1.5 * k + ' ' + -1.2 * k + ' ' + -.6 * k + ' ' + -1.6 * k + ' ' + -.7 * k + ' ' + .2 * k + 'M' + .1 * k + ' ' + 3.2 * k + 'C' + .1 * k + ' ' + 4.4 * k + ' ' + -1.2 * k + ' ' + 4.6 * k + ' ' + -1.2 * k + ' ' + 3.5 * k + '"/></g>';
    return { svg: g, y: idx => y0 + 4 * s + (2 - idx) * s / 2 };
  };
  const adicional = (xc, y, s) => L(xc - s * 1.1, y, xc + s * 1.1, y, .4); // línea adicional (DO central)
  // teclado: n blancas desde DO, todo en línea (sin relleno). etiquetas: {i: 'DO'}; estrellas: [i] (estrella punteada para colorear); dosNegras: corchete en cada grupo de dos
  const teclado = (x0, y0, w, h, n, o) => {
    o = o || {}; const kw = w / n, bw = kw * .58, bh = h * .62; let g = '', neg = '', ext = '';
    for (let i = 0; i < n; i++) {
      const x = x0 + i * kw; g += '<rect x="' + x.toFixed(2) + '" y="' + y0 + '" width="' + kw.toFixed(2) + '" height="' + h + '" rx="1.2" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>';
      const t = (o.etiquetas || {})[i];
      if (t) g += TX(x + kw / 2, y0 + h - 3.5, t, { s: Math.min(7, kw * .42) });
      else if (o.todas) g += TX(x + kw / 2, y0 + h - 3, NOM[i % 7], { s: Math.min(4, kw * .3), c: GRIS, w: 600 });
    }
    for (let i = 0; i < n - 1; i++) { const k = i % 7; if (k === 2 || k === 6) continue; neg += '<rect x="' + (x0 + (i + 1) * kw - bw / 2).toFixed(2) + '" y="' + y0 + '" width="' + bw.toFixed(2) + '" height="' + bh.toFixed(2) + '" rx=".9" fill="#fff" stroke="' + TINTA + '" stroke-width=".7"/>'; }
    if (o.dosNegras) for (let i = 0; i < n - 1; i++) if (i % 7 === 0) { const xa = x0 + (i + 1) * kw - bw / 2, xb = x0 + (i + 2) * kw + bw / 2; ext += '<path d="M' + xa.toFixed(2) + ' ' + (y0 + bh + 2.2).toFixed(2) + 'v2.4H' + xb.toFixed(2) + 'v-2.4" fill="none" stroke="' + TINTA + '" stroke-width=".5" stroke-linejoin="round" stroke-linecap="round"/>'; }
    (o.estrellas || []).forEach(i => { ext += estrella(x0 + i * kw + kw / 2, y0 + h - 15, Math.min(6.5, kw * .38), { punteado: true }); });
    return g + neg + ext;
  };
  const encab0 = (x, y, num, titulo, instr) => '<circle cx="' + (x + 4) + '" cy="' + (y - 2) + '" r="4.2" fill="#fffdf7" stroke="' + ORO + '" stroke-width=".8"/>' + TX(x + 4, y - .4, num, { s: 5.2, fam: SER, c: '#1d3a8a' }) +
    TX(x + 11, y, titulo, { s: 7.4, fam: SER, i: 1, a: 'start' }) + TX(x + 11, y + 5.6, instr, { s: 3.6, c: GRIS, w: 400, a: 'start' });

  const encab = (x, y, num, titulo, instr, repaso) => encab0(x, y, num, titulo, instr) + (repaso ? '<rect x="168" y="' + (y - 6.4) + '" width="26" height="7" rx="3.5" fill="#fffdf7" stroke="' + ORO + '" stroke-width=".8"/>' + TX(181, y - 1.4, 'Repaso', { s: 3.8, fam: SAN }) : ''); // repaso = 1: rótulo «Repaso» (el bloque practica algo visto antes)

  // ---------- la mano en línea (PNG de línea negra con fondo transparente): bolitas de color puestas sobre las puntas medidas con PIL ----------
  const IMG_W = 590, IMG_H = 679;
  const PUNTAS = { izq: [[38, 332], [191, 82], [337, 38], [461, 90], [555, 217]], der: [[552, 332], [396, 82], [249, 38], [126, 90], [30, 217]] }; // px de la imagen: dedo 1 (pulgar) … 5 (meñique)
  // x, y = esquina de arriba a la izquierda; h = alto en mm. lado: 'izq' (pulgar a la izquierda) | 'der'. notas: {dedo: 'DO'} solo en la derecha
  const mano = (op, lado, x, y, h, notas) => {
    // vista desde arriba, como sobre el teclado: la mano izquierda lleva el pulgar a la DERECHA del dibujo y la derecha a la IZQUIERDA (así DO RE MI = dedos 1-2-3 van en el orden del teclado)
    const arch = lado === 'izq' ? 'der' : 'izq';
    const k = h / IMG_H, w = IMG_W * k; let g = '<image href="' + op.base + 'mano-' + arch + '-linea.png" x="' + x + '" y="' + y + '" width="' + w.toFixed(2) + '" height="' + h + '" preserveAspectRatio="none"/>';
    PUNTAS[arch].forEach(([px, py], i) => { const cx = x + px * k, cy = y + py * k, r = i === 0 ? 4.4 : 4.4;
      g += '<circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="' + r + '" fill="#fff" stroke="' + DEDO[i] + '" stroke-width="1.1"/>' ; // bolita vacía: el niño escribe el número
      const nt = notas && notas[i + 1]; if (nt) g += TX(cx, cy - 6.4, nt, { s: 5.2 }); });
    return { svg: g, w, x0: x, x1: x + w };
  };

  // ---------- partes de cada ejercicio ----------
  const bloqueManos = (op, y) => { // ejercicio «Mis dos manos»: la izquierda a la izquierda, la derecha a la derecha, rotuladas
    const h = 46, yh = y + 13; let g = encab(14, y, '1', 'Mis dos manos', 'Escribe el número en cada bolita.');
    const a = mano(op, 'izq', 34, yh, h), b = mano(op, 'der', 132, yh, h, { 1: 'DO', 2: 'RE', 3: 'MI' });
    g += a.svg + b.svg + TX(a.x0 + a.w / 2, yh + h + 6, 'mano izquierda', { s: 4.6 }) + TX(b.x0 + b.w / 2, yh + h + 6, 'mano derecha', { s: 4.6 });
    // en medio: qué es cada número
    ['pulgar', 'índice', 'medio', 'anular', 'meñique'].forEach((t, i) => { const yy = yh + 10 + i * 8; g += '<circle cx="93" cy="' + (yy - 1.4) + '" r="3" fill="' + DEDO[i] + '" stroke="' + TINTA + '" stroke-width=".3"/>' + TX(93, yy - .2, i + 1, { s: 3.8, c: '#fff' }) + TX(98, yy, t, { s: 3.8, a: 'start', w: 600 }); });
    return g;
  };
  const bloqueNegra = y => { // la figura: la negra «tan» + cuatro negras en el pentagrama
    let g = encab(14, y, '2', 'La negra «tan»', 'La cabeza de la negra va llena. Calca y pinta las cuatro.');
    const by = y + 8;
    g += negra(40, by + 15, 5, { tallo: 12 });
    g += TX(62, by + 15, 'negra · tan', { s: 12, fam: SER, i: 1, a: 'start' });
    const P = pauta(16, by + 24, 178, 4); g += P.svg;
    [78, 108, 138, 168].forEach(xx => { g += adicional(xx, P.y(0), 4) + negra(xx, P.y(0), 4, { traza: true }) + TX(xx, P.y(0) + 8, 'DO', { s: 3.8 }); });
    return g;
  };
  const bloqueTeclado = y => { // el teclado con DO RE MI y la frase MI MI RE RE DO
    let g = encab(14, y, '3', 'DO · RE · MI', 'Pinta DO, RE y MI. Abajo, la frase: MI MI RE RE DO.');
    g += teclado(20, y + 7, 170, 19, 8, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } });
    const P = pauta(16, y + 38, 178, 4), notas = [['MI', 2], ['MI', 2], ['RE', 1], ['RE', 1], ['DO', 0]], x = [80, 105, 130, 155, 180]; g += P.svg;
    notas.forEach(([n, idx], i) => { if (idx === 0) g += adicional(x[i], P.y(0), 4); g += negra(x[i], P.y(idx), 4, { traza: true }) + TX(x[i], P.y(0) + 8, n, { s: 4.4 }); });
    return g;
  };
  const bloqueEstrellas = y => { // Preludio 1: teclado con una estrella para colorear en cada DO
    let g = encab(14, y, '1', 'Una estrella en cada DO', 'Colorea una estrella en cada DO.');
    g += teclado(20, y + 12, 170, 42, 8, { dosNegras: true, estrellas: [0, 7], etiquetas: { 0: 'DO', 7: 'DO' } });
    return g;
  };
  const bloqueDoRe = y => { // Preludio 2: el DO y el RE junto a las dos negras (rodear)
    let g = encab(14, y, '2', 'DO y RE', 'Rodea el DO y el RE.');
    g += teclado(14, y + 12, 84, 40, 3, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE' } });
    const P = pauta(112, y + 20, 84, 4), x = [150, 176]; g += P.svg + adicional(x[0], P.y(0), 4) + negra(x[0], P.y(0), 4, { traza: true }) + negra(x[1], P.y(1), 4, { traza: true });
    g += TX(x[0], P.y(0) + 8, 'DO', { s: 4.4 }) + TX(x[1], P.y(0) + 8, 'RE', { s: 4.4 });
    return g;
  };
  const bloquePalmas = y => { // Preludio 3: las palmas del pulso (8 círculos)
    let g = encab(14, y, '3', 'Las palmas con Tic', 'Pinta un círculo por cada tic de Tic.');
    for (let f = 0; f < 2; f++) for (let i = 0; i < 4; i++) { const cx = 38 + i * 46, cy = y + 24 + f * 24; g += '<circle cx="' + cx + '" cy="' + cy + '" r="9.5" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>' + TX(cx, cy + 2.2, i + 1, { s: 6.5, c: GRIS }); }
    return g;
  };

  let BASE = 'arte/';
  const bloqueFiguras = y => { // lección 2: unir cada figura con su sonido (negra «tan», blanca «taaan»)
    let g = encab(14, y, '1', 'Corto y largo', 'Une cada figura con su sonido.');
    g += negra(34, y + 22, 5, { tallo: 13 }) + negra(34, y + 44, 5, { tallo: 13, hueca: 1 });
    g += '<circle cx="52" cy="' + (y + 22) + '" r="1.6" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/><circle cx="52" cy="' + (y + 44) + '" r="1.6" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>';
    // a la derecha, en desorden: «taaan» arriba y «tan» abajo
    g += '<circle cx="118" cy="' + (y + 22) + '" r="1.6" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/><circle cx="118" cy="' + (y + 44) + '" r="1.6" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>';
    g += TX(126, y + 24, 'taaan', { s: 11, fam: SER, i: 1, a: 'start' }) + TX(126, y + 46, 'tan', { s: 11, fam: SER, i: 1, a: 'start' });
    [[0, 2], [1, 1]].forEach(([r, n]) => { for (let i = 0; i < n * 1; i++) g += '<circle cx="' + (166 + i * 9) + '" cy="' + (y + 22 + r * 22 - 1.6) + '" r="3" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>'; });
    g += TX(166, y + 12, 'cuántos pulsos', { s: 3.6, c: GRIS, w: 400, a: 'start' });
    return g;
  };
  const bloqueCincoDedos = y => { // lección 2: cinco dedos, cinco teclas (une la bolita del dedo con su tecla)
    const op = { base: BASE }; let g = encab(14, y, '2', 'Cinco dedos, cinco teclas', 'Une cada dedo con su tecla.');
    const m = mano(op, 'der', 14, y + 20, 36, { 1: 'DO', 2: 'RE', 3: 'MI' });
    g += m.svg + teclado(66, y + 36, 125, 22, 5, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } });
    for (let i = 0; i < 5; i++) g += '<circle cx="' + (66 + 125 / 10 + i * 25).toFixed(1) + '" cy="' + (y + 36) + '" r="1.4" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>';
    g += TX(128, y + 27, 'toca con Bach: sube y baja', { s: 3.8, c: GRIS, w: 400 });
    return g;
  };
  const bloqueBlanca = y => { // lección 2: MI RE DO taaan en el pentagrama (calcar)
    let g = encab(14, y, '3', 'La blanca «taaan»', 'La cabeza de la blanca va hueca. Calca: MI · RE · DO taaan.');
    const by = y + 8; g += negra(36, by + 14, 5, { tallo: 12, hueca: 1 }) + TX(52, by + 15, 'blanca · taaan', { s: 11, fam: SER, i: 1, a: 'start' });
    const P = pauta(16, by + 24, 178, 4); g += P.svg;
    [[90, 2, 'MI', 'tan', 0], [125, 1, 'RE', 'tan', 0], [160, 0, 'DO', 'taaan', 1]].forEach(([xx, idx, n, sil, h]) => {
      if (idx === 0) g += adicional(xx, P.y(0), 4);
      g += negra(xx, P.y(idx), 4, { traza: true, hueca: h }) + TX(xx, P.y(0) + 8, n, { s: 4 }) + TX(xx, P.y(0) + 13, sil, { s: 3.8, c: GRIS, w: 400 }); });
    return g;
  };
  // ---------- lecciones 3 a 12 (Sarah): piezas comunes ----------
  const cir = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="' + (c || TINTA) + '" stroke-width="' + (c ? 1.1 : .5) + '"/>';
  const punt = (x, y, w, h, t) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2.5" fill="none" stroke="' + GRIS + '" stroke-width=".5" stroke-dasharray="2 1.6"/>' + (t ? TX(x + w / 2, y + h / 2 + 1.3, t, { s: 3.6, c: GRIS, w: 400 }) : '');
  const caja = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>';
  const puno = (cx, cy, s) => { // el puño cerrado, dibujado simple (silencio)
    const l = cx - s / 2, t = cy - s * .45, b = cy + s * .45, r = s / 8; let d = 'M' + l + ' ' + t; for (let i = 0; i < 4; i++) d += 'a' + r + ' ' + r + ' 0 0 1 ' + 2 * r + ' 0';
    d += 'V' + b + 'H' + l + 'z'; let g = '<path d="' + d + '" fill="#fff" stroke="' + TINTA + '" stroke-width=".6" stroke-linejoin="round"/>';
    for (let k = 1; k < 4; k++) g += L(l + 2 * r * k, t, l + 2 * r * k, t + s * .24, .5);
    return g + '<path d="M' + (l + s * .1) + ' ' + (t + s * .55) + 'Q' + cx + ' ' + (t + s * .34) + ' ' + (l + s * .9) + ' ' + (t + s * .55) + '" fill="none" stroke="' + TINTA + '" stroke-width=".5" stroke-linecap="round"/>'; };
  const flecha = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), c = 2.2; return L(x1, y1, x2, y2, .5) + L(x2, y2, x2 - c * Math.cos(a - .5), y2 - c * Math.sin(a - .5), .5) + L(x2, y2, x2 - c * Math.cos(a + .5), y2 - c * Math.sin(a + .5), .5); };
  const arco = (x1, x2, y, h) => '<path d="M' + x1 + ' ' + y + 'Q' + ((x1 + x2) / 2) + ' ' + (y - 2 * h) + ' ' + x2 + ' ' + y + '" fill="none" stroke="' + TINTA + '" stroke-width=".5"/>' + L(x2, y, x2 - 1.8, y - 2.2, .5) + L(x2, y, x2 + 1.8, y - 2.2, .5);
  const casa = (cx, y, s) => '<path d="M' + (cx - s / 2) + ' ' + (y + s * .45) + 'L' + cx + ' ' + y + 'L' + (cx + s / 2) + ' ' + (y + s * .45) + 'M' + (cx - s * .4) + ' ' + (y + s * .38) + 'V' + (y + s * .95) + 'H' + (cx + s * .4) + 'V' + (y + s * .38) + 'M' + (cx - s * .1) + ' ' + (y + s * .95) + 'V' + (y + s * .6) + 'H' + (cx + s * .1) + 'V' + (y + s * .95) + '" fill="none" stroke="' + TINTA + '" stroke-width=".6" stroke-linejoin="round" stroke-linecap="round"/>';
  const corazon = (cx, cy, r) => '<path d="M' + cx + ' ' + (cy + r * .9) + 'C' + (cx - r * 1.6) + ' ' + (cy - r * .1) + ' ' + (cx - r * .8) + ' ' + (cy - r * 1.2) + ' ' + cx + ' ' + (cy - r * .4) + 'C' + (cx + r * .8) + ' ' + (cy - r * 1.2) + ' ' + (cx + r * 1.6) + ' ' + (cy - r * .1) + ' ' + cx + ' ' + (cy + r * .9) + 'z" fill="none" stroke="' + TINTA + '" stroke-width=".6" stroke-linejoin="round"/>';
  const carita = (cx, cy, r, alegre) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + TINTA + '" stroke-width=".6"/>' + L(cx - r * .38, cy - r * .25, cx - r * .38, cy - r * .05, .7) + L(cx + r * .38, cy - r * .25, cx + r * .38, cy - r * .05, .7) +
    (alegre ? '<path d="M' + (cx - r * .5) + ' ' + (cy + r * .2) + 'Q' + cx + ' ' + (cy + r * .8) + ' ' + (cx + r * .5) + ' ' + (cy + r * .2) + '" fill="none" stroke="' + TINTA + '" stroke-width=".6" stroke-linecap="round"/>' : L(cx - r * .4, cy + r * .5, cx + r * .4, cy + r * .5, .6));
  const claveFa = (x, y0, s) => '<path d="M' + x + ' ' + (y0 + s) + 'C' + (x + s * 1.9) + ' ' + (y0 + s * .6) + ' ' + (x + s * 2.2) + ' ' + (y0 + s * 2.8) + ' ' + (x - s * .4) + ' ' + (y0 + s * 4.1) + '" fill="none" stroke="' + TINTA + '" stroke-width="' + (s * .22).toFixed(2) + '" stroke-linecap="round"/><circle cx="' + x + '" cy="' + (y0 + s) + '" r="' + (s * .3) + '" fill="' + TINTA + '"/><circle cx="' + (x + s * 2.7) + '" cy="' + (y0 + s * .75) + '" r="' + (s * .17) + '" fill="' + TINTA + '"/><circle cx="' + (x + s * 2.7) + '" cy="' + (y0 + s * 1.65) + '" r="' + (s * .17) + '" fill="' + TINTA + '"/>';
  const silencioNegra = (cx, y0, s, d) => '<path d="M' + (cx + s * .35) + ' ' + (y0 + s * .6) + 'L' + (cx - s * .4) + ' ' + (y0 + s * 1.4) + 'L' + (cx + s * .4) + ' ' + (y0 + s * 2.2) + 'L' + (cx - s * .3) + ' ' + (y0 + s * 3) + 'C' + (cx + s * .6) + ' ' + (y0 + s * 2.8) + ' ' + (cx + s * .5) + ' ' + (y0 + s * 3.6) + ' ' + (cx - s * .1) + ' ' + (y0 + s * 3.6) + '" fill="none" stroke="' + TINTA + '" stroke-width="' + (s * .22).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="' + (d || '') + '"/>';
  // un renglón: pentagrama con notas [{x, i (C4 = 0), n: nombre, h: hueca, s: 1 = llena (sin calco)}]
  const renglon = (y0, notas) => { const P = pauta(16, y0, 178, 4); let g = P.svg;
    notas.forEach(o => { if (o.i === 0) g += adicional(o.x, P.y(0), 4); g += negra(o.x, P.y(o.i), 4, { traza: !o.s, hueca: o.h }) + (o.n ? TX(o.x, P.y(0) + 8, o.n, { s: 4.2 }) : ''); });
    return g; };
  const FRASE_A = (hueca) => [[54, 0, 'DO'], [76, 0, 'DO'], [98, 4, 'SOL'], [120, 4, 'SOL'], [142, 5, 'LA'], [164, 5, 'LA'], [186, 4, 'SOL']].map(([x, i, n], k) => ({ x, i, n, h: hueca && k === 6 }));
  const cajasDedos = (y, nombres) => { let g = '';
    nombres.forEach((n, i) => { const x = 20 + i * 25; g += caja(x, y + 12, 22, 18) + TX(x + 11, y + 24.5, n, { s: 6.4 }) + cir(x + 11, y + 39, 4.2, DEDO[0]); });
    return g + TX(105, y + 52, 'Escribe 1, 2, 3, 4 o 5 en cada bolita.', { s: 3.8, c: GRIS, w: 400 }); };
  const unirFilas = (y, filas, ops) => { let g = ''; filas.forEach((t, r) => { const yy = y + 18 + r * 16; g += TX(22, yy, t, { s: 6.5, a: 'start', fam: SER, i: 1 }) + cir(112, yy - 1.6, 3.4) + TX(118, yy, ops[0], { s: 5, a: 'start' }) + cir(152, yy - 1.6, 3.4) + TX(158, yy, ops[1], { s: 5, a: 'start' }); }); return g; };

  const B2 = {
    l3a: (op, y) => { let g = encab(14, y, '1', 'El puño: silencio', 'Toca tres tics y en el cuarto cierra el puño.');
      for (let i = 0; i < 4; i++) { const x = 20 + i * 44, cx = x + 20; g += caja(x, y + 11, 40, 28) + (i < 3 ? negra(cx - 1.5, y + 28, 5, { tallo: 12 }) : puno(cx, y + 24, 15)) + TX(cx, y + 36.5, i < 3 ? 'suena' : 'silencio', { s: 3.8, c: GRIS, w: 400 }); }
      return g + TX(105, y + 50, 'El silencio dura lo mismo que una nota.', { s: 5, fam: SER, i: 1 }); },
    l3b: (op, y) => { let g = encab(14, y, '2', 'Encierra los silencios', 'Rodea con un círculo cada puño.');
      ['NNNS', 'NSNN', 'SNSN'].forEach((p, r) => { for (let i = 0; i < 4; i++) { const x = 20 + i * 44, by = y + 10 + r * 16; g += caja(x, by, 40, 14); g += p[i] === 'N' ? negra(x + 18.5, by + 10, 3, { tallo: 8 }) : puno(x + 20, by + 7.5, 9); } });
      return g; },
    l3c: (op, y) => { let g = encab(14, y, '3', 'Dibuja un silencio', 'Calca el silencio entre las notas: MI · RE · silencio · DO.'); const y0 = y + 24, P = pauta(16, y0, 178, 4); g += P.svg;
      [[70, 2, 'MI'], [100, 1, 'RE']].forEach(([x, i, n]) => { g += negra(x, P.y(i), 4, { traza: 1 }) + TX(x, P.y(0) + 8, n, { s: 4.2 }); });
      g += silencioNegra(130, y0, 4, '1 .9') + puno(130, P.y(0) + 6.5, 7) + adicional(160, P.y(0), 4) + negra(160, P.y(0), 4, { traza: 1 }) + TX(160, P.y(0) + 8, 'DO', { s: 4.2 });
      return g + TX(105, y + 61, 'El puño cerrado también es música.', { s: 4.6, fam: SER, i: 1 }); },
    l4a: (op, y) => { let g = encab(14, y, '1', 'Cinco dedos, cinco notas', 'Escribe el nombre de cada tecla. FA y SOL son nuevas.'); const m = mano(op, 'der', 14, y + 17, 38, { 1: 'DO', 2: 'RE', 3: 'MI' }); g += m.svg + teclado(66, y + 33, 125, 20, 5, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } });
      for (let i = 0; i < 5; i++) { const cx = 66 + 12.5 + i * 25; g += cir(cx, y + 29, 3.2, DEDO[0]) + TX(cx, y + 30.2, i + 1, { s: 3.6 }) + L(cx - 8, y + 61, cx + 8, y + 61, .4); }
      return g; },
    l4b: (op, y) => { let g = encab(14, y, '2', 'DO · RE · MI · FA · SOL', 'Calca las cinco notas, subiendo.'); const P = pauta(16, y + 24, 178, 4); g += P.svg;
      ['DO', 'RE', 'MI', 'FA', 'SOL'].forEach((n, i) => { const x = 60 + i * 27; if (i === 0) g += adicional(x, P.y(0), 4); g += negra(x, P.y(i), 4, { traza: 1 }) + TX(x, P.y(0) + 8, n, { s: 4.2 }); }); return g; },
    l4c: (op, y) => encab(14, y, '3', 'La frase del tema', 'Escribe el dedo de cada nota: FA FA MI MI RE RE DO.') + cajasDedos(y, ['FA', 'FA', 'MI', 'MI', 'RE', 'RE', 'DO']),
    l5a: (op, y) => { let g = encab(14, y, '1', 'El DO del medio', 'Pinta la estrellita del DO central, el de en medio.');
      g += teclado(14, y + 11, 182, 44, 15, { etiquetas: { 0: 'DO', 7: 'DO', 14: 'DO' }, dosNegras: true }) + estrella(14 + 182 / 15 * 7.3, y + 35.5, 3.6, { punteado: true });
      return g + flecha(60, y + 63, 20, y + 63) + TX(64, y + 64.5, 'grave', { s: 5, a: 'start' }) + flecha(150, y + 63, 190, y + 63) + TX(146, y + 64.5, 'agudo', { s: 5, a: 'end' }); },
    l5b: (op, y) => { let g = encab(14, y, '2', '¿Grave o agudo?', 'Escucha y rodea lo que oyes.');
      return g + unirFilas(y, ['Escucho 1', 'Escucho 2', 'Escucho 3'], ['grave', 'agudo']); },
    l5c: (op, y) => { let g = encab(14, y, '3', 'Entre los dos pentagramas', 'Pinta la nota DO central y dibuja una nota donde cae.'); const y0 = y + 14, y1 = y0 + 24, s = 4;
      for (let i = 0; i < 5; i++) g += L(16, y1 + i * s, 194, y1 + i * s, .35); const P = pauta(16, y0, 178, s);
      g += P.svg + L(16, y0, 16, y1 + 16, .5) + claveFa(24, y1, s);
      g += L(98, y0 + 20, 122, y0 + 20, 1, ORO) + negra(110, y0 + 20, 4, { traza: 1 }) + TX(142, y0 + 21.4, 'DO central', { s: 5, a: 'start' }) + L(124, y0 + 20, 138, y0 + 20, .5, GRIS, '1 1');
      return g + TX(190, y0 - 3, 'agudo ↑', { s: 4.2, c: GRIS, w: 400, a: 'end' }) + TX(190, y1 + 21, 'grave ↓', { s: 4.2, c: GRIS, w: 400, a: 'end' }); },
    l6a: (op, y) => { let g = encab(14, y, '1', 'Paso y salto', 'Paso: la nota vecina. Salto: te saltas una o más.'); const x0 = 33, w = 145, kw = w / 5, kx = i => x0 + kw * (i + .5), ky = y + 30;
      g += teclado(x0, ky, w, 22, 5, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI', 3: 'FA', 4: 'SOL' } }) + arco(kx(0), kx(1), ky - 2, 4) + TX((kx(0) + kx(1)) / 2, ky - 8, 'paso', { s: 4.4 }) + arco(kx(2), kx(4), ky - 2, 8) + TX(kx(3), ky - 11, 'salto', { s: 4.4 });
      return g + TX(105, y + 62, 'DO → RE es un paso. MI → SOL es un salto.', { s: 4.4, fam: SER, i: 1 }); },
    l6b: (op, y) => { let g = encab(14, y, '2', '¿Paso o salto?', 'Escucha a Bach y rodea.'); return g + unirFilas(y, ['DO → RE', 'DO → SOL', 'MI → FA'], ['paso', 'salto']); },
    l6c: (op, y) => { let g = encab(14, y, '3', 'Un salto en el pentagrama', 'Calca: DO DO SOL SOL. ¿Dónde está el salto?'); const y0 = y + 26, P = pauta(16, y0, 178, 4); g += P.svg;
      [[60, 0, 'DO'], [88, 0, 'DO'], [116, 4, 'SOL'], [144, 4, 'SOL']].forEach(([x, i, n]) => { if (i === 0) g += adicional(x, P.y(0), 4); g += negra(x, P.y(i), 4, { traza: 1 }) + TX(x, P.y(0) + 8, n, { s: 4.2 }); });
      return g + arco(90, 114, y0 - 3, 5) + TX(102, y0 - 11, 'salto', { s: 4.4 }); },
    l7a: (op, y) => { let g = encab(14, y, '1', 'La mano se estira', 'El dedo 5 se estira y alcanza el LA. Dibuja tu mano estirada.'); const m = mano(op, 'der', 14, y + 18, 40, { 1: 'DO', 2: 'RE', 3: 'MI' });
      return g + m.svg + flecha(m.x1 + 1, y + 31, m.x1 + 16, y + 31) + TX(m.x1 + 19, y + 33, 'LA', { s: 7, a: 'start' }) + punt(86, y + 12, 104, 50, 'dibuja aquí la mano estirada'); },
    l7b: (op, y) => { let g = encab(14, y, '2', 'El dedo 5 estirado', 'Escribe el dedo de cada tecla y pinta el LA.'); const x0 = 30, w = 150, kw = w / 6;
      g += teclado(x0, y + 12, w, 34, 6, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI', 3: 'FA', 4: 'SOL', 5: 'LA' } }) + estrella(x0 + kw * 5.68, y + 27, 4.2, { punteado: true });
      for (let i = 0; i < 6; i++) g += cir(x0 + kw * (i + .5), y + 55, 4.2, DEDO[0]); return g; },
    l7c: (op, y) => { let g = encab(14, y, '3', 'La frase A', 'Calca: DO DO SOL SOL LA LA SOL.'); return g + renglon(y + 26, FRASE_A(false)); },
    l8a: (op, y) => { let g = encab(14, y, '1', 'Las frases de la canción', 'Escucha y numera 1, 2, 3 las frases en el orden que cantas.');
      [0, 1, 2].forEach(i => { const x = 20 + i * 60, cx = x + 26, cy = y + 19; g += '<rect x="' + x + '" y="' + (y + 11) + '" width="52" height="16" rx="2" fill="none" stroke="' + TINTA + '" stroke-width=".5"/>';
        g += i === 0 ? cir(cx, cy, 4.5) : i === 1 ? '<rect x="' + (cx - 4.5) + '" y="' + (cy - 4.5) + '" width="9" height="9" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>' : '<path d="M' + cx + ' ' + (cy - 5) + 'L' + (cx + 5) + ' ' + (cy + 4) + 'H' + (cx - 5) + 'z" fill="#fff" stroke="' + TINTA + '" stroke-width=".5" stroke-linejoin="round"/>';
        g += cir(cx, y + 40, 6, DEDO[0]) + TX(cx, y + 54, 'escribe aquí el número', { s: 3.6, c: GRIS, w: 400 }); });
      return g; },
    l8b: (op, y) => { let g = encab(14, y, '2', 'Dios te ama', 'Pinta el corazón y dibuja a alguien que te ama.'); return g + corazon(44, y + 32, 15) + punt(80, y + 12, 110, 48, 'dibuja aquí a alguien que te ama'); },
    l8c: (op, y) => { let g = encab(14, y, '3', 'Mi nota en el pentagrama', 'Calca el DO. Después dibuja tú los dos SOL.'); const y0 = y + 26, P = pauta(16, y0, 178, 4); g += P.svg;
      g += adicional(70, P.y(0), 4) + negra(70, P.y(0), 4, { traza: 1 }) + adicional(100, P.y(0), 4) + negra(100, P.y(0), 4, { traza: 1 });
      [[70, 'DO'], [100, 'DO'], [130, 'SOL'], [160, 'SOL']].forEach(([x, n]) => { g += TX(x, P.y(0) + 8, n, { s: 4.2 }); }); return g; },
    l9a: (op, y) => { let g = encab(14, y, '1', 'Las partes A · B · A', 'Colorea igual las partes que se parecen.');
      ['A', 'B', 'A'].forEach((t, i) => { const x = 22 + i * 58; g += '<rect x="' + x + '" y="' + (y + 13) + '" width="52" height="30" rx="4" fill="none" stroke="' + TINTA + '" stroke-width=".6"/>' + TX(x + 26, y + 33, t, { s: 17, fam: SER, i: 1 }); });
      return g + TX(105, y + 54, 'A y B se parecen… y son distintas.', { s: 5, fam: SER, i: 1 }); },
    l9b: (op, y) => { let g = encab(14, y, '2', 'La frase B', 'Calca las tres primeras notas: SOL · SOL · FA.'); const y0 = y + 24, P = pauta(16, y0, 178, 4); g += P.svg;
      [[60, 4, 'SOL'], [88, 4, 'SOL'], [116, 3, 'FA']].forEach(([x, i, n]) => { g += negra(x, P.y(i), 4, { traza: 1 }) + TX(x, P.y(0) + 8, n, { s: 4.2 }); });
      return g + TX(158, P.y(0) + 8, 'sigue: FA · MI · MI · RE', { s: 3.8, c: GRIS, w: 400 }); },
    l9c: (op, y) => encab(14, y, '3', 'Mis dedos en la frase B', 'Escribe el dedo: SOL SOL FA FA MI MI RE.') + cajasDedos(y, ['SOL', 'SOL', 'FA', 'FA', 'MI', 'MI', 'RE']),
    l10a: (op, y) => { let g = encab(14, y, '1', 'Salir y volver a casa', 'En A sales de casa; en B paseas; en A vuelves.');
      g += casa(36, y + 14, 24) + TX(36, y + 46, 'A', { s: 9, fam: SER, i: 1 }) + TX(36, y + 53, 'empezar', { s: 3.8, c: GRIS, w: 400 }) + casa(174, y + 14, 24) + TX(174, y + 46, 'A', { s: 9, fam: SER, i: 1 }) + TX(174, y + 53, 'volver', { s: 3.8, c: GRIS, w: 400 });
      return g + flecha(52, y + 26, 68, y + 26) + flecha(142, y + 26, 158, y + 26) + punt(70, y + 12, 70, 36, 'dibuja a Bach paseando') + TX(105, y + 53, 'B · salir', { s: 3.8, c: GRIS, w: 400 }); },
    l10b: (op, y) => encab(14, y, '2', 'Las notas de A', 'Calca la frase A: DO DO SOL SOL LA LA SOL.') + renglon(y + 26, FRASE_A(false)),
    l10c: (op, y) => { let g = encab(14, y, '3', 'El programa de mi concierto', 'Dibuja tu programa: lo que toco y un dibujo que me guste.');
      g += TX(105, y + 19, 'Tema de Mozart · K. 265', { s: 8, fam: SER, i: 1 });
      ['A', 'B', 'A'].forEach((t, i) => { const x = 62 + i * 30; g += caja(x, y + 24, 24, 12) + TX(x + 12, y + 33, t, { s: 7, fam: SER, i: 1 }); });
      return g + punt(20, y + 40, 170, 24, 'dibuja aquí'); },
    l11a: (op, y) => { let g = encab(14, y, '1', 'Cómo me fue', 'Dibuja o escribe: qué me salió y qué me cuesta.');
      [['Me salió', 1], ['Me cuesta', 0]].forEach(([t, a], i) => { const x = 14 + i * 94; g += '<rect x="' + x + '" y="' + (y + 11) + '" width="88" height="52" rx="3" fill="none" stroke="' + GRIS + '" stroke-width=".5" stroke-dasharray="2 1.6"/>' + carita(x + 14, y + 25, 8, a) + TX(x + 28, y + 27, t, { s: 6.2, a: 'start', fam: SER, i: 1 }) + L(x + 6, y + 44, x + 82, y + 44, .35, GRIS, '1.4 1.2') + L(x + 6, y + 55, x + 82, y + 55, .35, GRIS, '1.4 1.2'); });
      return g; },
    l11b: (op, y) => { let g = encab(14, y, '2', '¿Qué nota es?', 'Escribe el nombre de cada nota.', 1); const y0 = y + 22, P = pauta(16, y0, 178, 4); g += P.svg;
      [['MI', 2], ['SOL', 4], ['DO', 0], ['LA', 5], ['RE', 1], ['FA', 3]].forEach(([n, i], k) => { const x = 54 + k * 26; if (i === 0) g += adicional(x, P.y(0), 4); g += negra(x, P.y(i), 4) + L(x - 6, P.y(0) + 9, x + 6, P.y(0) + 9, .4); });
      return g; },
    l11c: (op, y) => { let g = encab(14, y, '3', 'Lo que ya toco sin ayuda', 'Pinta una estrella por cada cosa que ya toco sola.');
      ['El tema de Mozart', 'El dúo con la app', 'Mis cinco dedos'].forEach((t, r) => { const yy = y + 21 + r * 16; g += TX(26, yy, t, { s: 7, a: 'start', fam: SER, i: 1 }) + estrella(150, yy - 2, 6, { punteado: true }); });
      return g; },
    l12a: (op, y) => { let g = encab(14, y, '1', 'La portada del concierto', 'Dibuja tu portada y calca tu firma al final.');
      g += '<rect x="40" y="' + (y + 11) + '" width="130" height="53" rx="3" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>' + TX(46, y + 17, 'J.J.', { s: 4.6, fam: SER, i: 1, a: 'start', c: GRIS }) + TX(105, y + 22, 'Mi pequeño concierto', { s: 8.4, fam: SER, i: 1 }) + punt(52, y + 26, 106, 17, 'dibuja aquí')
        + '<text x="105" y="' + (y + 54) + '" font-family="' + SER + '" font-weight="700" font-style="italic" font-size="10" text-anchor="middle" fill="none" stroke="' + TINTA + '" stroke-width=".35" stroke-dasharray="1 .8">S.D.G.</text>' + TX(105, y + 60, 'Soli Deo Gloria · Solo a Dios la gloria', { s: 3.6, c: GRIS, w: 400 });
      return g; },
    l12b: (op, y) => encab(14, y, '2', 'Las notas del tema', 'Calca la frase: DO DO SOL SOL LA LA SOL. La última, larga.', 1) + renglon(y + 26, FRASE_A(true)),
    l12c: (op, y) => { let g = encab(14, y, '3', 'Mi concierto en cuatro pasos', 'Pinta la estrella cuando hagas cada paso.');
      ['Preparar', 'Saludar', 'Tocar', 'Agradecer'].forEach((t, i) => { const x = 16 + i * 46; g += caja(x, y + 11, 42, 48) + cir(x + 7, y + 18, 4.2, DEDO[0]) + TX(x + 7, y + 19.4, i + 1, { s: 4.2 }) + TX(x + 21, y + 33, t, { s: 5.2, fam: SER, i: 1 }) + estrella(x + 21, y + 48, 7, { punteado: true }); });
      return g; },
  };
  // ---------- David (4 años, no lee ni escribe): lecciones 2 a 12 y Preludio 2 a 8. Colorea, rodea, une con línea gruesa o pasa el dedo sobre trazos grandes ----------
  const circP = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + GRIS + '" stroke-width=".6" stroke-dasharray="1.6 1.4"/>'; // círculo punteado para colorear o dibujar
  const pto = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="2.6" fill="#fff" stroke="' + TINTA + '" stroke-width=".9"/>'; // punto para unir
  const huella = (x, y, k) => { k = k || 1; return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (2.3 * k) + '" ry="' + (3.6 * k) + '" fill="none" stroke="' + TINTA + '" stroke-width=".6" transform="rotate(12 ' + x + ' ' + y + ')"/><ellipse cx="' + (x + .2 * k) + '" cy="' + (y - 4.4 * k) + '" rx="' + (1.1 * k) + '" ry="' + (.9 * k) + '" fill="none" stroke="' + TINTA + '" stroke-width=".5"/>'; };
  const onda = (x, y, len) => { let d = 'M' + x + ' ' + y; for (let t = 0; t <= len; t += 1) d += 'L' + (x + t).toFixed(1) + ' ' + (y + Math.sin(t / 2.1) * 3).toFixed(2); return '<path d="' + d + '" fill="none" stroke="' + TINTA + '" stroke-width="1.1" stroke-linecap="round"/>'; };
  const flechaG = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), c = 3.2; return L(x1, y1, x2, y2, 1.1, TINTA, '2.2 1.8') + L(x2, y2, x2 - c * Math.cos(a - .5), y2 - c * Math.sin(a - .5), 1.1) + L(x2, y2, x2 - c * Math.cos(a + .5), y2 - c * Math.sin(a + .5), 1.1); };
  const arcoG = (x1, y1, x2, y2, h) => { const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - 2 * h, a = Math.atan2(y2 - cy, x2 - cx), c = 3;
    return '<path d="M' + x1 + ' ' + y1 + 'Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="' + TINTA + '" stroke-width="1.1" stroke-dasharray="2.2 1.8" stroke-linecap="round"/>' + L(x2, y2, x2 - c * Math.cos(a - .5), y2 - c * Math.sin(a - .5), 1.1) + L(x2, y2, x2 - c * Math.cos(a + .5), y2 - c * Math.sin(a + .5), 1.1); };
  // renglón de pentagrama GRANDE (espacio 6 mm). notas: {x, i (C4 = 0), m, n}. m: 't' calco gris para colorear · 'ht' blanca hueca de calco · 'k' llena · 'h' hueca · 'p' círculo punteado para colorear · 'e' estrella para colorear · 'c' punto para colorear · 's' puño. n = nombre (opcional, solo los que conoce)
  const dRen = (y0, notas, o) => { o = o || {}; const s = 6, P = pauta(16, y0, 178, s); let g = P.svg;
    notas.forEach(q => { const yy = P.y(q.i); if (q.i === 0 && q.m !== 's') g += L(q.x - s * 1.1, yy, q.x + s * 1.1, yy, .45);
      if (q.m === 'p') g += circP(q.x, yy, s * .85); else if (q.m === 'e') g += estrella(q.x, yy, s * .9, { punteado: true });
      else if (q.m === 'c') g += '<circle cx="' + q.x + '" cy="' + yy + '" r="' + (s * .6) + '" fill="#fff" stroke="' + TINTA + '" stroke-width=".8"/>';
      else if (q.m === 's') g += puno(q.x, yy, 11);
      else g += negra(q.x, yy, s, { traza: q.m === 't' || q.m === 'ht', hueca: q.m === 'h' || q.m === 'ht', tallo: o.sinTallo ? .1 : s * 3.2 });
      if (q.n) g += TX(q.x, P.y(0) + 12, q.n, { s: 4.6 }); });
    return { svg: g, y: P.y }; };
  const teclasD = (x, y, w, h, n, nombres, o) => teclado(x, y, w, h, n, Object.assign({ etiquetas: nombres, dosNegras: false }, o || {}));
  const bolitasDedos = (x0, w, n, y) => { let g = ''; for (let i = 0; i < n; i++) g += cir(x0 + w / n * (i + .5), y, 3.6, DEDO[0]); return g; };
  // unir un sonido corto con un pasito y uno largo con un camino
  const corLar = (y, izq) => { let g = '';
    const R = [y + 24, y + 48];
    izq.forEach((f, r) => { g += f(R[r]) + pto(80, R[r]); });
    // a la derecha, cruzados: arriba el camino (largo), abajo el pasito (corto)
    g += pto(118, R[0]); for (let i = 0; i < 7; i++) g += huella(132 + i * 8, R[0] + (i % 2 ? 1.6 : -1.6), .85);
    g += pto(118, R[1]) + huella(135, R[1], 1.3);
    return g; };
  const ondaCorta = yy => onda(30, yy, 14), ondaLarga = yy => onda(30, yy, 42);
  const negraFig = yy => negra(46, yy + 1, 6, { tallo: 15 }), blancaFig = yy => negra(46, yy + 1, 6, { tallo: 15, hueca: 1 });
  const cuatroCajas = (y, h) => { let g = ''; for (let i = 0; i < 4; i++) { const x = 20 + i * 44, cx = x + 20; g += caja(x, y + 11, 40, h) + (i < 3 ? negra(cx - 2, y + 11 + h * .68, 6, { tallo: 15 }) : puno(cx, y + 11 + h / 2, 22)); } return g; };
  const rodeaPuños = (y, filas) => { let g = ''; filas.forEach((p, r) => { for (let i = 0; i < 4; i++) { const x = 20 + i * 44, by = y + 11 + r * 25; g += caja(x, by, 40, 22) + (p[i] === 'N' ? negra(x + 18, by + 15, 4.4, { tallo: 11 }) : puno(x + 20, by + 11, 13)); } }); return g; };
  const pasoSalto = (y, filas, h, gap) => { let g = ''; filas.forEach((saltoDer, r) => { const by = y + 11 + r * gap;
    [0, 1].forEach(c => { const x = c ? 114 : 20, esSalto = (c === 1) === saltoDer, y1 = by + h - 5; g += '<rect x="' + x + '" y="' + by + '" width="76" height="' + h + '" rx="3" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>';
      if (esSalto) g += cir(x + 9, y1, 2.8) + '<circle cx="' + (x + 38) + '" cy="' + y1 + '" r="2.4" fill="none" stroke="' + GRIS + '" stroke-width=".5" stroke-dasharray="1 1"/>' + cir(x + 67, y1, 2.8) + arcoG(x + 11, y1 - 3, x + 65, y1 - 3, 5);
      else g += cir(x + 27, y1, 2.8) + cir(x + 49, y1, 2.8) + arcoG(x + 30, y1 - 3, x + 46, y1 - 3, 3); }); }); return g; };
  const tecladoArcos = (y, nombres) => { const x0 = 30, w = 150, kw = w / 5, kx = i => x0 + kw * (i + .5), ky = y + 30;
    return teclado(x0, ky, w, 26, 5, { etiquetas: nombres }) + arcoG(kx(0), ky - 3, kx(1), ky - 3, 5) + TX((kx(0) + kx(1)) / 2, ky - 12, 'pasito', { s: 4.4 }) + arcoG(kx(2), ky - 3, kx(4), ky - 3, 10) + TX(kx(3), ky - 17, 'salto', { s: 4.4 }); };
  const manoTeclas = (op, y, notasMano, nombres, n) => { const m = mano(op, 'der', 20, y + 20, 40, notasMano); return m.svg + teclado(70, y + 34, 120, 24, n, { etiquetas: nombres }); };

  // ---------- bloques de REPASO (rótulo «Repaso»): practican algo visto en lecciones anteriores ----------
  const fraseX = (lista, h) => { const n = lista.length; return lista.map(([nom, i], k) => ({ x: Math.round(54 + k * (132 / (n - 1))), i, n: nom, h: h && k === n - 1 })); };
  const cajaFig = (cx, by, tipo, lab) => caja(cx - 22, by, 44, 24) + negra(cx - 2, by + 14, 5, { tallo: 11, hueca: tipo !== 'N', traza: tipo === 'n' || tipo === 'b' }) + TX(cx, by + 21.5, lab, { s: 4, fam: SER, i: 1 });
  const rodeaNotas = (y, lista) => { const P = pauta(16, y + 22, 178, 4); let g = P.svg; lista.forEach(([n, i], k) => { const x = 56 + k * 25; if (i === 0) g += adicional(x, P.y(0), 4); g += negra(x, P.y(i), 4) + TX(x, P.y(0) + 8, n, { s: 4.2 }); }); return g; };
  const iguales = y => { let g = ''; const fig = (t, x, yy) => (t === 'A' ? cir(x, yy, 7) : '<rect x="' + (x - 7) + '" y="' + (yy - 7) + '" width="14" height="14" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>') + TX(x + 14, yy + 3, t, { s: 8, fam: SER, i: 1 });
    return g + fig('A', 40, y + 24) + pto(70, y + 24) + fig('B', 40, y + 46) + pto(70, y + 46) + fig('B', 140, y + 24) + pto(124, y + 24) + fig('A', 140, y + 46) + pto(124, y + 46); };
  const gravesAgudos = y => teclado(20, y + 11, 170, 32, 8, { dosNegras: true }) + flechaG(105, y + 50, 26, y + 50) + TX(26, y + 57, 'grave', { s: 4.4, a: 'start' }) + flechaG(105, y + 50, 184, y + 50) + TX(184, y + 57, 'agudo', { s: 4.4, a: 'end' });
  const graveAgudoFilas = y => { let g = ''; [0, 1, 2].forEach(r => { const yy = y + 11 + r * 16; g += cir(36, yy + 6.5, 4.6, DEDO[0]) + TX(36, yy + 8.2, r + 1, { s: 4.8 }) + caja(70, yy, 50, 13) + caja(130, yy, 50, 13) + flechaG(95, yy + 2, 95, yy + 11) + flechaG(155, yy + 11, 155, yy + 2); }); return g; };
  const fraseTemaBolitas = y => { let g = ''; ['FA', 'FA', 'MI', 'MI', 'RE', 'RE', 'DO'].forEach((n, i) => { const cx = 28 + i * 25.5; g += '<circle cx="' + cx + '" cy="' + (y + 28) + '" r="9" fill="#fff" stroke="' + TINTA + '" stroke-width=".7"/>' + TX(cx, y + 47, n, { s: 6 }); }); return g; };
  const BR = {
    // Sarah
    rDoReMi: (op, y) => { const P = pauta(16, y + 31, 178, 4); let g = encab(14, y, '2', 'DO · RE · MI', 'Pinta DO, RE y MI. Calca: MI MI RE RE DO.', 1) + teclado(20, y + 7, 170, 19, 8, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } }) + P.svg;
      [['MI', 2], ['MI', 2], ['RE', 1], ['RE', 1], ['DO', 0]].forEach(([n, i], k) => { const x = 80 + k * 25; if (i === 0) g += adicional(x, P.y(0), 4); g += negra(x, P.y(i), 4, { traza: 1 }) + TX(x, P.y(0) + 8, n, { s: 4.2 }); }); return g; },
    rTanTaan: (op, y) => encab(14, y, '2', 'Completa el ritmo', 'Calca las figuras que faltan.', 1) + [[40, 'N', 'tan'], [105, 'N', 'tan'], [170, 'b', 'taaan']].map(([cx, t, l]) => cajaFig(cx, y + 10, t, l)).join('') + [[40, 'B', 'taaan'], [105, 'n', 'tan'], [170, 'b', 'taaan']].map(([cx, t, l]) => cajaFig(cx, y + 37, t, l)).join(''),
    rCalcaMiMi: (op, y) => encab(14, y, '2', 'MI MI RE RE DO', 'Calca la frase. La última nota es larga: taaan.', 1) + renglon(y + 24, fraseX([['MI', 2], ['MI', 2], ['RE', 1], ['RE', 1], ['DO', 0]], true)),
    rPunosS: (op, y) => encab(14, y, '2', 'Encierra los silencios', 'Rodea con un círculo cada puño.', 1) + rodeaPuños(y, ['NNSN', 'SNNS']),
    rDedosTema: (op, y) => encab(14, y, '2', 'Mis dedos en el tema', 'Escribe el dedo: FA FA MI MI RE RE DO.', 1) + cajasDedos(y, ['FA', 'FA', 'MI', 'MI', 'RE', 'RE', 'DO']),
    rRodeaDO: (op, y) => encab(14, y, '2', '¿Dónde está el DO?', 'Rodea todos los DO.', 1) + rodeaNotas(y, [['DO', 0], ['SOL', 4], ['DO', 0], ['MI', 2], ['FA', 3], ['DO', 0]]),
    rFraseA: (op, y) => encab(14, y, '3', 'La frase A', 'Calca: DO DO SOL SOL LA LA SOL.', 1) + renglon(y + 24, FRASE_A(false)),
    rDedosA: (op, y) => encab(14, y, '3', 'Mis dedos en la frase A', 'Escribe el dedo: DO DO SOL SOL LA LA SOL.', 1) + cajasDedos(y, ['DO', 'DO', 'SOL', 'SOL', 'LA', 'LA', 'SOL']),
    rFraseB: (op, y) => encab(14, y, '2', 'La frase B', 'Calca: SOL SOL FA FA MI MI RE.', 1) + renglon(y + 24, fraseX([['SOL', 4], ['SOL', 4], ['FA', 3], ['FA', 3], ['MI', 2], ['MI', 2], ['RE', 1]])),
    // David
    rpEstrellas: (op, y) => encab(14, y, '2', 'Una estrella en cada DO', 'Colorea una estrella en cada DO.', 1) + teclado(20, y + 11, 170, 36, 8, { dosNegras: true, estrellas: [0, 7], etiquetas: { 0: 'DO', 7: 'DO' } }),
    rpTresTeclas: (op, y) => encab(14, y, '2', 'Sus tres teclas', 'Colorea DO, RE y MI.', 1) + teclado(30, y + 11, 150, 36, 3, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } }),
    rpCortoLargo: (op, y) => encab(14, y, '2', 'Corto y largo', 'Une sonido y camino.', 1) + corLar(y, [ondaCorta, ondaLarga]),
    rpGraves: (op, y) => encab(14, y, '2', 'Graves y agudos', 'Pasa el dedo: baja y sube.', 1) + gravesAgudos(y),
    rpPunos: (op, y) => encab(14, y, '2', 'Encierra los silencios', 'Rodea cada puño.', 1) + rodeaPuños(y, ['NNSN', 'SNNS']),
    rpCincoTeclas: (op, y) => encab(14, y, '2', 'Sus cinco teclas', 'Colorea las cinco teclas.', 1) + teclado(30, y + 11, 150, 36, 5, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } }) + bolitasDedos(30, 150, 5, y + 53),
    rpPasito: (op, y) => encab(14, y, '2', 'Pasito y salto', 'Pasa el dedo por el arco.', 1) + tecladoArcos(y, {}),
    rdDoReMi: (op, y) => encab(14, y, '2', 'DO · RE · MI', 'Colorea DO, RE y MI.', 1) + teclado(20, y + 11, 170, 36, 8, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } }),
    rdCortoLargo: (op, y) => encab(14, y, '2', 'Corto y largo', 'Une nota y camino.', 1) + corLar(y, [negraFig, blancaFig]),
    rdPunos: (op, y) => encab(14, y, '2', 'Encierra los silencios', 'Rodea cada puño.', 1) + rodeaPuños(y, ['NNSN', 'SNNS']),
    rdTema: (op, y) => encab(14, y, '2', 'La frase del tema', 'Colorea cada bolita.', 1) + fraseTemaBolitas(y),
    rdGraveAgudo: (op, y) => encab(14, y, '2', '¿Grave o agudo?', 'Escucha y rodea la flecha.', 1) + graveAgudoFilas(y),
    rdSalto: (op, y) => encab(14, y, '2', '¿Pasito o salto?', 'Escucha y rodea el salto.', 1) + pasoSalto(y, [true, false], 22, 26),
    rdFraseA: (op, y) => encab(14, y, '3', 'La frase A', 'Colorea cada nota.', 1) + dRen(y + 18, FRASE_A(false).map(q => Object.assign(q, { m: 't' }))).svg,
    rdOrdenar: (op, y) => { let g = encab(14, y, '2', 'Las frases de la canción', 'Numera las frases: 1, 2, 3.', 1);
      [0, 1, 2].forEach(i => { const x = 20 + i * 60, cx = x + 26, cy = y + 22; g += '<rect x="' + x + '" y="' + (y + 11) + '" width="52" height="22" rx="2" fill="none" stroke="' + TINTA + '" stroke-width=".5"/>';
        g += i === 0 ? cir(cx, cy, 6) : i === 1 ? '<rect x="' + (cx - 6) + '" y="' + (cy - 6) + '" width="12" height="12" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>' : '<path d="M' + cx + ' ' + (cy - 7) + 'L' + (cx + 7) + ' ' + (cy + 5) + 'H' + (cx - 7) + 'z" fill="#fff" stroke="' + TINTA + '" stroke-width=".5" stroke-linejoin="round"/>';
        g += cir(cx, y + 46, 7, DEDO[0]); }); return g; },
    rdIguales: (op, y) => encab(14, y, '2', 'Las partes iguales', 'Une las partes iguales.', 1) + iguales(y),
  };

  const BD = {
    // ----- Preludio 2 a 8 -----
    p2a: (op, y) => encab(14, y, '1', 'Mis tres dedos', 'Colorea los tres dedos.') + mano(op, 'der', 82, y + 11, 54, { 1: 'DO', 2: 'RE', 3: 'MI' }).svg,
    p2b: (op, y) => encab(14, y, '2', 'Sus tres teclas', 'Colorea cada tecla.') + teclado(30, y + 11, 150, 36, 3, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } }) + bolitasDedos(30, 150, 3, y + 53),
    p2c: (op, y) => encab(14, y, '3', 'Tres puntos de color', 'Colorea los tres puntos.') + dRen(y + 18, [{ x: 80, i: 0, m: 'c', n: 'DO' }, { x: 120, i: 1, m: 'c', n: 'RE' }, { x: 160, i: 2, m: 'c', n: 'MI' }]).svg,
    p3a: (op, y) => encab(14, y, '1', 'Corto y largo', 'Une sonido y camino.') + corLar(y, [ondaCorta, ondaLarga]),
    p3b: (op, y) => { let g = encab(14, y, '2', 'Pasitos y camino', 'Pasa el dedo por las huellas.'); for (let i = 0; i < 4; i++) g += huella(40 + i * 40, y + 27, 1.7);
      g += L(30, y + 45, 176, y + 45, 1.1, TINTA, '2.2 1.8') + L(176, y + 45, 172, y + 42.5, 1.1) + L(176, y + 45, 172, y + 47.5, 1.1); for (let i = 0; i < 9; i++) g += huella(34 + i * 15, y + 45 + (i % 2 ? 3 : -3), .9); return g; },
    p3c: (op, y) => { const R = dRen(y + 18, [{ x: 90, i: 1, m: 'c' }, { x: 140, i: 0, m: 'c' }]); let g = encab(14, y, '3', 'Dos puntos de color', 'Colorea los dos puntos.') + R.svg;
      g += huella(90, y + 61, 1); for (let i = 0; i < 5; i++) g += huella(128 + i * 8, y + 61 + (i % 2 ? 1 : -1), .7); return g; },
    p4a: (op, y) => { let g = encab(14, y, '1', 'Arriba y abajo', 'Dibuja arriba y abajo.');
      g += punt(36, y + 10, 152, 26, 'aquí, el pajarito') + punt(36, y + 40, 152, 26, 'aquí, el oso') + flechaG(22, y + 34, 22, y + 12) + flechaG(22, y + 42, 22, y + 64); return g; },
    p4b: (op, y) => { let g = encab(14, y, '2', 'Graves y agudos', 'Pasa el dedo: baja y sube.') + teclado(20, y + 11, 170, 32, 8, { dosNegras: true });
      return g + flechaG(105, y + 50, 26, y + 50) + TX(26, y + 57, 'grave', { s: 4.4, a: 'start' }) + flechaG(105, y + 50, 184, y + 50) + TX(184, y + 57, 'agudo', { s: 4.4, a: 'end' }); },
    p4c: (op, y) => { const xs = [66, 94, 122, 150, 178], is = [0, 1, 2, 1, 0]; const R = dRen(y + 22, xs.map((x, k) => ({ x, i: is[k], m: 't' })), { sinTallo: 1 }); let g = encab(14, y, '3', 'La flecha sube y baja', 'Pasa el dedo por la flecha.') + R.svg;
      for (let k = 0; k < 4; k++) g += arcoG(xs[k] + 2, R.y(is[k]) - 7, xs[k + 1] - 2, R.y(is[k + 1]) - 7, 4); return g; },
    p5a: (op, y) => encab(14, y, '1', 'El puño', 'Colorea el puño.') + puno(105, y + 38, 48),
    p5b: (op, y) => encab(14, y, '2', 'Suena, suena, silencio', 'Toca tres, cierra el puño.') + cuatroCajas(y, 40),
    p5c: (op, y) => { const R = dRen(y + 18, [{ x: 70, i: 2, m: 'k' }, { x: 104, i: 2, m: 'k' }, { x: 138, i: 2, m: 's' }, { x: 172, i: 2, m: 'k' }]); return encab(14, y, '3', 'Dónde está el silencio', 'Rodea el silencio.') + R.svg; },
    p6a: (op, y) => encab(14, y, '1', 'Mis cinco dedos', 'Colorea los cinco dedos.') + mano(op, 'der', 82, y + 11, 54, { 1: 'DO', 2: 'RE', 3: 'MI' }).svg,
    p6b: (op, y) => encab(14, y, '2', 'Sus cinco teclas', 'Colorea las cinco teclas.') + teclado(30, y + 11, 150, 36, 5, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } }) + bolitasDedos(30, 150, 5, y + 53),
    p6c: (op, y) => encab(14, y, '3', 'Cinco puntos de color', 'Colorea los cinco puntos.') + dRen(y + 18, [0, 1, 2, 3, 4].map(i => ({ x: 66 + i * 28, i, m: 'c', n: ['DO', 'RE', 'MI'][i] }))).svg,
    p7a: (op, y) => encab(14, y, '1', 'Pasito y salto', 'Pasa el dedo por el arco.') + tecladoArcos(y, {}),
    p7b: (op, y) => encab(14, y, '2', '¿Cuál es el salto?', 'Rodea el salto.') + pasoSalto(y, [true, false], 22, 26),
    p7c: (op, y) => { const xs = [62, 92, 148], is = [0, 1, 4]; const R = dRen(y + 22, xs.map((x, k) => ({ x, i: is[k], m: 't' })), { sinTallo: 1 }); let g = encab(14, y, '3', 'Pasito y salto en el renglón', 'Pasa el dedo por la flecha.') + R.svg;
      return g + arcoG(xs[0] + 2, R.y(0) - 7, xs[1] - 2, R.y(1) - 7, 4) + arcoG(xs[1] + 2, R.y(1) - 7, xs[2] - 2, R.y(4) - 7, 9) + TX(77, y + 14, 'pasito', { s: 4, c: GRIS, w: 400 }) + TX(120, y + 14, 'salto', { s: 4, c: GRIS, w: 400 }); },
    p8a: (op, y) => { let g = encab(14, y, '1', 'La portada de mi Preludio', 'Colorea la estrella.');
      g += '<rect x="46" y="' + (y + 10) + '" width="118" height="56" rx="3" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>' + TX(105, y + 24, 'Mi Preludio', { s: 11, fam: SER, i: 1 }) + estrella(105, y + 45, 15, { g: .9 }); return g; },
    p8b: (op, y) => { let g = encab(14, y, '2', 'La firma de mi mano', 'Dibuja alrededor de tu mano.');
      return g + '<rect x="62" y="' + (y + 10) + '" width="86" height="48" rx="6" fill="none" stroke="' + GRIS + '" stroke-width=".6" stroke-dasharray="2 1.6"/>' + TX(105, y + 37, 'pon aquí tu mano', { s: 4.2, c: GRIS, w: 400 }); },
    p8c: (op, y) => { const R = dRen(y + 20, [{ x: 76, i: 0, m: 'e' }, { x: 116, i: 1, m: 't' }, { x: 156, i: 2, m: 't' }]); return encab(14, y, '3', 'Mi estrella en el DO', 'Colorea tu estrella en el DO.') + R.svg + TX(76, y + 61, 'DO', { s: 4.6 }); },
    // ----- Lecciones 2 a 12 -----
    d2a: (op, y) => encab(14, y, '1', 'Corto y largo', 'Une nota y camino.') + corLar(y, [negraFig, blancaFig]),
    d2b: (op, y) => { const m = mano(op, 'der', 20, y + 20, 40, { 1: 'DO', 2: 'RE', 3: 'MI' }); let g = encab(14, y, '2', 'Cinco dedos, cinco teclas', 'Une cada dedo con su tecla.') + m.svg + teclado(70, y + 36, 120, 22, 5, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } });
      for (let i = 0; i < 5; i++) g += pto(70 + 12 + i * 24, y + 36); return g; },
    d2c: (op, y) => { const R = dRen(y + 20, [{ x: 76, i: 2, m: 't' }, { x: 112, i: 1, m: 't' }, { x: 148, i: 0, m: 'ht' }]); return encab(14, y, '3', 'La blanca', 'Calca la blanca al final.') + R.svg + TX(76, y + 61, 'MI', { s: 4.6 }) + TX(112, y + 61, 'RE', { s: 4.6 }) + TX(148, y + 61, 'DO', { s: 4.6 }); },
    d3a: (op, y) => encab(14, y, '1', 'El puño: silencio', 'Toca tres, cierra el puño.') + cuatroCajas(y, 40),
    d3b: (op, y) => encab(14, y, '2', 'Encierra los silencios', 'Rodea cada puño.') + rodeaPuños(y, ['NNSN', 'SNNS']),
    d3c: (op, y) => { const R = dRen(y + 18, [{ x: 66, i: 2, m: 't', n: 'MI' }, { x: 104, i: 1, m: 't', n: 'RE' }, { x: 142, i: 0, m: 'p' }, { x: 180, i: 0, m: 't', n: 'DO' }]); return encab(14, y, '3', 'Un silencio en el renglón', 'Dibuja el puño en medio.') + R.svg; },
    d4a: (op, y) => encab(14, y, '1', 'Cinco dedos, cinco notas', 'Colorea FA y SOL.') + manoTeclas(op, y, { 1: 'DO', 2: 'RE', 3: 'MI' }, { 0: 'DO', 1: 'RE', 2: 'MI', 3: 'FA', 4: 'SOL' }, 5) + bolitasDedos(70, 120, 5, y + 62),
    d4b: (op, y) => { let g = encab(14, y, '2', 'La frase del tema', 'Colorea cada bolita.'); ['FA', 'FA', 'MI', 'MI', 'RE', 'RE', 'DO'].forEach((n, i) => { const cx = 28 + i * 25.5; g += '<circle cx="' + cx + '" cy="' + (y + 28) + '" r="9" fill="#fff" stroke="' + TINTA + '" stroke-width=".7"/>' + TX(cx, y + 47, n, { s: 6 }); }); return g; },
    d4c: (op, y) => encab(14, y, '3', 'Las cinco notas', 'Colorea las cinco notas.') + dRen(y + 18, ['DO', 'RE', 'MI', 'FA', 'SOL'].map((n, i) => ({ x: 66 + i * 28, i, m: 't', n }))).svg,
    d5a: (op, y) => { const g = encab(14, y, '1', 'El DO del medio', 'Colorea el DO del medio.');
      return g + teclado(14, y + 11, 182, 44, 15, { etiquetas: { 0: 'DO', 7: 'DO', 14: 'DO' }, dosNegras: true }) + estrella(14 + 182 / 15 * 7.3, y + 35.5, 4.4, { punteado: true }) + flechaG(60, y + 62, 24, y + 62) + TX(66, y + 63.5, 'grave', { s: 4.6, a: 'start' }) + flechaG(150, y + 62, 188, y + 62) + TX(144, y + 63.5, 'agudo', { s: 4.6, a: 'end' }); },
    d5b: (op, y) => { let g = encab(14, y, '2', '¿Grave o agudo?', 'Escucha y rodea la flecha.');
      [0, 1, 2].forEach(r => { const yy = y + 11 + r * 16; g += cir(36, yy + 6.5, 4.6, DEDO[0]) + TX(36, yy + 8.2, r + 1, { s: 4.8 }) + caja(70, yy, 50, 13) + caja(130, yy, 50, 13) + flechaG(95, yy + 2, 95, yy + 11) + flechaG(155, yy + 11, 155, yy + 2); }); return g; },
    d5c: (op, y) => { let g = encab(14, y, '3', 'Entre los dos pentagramas', 'Colorea el DO central.'); const y0 = y + 14, y1 = y0 + 24, s = 4;
      for (let i = 0; i < 5; i++) g += L(16, y1 + i * s, 194, y1 + i * s, .35); const P = pauta(16, y0, 178, s);
      g += P.svg + L(16, y0, 16, y1 + 16, .5) + claveFa(24, y1, s);
      g += L(94, y0 + 20, 126, y0 + 20, 1, ORO) + negra(110, y0 + 20, 5, { traza: 1, tallo: 12 }) + TX(142, y0 + 21.4, 'DO central', { s: 5, a: 'start' }); return g; },
    d6a: (op, y) => encab(14, y, '1', 'Pasito y salto', 'Pasa el dedo por el arco.') + tecladoArcos(y, { 0: 'DO', 1: 'RE', 2: 'MI', 3: 'FA', 4: 'SOL' }),
    d6b: (op, y) => encab(14, y, '2', '¿Pasito o salto?', 'Escucha y rodea el salto.') + pasoSalto(y, [true, false, true], 14, 16),
    d6c: (op, y) => { const xs = [62, 96, 130, 164], is = [0, 0, 4, 4]; const R = dRen(y + 22, xs.map((x, k) => ({ x, i: is[k], m: 't', n: ['DO', 'DO', 'SOL', 'SOL'][k] })), { sinTallo: 1 }); return encab(14, y, '3', 'Un salto en el renglón', 'Pasa el dedo por el salto.') + R.svg + arcoG(xs[1] + 2, R.y(0) - 7, xs[2] - 2, R.y(4) - 7, 9); },
    d7a: (op, y) => { const m = mano(op, 'der', 20, y + 20, 40, { 1: 'DO', 2: 'RE', 3: 'MI' }); const x0 = 96, w = 96, kw = w / 6; let g = encab(14, y, '1', 'La mano se estira', 'Colorea la estrella: LA.') + m.svg;
      g += teclado(x0, y + 32, w, 28, 6, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI', 3: 'FA', 4: 'SOL', 5: 'LA' } }) + estrella(x0 + kw * 5.5, y + 43, 4, { punteado: true });
      return g + flechaG(m.x1 + 1, y + 26, x0 + kw * 5.5, y + 26); },
    d7b: (op, y) => { const x0 = 30, w = 150; return encab(14, y, '2', 'El dedo 5 se estira', 'Colorea el LA.') + teclado(x0, y + 11, w, 34, 6, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI', 3: 'FA', 4: 'SOL', 5: 'LA' } }) + estrella(x0 + w / 6 * 5.5, y + 27, 4.6, { punteado: true }) + bolitasDedos(x0, w, 6, y + 52); },
    d7c: (op, y) => encab(14, y, '3', 'La frase A', 'Colorea cada nota.') + dRen(y + 18, FRASE_A(false).map(q => Object.assign(q, { m: 't' }))).svg,
    d8a: (op, y) => { let g = encab(14, y, '1', 'Las frases de la canción', 'Numera las frases: 1, 2, 3.');
      [0, 1, 2].forEach(i => { const x = 20 + i * 60, cx = x + 26, cy = y + 22; g += '<rect x="' + x + '" y="' + (y + 11) + '" width="52" height="22" rx="2" fill="none" stroke="' + TINTA + '" stroke-width=".5"/>';
        g += i === 0 ? cir(cx, cy, 6) : i === 1 ? '<rect x="' + (cx - 6) + '" y="' + (cy - 6) + '" width="12" height="12" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>' : '<path d="M' + cx + ' ' + (cy - 7) + 'L' + (cx + 7) + ' ' + (cy + 5) + 'H' + (cx - 7) + 'z" fill="#fff" stroke="' + TINTA + '" stroke-width=".5" stroke-linejoin="round"/>';
        g += cir(cx, y + 46, 7, DEDO[0]); }); return g; },
    d8b: (op, y) => encab(14, y, '2', 'Dios te ama', 'Colorea el corazón. Dibuja.') + corazon(44, y + 34, 18) + punt(82, y + 12, 108, 50, 'dibuja aquí a alguien que te ama'),
    d8c: (op, y) => { const R = dRen(y + 18, [{ x: 66, i: 0, m: 't', n: 'DO' }, { x: 104, i: 0, m: 't', n: 'DO' }, { x: 142, i: 4, m: 'e', n: 'SOL' }, { x: 180, i: 4, m: 'e', n: 'SOL' }]); return encab(14, y, '3', 'Mis notas', 'Pega dos estrellas en SOL.') + R.svg; },
    d9a: (op, y) => { let g = encab(14, y, '1', 'Las partes A · B · A', 'Colorea igual las A.');
      ['A', 'B', 'A'].forEach((t, i) => { const x = 20 + i * 60; g += '<rect x="' + x + '" y="' + (y + 12) + '" width="52" height="48" rx="5" fill="none" stroke="' + TINTA + '" stroke-width=".7"/>' + TX(x + 26, y + 44, t, { s: 26, fam: SER, i: 1 }); }); return g; },
    d9b: (op, y) => { let g = encab(14, y, '2', 'Las partes iguales', 'Une las partes iguales.'); const fig = (t, x, yy) => (t === 'A' ? cir(x, yy, 7) : '<rect x="' + (x - 7) + '" y="' + (yy - 7) + '" width="14" height="14" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>') + TX(x + 14, yy + 3, t, { s: 8, fam: SER, i: 1 });
      return g + fig('A', 40, y + 24) + pto(70, y + 24) + fig('B', 40, y + 46) + pto(70, y + 46) + fig('B', 140, y + 24) + pto(124, y + 24) + fig('A', 140, y + 46) + pto(124, y + 46); },
    d9c: (op, y) => { const R = dRen(y + 18, [{ x: 70, i: 4, m: 't', n: 'SOL' }, { x: 104, i: 4, m: 't', n: 'SOL' }, { x: 138, i: 3, m: 't', n: 'FA' }]); return encab(14, y, '3', 'La frase B', 'Colorea las tres notas.') + R.svg + TX(178, y + 36, 'sigue…', { s: 4.2, c: GRIS, w: 400 }); },
    d10a: (op, y) => { let g = encab(14, y, '1', 'Salir y volver a casa', 'Sal y vuelve a casa.');
      g += casa(36, y + 14, 26) + TX(36, y + 52, 'A', { s: 10, fam: SER, i: 1 }) + casa(174, y + 14, 26) + TX(174, y + 52, 'A', { s: 10, fam: SER, i: 1 });
      return g + flechaG(52, y + 28, 68, y + 28) + flechaG(142, y + 28, 158, y + 28) + punt(70, y + 12, 70, 38, 'dibuja el paseo') + TX(105, y + 60, 'B', { s: 8, fam: SER, i: 1 }); },
    d10b: (op, y) => { let g = encab(14, y, '2', 'A · B · A', 'Una estrella en cada A.');
      ['A', 'B', 'A'].forEach((t, i) => { const x = 20 + i * 60; g += caja(x, y + 11, 52, 24) + TX(x + 26, y + 30, t, { s: 14, fam: SER, i: 1 }); if (t === 'A') g += estrella(x + 26, y + 48, 8, { punteado: true }); }); return g; },
    d10c: (op, y) => encab(14, y, '3', 'Las notas de A', 'Colorea la frase A.') + dRen(y + 18, FRASE_A(false).map(q => Object.assign(q, { m: 't' }))).svg,
    d11a: (op, y) => { let g = encab(14, y, '1', 'Cómo me fue', 'Colorea tu carita de hoy.');
      [['Me salió', 1], ['Me cuesta', 0]].forEach(([t, a], i) => { const x = 20 + i * 90; g += '<rect x="' + x + '" y="' + (y + 11) + '" width="80" height="52" rx="3" fill="none" stroke="' + GRIS + '" stroke-width=".5" stroke-dasharray="2 1.6"/>' + carita(x + 40, y + 31, 15, a) + TX(x + 40, y + 57, t, { s: 5.2, fam: SER, i: 1 }); }); return g; },
    d11b: (op, y) => { let g = encab(14, y, '2', 'Lo que ya toco sin ayuda', 'Una estrella por cada logro.');
      ['El tema de Mozart', 'El dúo con la app', 'Mis cinco dedos'].forEach((t, r) => { const yy = y + 22 + r * 14; g += TX(26, yy, t, { s: 6.4, a: 'start', fam: SER, i: 1 }) + estrella(160, yy - 2.4, 6, { punteado: true }); }); return g; },
    d11c: (op, y) => { const R = dRen(y + 18, [['DO', 0], ['SOL', 4], ['DO', 0], ['MI', 2], ['RE', 1], ['DO', 0]].map(([n, i], k) => ({ x: 62 + k * 25, i, m: 'k', n }))); return encab(14, y, '3', '¿Dónde está el DO?', 'Rodea todos los DO.', 1) + R.svg; },
    d12a: (op, y) => { let g = encab(14, y, '1', 'La portada del concierto', 'Dibuja tu portada y firma.');
      g += '<rect x="40" y="' + (y + 11) + '" width="130" height="53" rx="3" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>' + TX(46, y + 17, 'J.J.', { s: 4.6, fam: SER, i: 1, a: 'start', c: GRIS }) + TX(105, y + 22, 'Mi pequeño concierto', { s: 8.4, fam: SER, i: 1 }) + punt(52, y + 26, 106, 17, 'dibuja aquí')
        + '<text x="105" y="' + (y + 57) + '" font-family="' + SER + '" font-weight="700" font-style="italic" font-size="14" text-anchor="middle" fill="none" stroke="' + TINTA + '" stroke-width=".45" stroke-dasharray="1 .8">S.D.G.</text>'; return g; },
    d12b: (op, y) => { let g = encab(14, y, '2', 'Mi concierto en cuatro pasos', 'Una estrella por cada paso.');
      ['Preparar', 'Saludar', 'Tocar', 'Agradecer'].forEach((t, i) => { const x = 16 + i * 46; g += caja(x, y + 11, 42, 48); for (let k = 0; k <= i; k++) g += cir(x + 8 + k * 7, y + 18, 2.4, DEDO[0]); g += TX(x + 21, y + 33, t, { s: 5.2, fam: SER, i: 1 }) + estrella(x + 21, y + 47, 7, { punteado: true }); }); return g; },
    d12c: (op, y) => encab(14, y, '3', 'Las notas del tema', 'Colorea las siete notas.', 1) + dRen(y + 18, FRASE_A(true).map((q, k) => Object.assign(q, { m: k === 6 ? 'ht' : 't' }))).svg,
  };
  Object.assign(B2, BD, BR);
  const GUIAS = {
    'sarah-l1': { nino: 'Sarah', leccion: 'Lección 1', tab: 'Sarah · Lección 1', cara: 'sarah', bloques: ['manos', 'negra', 'teclado'] },
    'david-preludio': { nino: 'David', leccion: 'Preludio', tab: 'David · Preludio', cara: 'david', bloques: ['estrellas', 'doRe', 'palmas'] },
    'sarah-l2': { nino: 'Sarah', leccion: 'Lección 2', tab: 'Sarah · Lección 2', cara: 'sarah', bloques: ['figuras', 'rDoReMi', 'blanca'] },
    'sarah-l3': { nino: 'Sarah', leccion: 'Lección 3', tab: 'Sarah · Lección 3', cara: 'sarah', bloques: ['l3a', 'rTanTaan', 'l3c'] },
    'sarah-l4': { nino: 'Sarah', leccion: 'Lección 4', tab: 'Sarah · Lección 4', cara: 'sarah', bloques: ['l4a', 'rCalcaMiMi', 'l4c'] },
    'sarah-l5': { nino: 'Sarah', leccion: 'Lección 5', tab: 'Sarah · Lección 5', cara: 'sarah', bloques: ['l5a', 'rPunosS', 'l5c'] },
    'sarah-l6': { nino: 'Sarah', leccion: 'Lección 6', tab: 'Sarah · Lección 6', cara: 'sarah', bloques: ['l6a', 'rDedosTema', 'l6c'] },
    'sarah-l7': { nino: 'Sarah', leccion: 'Lección 7', tab: 'Sarah · Lección 7', cara: 'sarah', bloques: ['l7a', 'rRodeaDO', 'l7c'] },
    'sarah-l8': { nino: 'Sarah', leccion: 'Lección 8', tab: 'Sarah · Lección 8', cara: 'sarah', bloques: ['l8a', 'l8b', 'rFraseA'] },
    'sarah-l9': { nino: 'Sarah', leccion: 'Lección 9', tab: 'Sarah · Lección 9', cara: 'sarah', bloques: ['l9a', 'l9b', 'rDedosA'] },
    'sarah-l10': { nino: 'Sarah', leccion: 'Lección 10', tab: 'Sarah · Lección 10', cara: 'sarah', bloques: ['l10a', 'rFraseB', 'l10c'] },
    'sarah-l11': { nino: 'Sarah', leccion: 'Lección 11', tab: 'Sarah · Lección 11', cara: 'sarah', bloques: ['l11a', 'l11b', 'l11c'] },
    'sarah-l12': { nino: 'Sarah', leccion: 'Lección 12', tab: 'Sarah · Lección 12', cara: 'sarah', bloques: ['l12a', 'l12b', 'l12c'] },
    'david-preludio-2': { nino: 'David', leccion: 'Preludio 2', tab: 'David · Preludio 2', cara: 'david', bloques: ['p2a', 'rpEstrellas', 'p2c'] },
    'david-preludio-3': { nino: 'David', leccion: 'Preludio 3', tab: 'David · Preludio 3', cara: 'david', bloques: ['p3a', 'rpTresTeclas', 'p3c'] },
    'david-preludio-4': { nino: 'David', leccion: 'Preludio 4', tab: 'David · Preludio 4', cara: 'david', bloques: ['p4a', 'rpCortoLargo', 'p4c'] },
    'david-preludio-5': { nino: 'David', leccion: 'Preludio 5', tab: 'David · Preludio 5', cara: 'david', bloques: ['p5a', 'rpGraves', 'p5c'] },
    'david-preludio-6': { nino: 'David', leccion: 'Preludio 6', tab: 'David · Preludio 6', cara: 'david', bloques: ['p6a', 'rpPunos', 'p6c'] },
    'david-preludio-7': { nino: 'David', leccion: 'Preludio 7', tab: 'David · Preludio 7', cara: 'david', bloques: ['p7a', 'rpCincoTeclas', 'p7c'] },
    'david-preludio-8': { nino: 'David', leccion: 'Preludio 8', tab: 'David · Preludio 8', cara: 'david', bloques: ['p8a', 'rpPasito', 'p8c'] },
    'david-l1': { nino: 'David', leccion: 'Lección 1', tab: 'David · Lección 1', cara: 'david', bloques: ['manos', 'negra', 'teclado'] },
    'david-l2': { nino: 'David', leccion: 'Lección 2', tab: 'David · Lección 2', cara: 'david', bloques: ['d2a', 'rdDoReMi', 'd2c'] },
    'david-l3': { nino: 'David', leccion: 'Lección 3', tab: 'David · Lección 3', cara: 'david', bloques: ['d3a', 'rdCortoLargo', 'd3c'] },
    'david-l4': { nino: 'David', leccion: 'Lección 4', tab: 'David · Lección 4', cara: 'david', bloques: ['d4a', 'rdPunos', 'd4c'] },
    'david-l5': { nino: 'David', leccion: 'Lección 5', tab: 'David · Lección 5', cara: 'david', bloques: ['d5a', 'rdTema', 'd5c'] },
    'david-l6': { nino: 'David', leccion: 'Lección 6', tab: 'David · Lección 6', cara: 'david', bloques: ['d6a', 'rdGraveAgudo', 'd6c'] },
    'david-l7': { nino: 'David', leccion: 'Lección 7', tab: 'David · Lección 7', cara: 'david', bloques: ['d7a', 'rdSalto', 'd7c'] },
    'david-l8': { nino: 'David', leccion: 'Lección 8', tab: 'David · Lección 8', cara: 'david', bloques: ['d8a', 'd8b', 'rdFraseA'] },
    'david-l9': { nino: 'David', leccion: 'Lección 9', tab: 'David · Lección 9', cara: 'david', bloques: ['d9a', 'rdOrdenar', 'd9c'] },
    'david-l10': { nino: 'David', leccion: 'Lección 10', tab: 'David · Lección 10', cara: 'david', bloques: ['d10a', 'rdIguales', 'd10c'] },
    'david-l11': { nino: 'David', leccion: 'Lección 11', tab: 'David · Lección 11', cara: 'david', bloques: ['d11a', 'd11b', 'd11c'] },
    'david-l12': { nino: 'David', leccion: 'Lección 12', tab: 'David · Lección 12', cara: 'david', bloques: ['d12a', 'd12b', 'd12c'] },
  };
  const ORDEN = ['sarah-l1', 'sarah-l2', 'sarah-l3', 'sarah-l4', 'sarah-l5', 'sarah-l6', 'sarah-l7', 'sarah-l8', 'sarah-l9', 'sarah-l10', 'sarah-l11', 'sarah-l12', 'david-preludio', 'david-preludio-2', 'david-preludio-3', 'david-preludio-4', 'david-preludio-5', 'david-preludio-6', 'david-preludio-7', 'david-preludio-8', 'david-l1', 'david-l2', 'david-l3', 'david-l4', 'david-l5', 'david-l6', 'david-l7', 'david-l8', 'david-l9', 'david-l10', 'david-l11', 'david-l12'];
  const CARAS = { sarah: [634, 653], david: [517, 649] }; // px de clase/arte/cara-<id>-color.png
  const BLOQUES = { manos: (op, y) => bloqueManos(op, y), negra: (op, y) => bloqueNegra(y), teclado: (op, y) => bloqueTeclado(y), estrellas: (op, y) => bloqueEstrellas(y), doRe: (op, y) => bloqueDoRe(y), palmas: (op, y) => bloquePalmas(y), figuras: (op, y) => bloqueFiguras(y), cincoDedos: (op, y) => { BASE = op.base; return bloqueCincoDedos(y); }, blanca: (op, y) => bloqueBlanca(y) };
  Object.assign(BLOQUES, B2);
  const MARCOS = [[44, 78], [128, 72], [206, 76]]; // [arriba, alto] de cada bloque (mm); 6 mm entre ellos
  // la hoja entera (210 × 297 mm)
  const hoja = (id, op) => {
    const G = GUIAS[id]; op = Object.assign({ base: 'arte/' }, op || {});
    let g = '<rect x="0" y="0" width="210" height="297" fill="#fff"/>';
    // encabezado: sello a color, nombre grande, su cara en línea
    g += sello(id, 24, 23, 10.5) + TX(40, 22, 'Guía de ' + G.nino, { s: 15, fam: SER, i: 1, a: 'start' }) + TX(40, 32, G.leccion + ' · Mi Piano · El cuaderno de Bach', { s: 4.6, a: 'start', c: GRIS, w: 400 });
    const [cw, ch] = CARAS[G.cara], hh = 34, ww = cw / ch * hh; g += '<image href="' + op.base + 'cara-' + G.cara + '-color.png" x="' + (196 - ww).toFixed(2) + '" y="5" width="' + ww.toFixed(2) + '" height="' + hh + '" preserveAspectRatio="none"/>';
    g += L(14, 41, 196, 41, .8, ORO);
    G.bloques.forEach((b, i) => { const [t, a] = MARCOS[i]; g += '<rect x="10" y="' + t + '" width="190" height="' + a + '" rx="4" fill="none" stroke="' + TINTA + '" stroke-width=".6"/>' + BLOQUES[b](op, t + 9); });
    g += TX(14, 289.5, 'Para papá y mamá', { s: 4.6, fam: SER, i: 1, a: 'start', c: GRIS }); [0, 1, 2].forEach(i => { g += estrella(64 + i * 11, 287.6, 4.6, { c: ORO, g: .6 }); });
    return g;
  };
  return {
    GUIAS, ORDEN, NOM,
    titulo: id => 'Guía de ' + GUIAS[id].nino + ' · ' + GUIAS[id].leccion,
    // la hoja de la guía de este niño y esta lección: 'sarah-l1' | 'david-preludio' | 'david-l1'
    idDe: (nino, tipo) => nino + '-' + (tipo === 'preludio' ? 'preludio' : 'l1'),
    svg(id, op) { return '<svg viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:100%">' + hoja(id, op) + '</svg>'; },
  };
})();
