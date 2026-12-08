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
  // teclado: n blancas desde DO, todo en línea (sin relleno). etiquetas: {i: 'DO'}; estrellas: [i] (círculo punteado donde se pega); dosNegras: corchete en cada grupo de dos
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
  const encab = (x, y, num, titulo, instr) => '<circle cx="' + (x + 4) + '" cy="' + (y - 2) + '" r="4.2" fill="#fffdf7" stroke="' + ORO + '" stroke-width=".8"/>' + TX(x + 4, y - .4, num, { s: 5.2, fam: SER, c: '#1d3a8a' }) +
    TX(x + 11, y, titulo, { s: 7.4, fam: SER, i: 1, a: 'start' }) + TX(x + 11, y + 5.6, instr, { s: 3.6, c: GRIS, w: 400, a: 'start' });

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
    g += teclado(20, y + 8, 170, 23, 8, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' }, todas: true });
    const P = pauta(16, y + 38, 178, 4), notas = [['MI', 2], ['MI', 2], ['RE', 1], ['RE', 1], ['DO', 0]], x = [80, 105, 130, 155, 180]; g += P.svg;
    notas.forEach(([n, idx], i) => { if (idx === 0) g += adicional(x[i], P.y(0), 4); g += negra(x[i], P.y(idx), 4, { traza: true }) + TX(x[i], P.y(0) + 8, n, { s: 4.4 }); });
    return g;
  };
  const bloqueEstrellas = y => { // Preludio 1: teclado con una estrella para pegar en cada DO
    let g = encab(14, y, '1', 'Una estrella en cada DO', 'Pega una estrella en cada DO.');
    g += teclado(20, y + 12, 170, 42, 8, { dosNegras: true, estrellas: [0, 7], etiquetas: { 0: 'DO', 7: 'DO' }, todas: true });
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
    l8a: (op, y) => { let g = encab(14, y, '1', 'Las frases de la canción', 'Recorta las tres frases y pégalas en el orden que cantas.');
      [0, 1, 2].forEach(i => { const x = 20 + i * 60, cx = x + 26, cy = y + 19; g += '<rect x="' + x + '" y="' + (y + 11) + '" width="52" height="16" rx="2" fill="none" stroke="' + TINTA + '" stroke-width=".5" stroke-dasharray="1.6 1.2"/>';
        g += i === 0 ? cir(cx, cy, 4.5) : i === 1 ? '<rect x="' + (cx - 4.5) + '" y="' + (cy - 4.5) + '" width="9" height="9" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>' : '<path d="M' + cx + ' ' + (cy - 5) + 'L' + (cx + 5) + ' ' + (cy + 4) + 'H' + (cx - 5) + 'z" fill="#fff" stroke="' + TINTA + '" stroke-width=".5" stroke-linejoin="round"/>';
        g += punt(x, y + 33, 52, 24) + TX(x + 26, y + 31, 'recorta', { s: 3.6, c: GRIS, w: 400 }) + cir(x + 8, y + 40, 4.2, DEDO[0]) + TX(x + 8, y + 41.4, i + 1, { s: 4.2 }) + TX(x + 29, y + 47.5, 'pega aquí', { s: 3.6, c: GRIS, w: 400 }); });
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
    l11b: (op, y) => { let g = encab(14, y, '2', '¿Qué nota es?', 'Escribe el nombre de cada nota.'); const y0 = y + 22, P = pauta(16, y0, 178, 4); g += P.svg;
      [['MI', 2], ['SOL', 4], ['DO', 0], ['LA', 5], ['RE', 1], ['FA', 3]].forEach(([n, i], k) => { const x = 54 + k * 26; if (i === 0) g += adicional(x, P.y(0), 4); g += negra(x, P.y(i), 4) + L(x - 6, P.y(0) + 9, x + 6, P.y(0) + 9, .4); });
      return g; },
    l11c: (op, y) => { let g = encab(14, y, '3', 'Lo que ya toco sin ayuda', 'Pinta una estrella por cada cosa que ya toco sola.');
      ['El tema de Mozart', 'El dúo con la app', 'Mis cinco dedos'].forEach((t, r) => { const yy = y + 21 + r * 16; g += TX(26, yy, t, { s: 7, a: 'start', fam: SER, i: 1 }) + estrella(150, yy - 2, 6, { punteado: true }); });
      return g; },
    l12a: (op, y) => { let g = encab(14, y, '1', 'La portada del concierto', 'Dibuja tu portada y calca tu firma al final.');
      g += '<rect x="40" y="' + (y + 11) + '" width="130" height="53" rx="3" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>' + TX(46, y + 17, 'J.J.', { s: 4.6, fam: SER, i: 1, a: 'start', c: GRIS }) + TX(105, y + 22, 'Mi pequeño concierto', { s: 8.4, fam: SER, i: 1 }) + punt(52, y + 26, 106, 17, 'dibuja aquí')
        + '<text x="105" y="' + (y + 54) + '" font-family="' + SER + '" font-weight="700" font-style="italic" font-size="10" text-anchor="middle" fill="none" stroke="' + TINTA + '" stroke-width=".35" stroke-dasharray="1 .8">S.D.G.</text>' + TX(105, y + 60, 'Soli Deo Gloria · Solo a Dios la gloria', { s: 3.6, c: GRIS, w: 400 });
      return g; },
    l12b: (op, y) => encab(14, y, '2', 'Las notas del tema', 'Calca la frase: DO DO SOL SOL LA LA SOL. La última, larga.') + renglon(y + 26, FRASE_A(true)),
    l12c: (op, y) => { let g = encab(14, y, '3', 'Mi concierto en cuatro pasos', 'Pinta la estrella cuando hagas cada paso.');
      ['Preparar', 'Saludar', 'Tocar', 'Agradecer'].forEach((t, i) => { const x = 16 + i * 46; g += caja(x, y + 11, 42, 48) + cir(x + 7, y + 18, 4.2, DEDO[0]) + TX(x + 7, y + 19.4, i + 1, { s: 4.2 }) + TX(x + 21, y + 33, t, { s: 5.2, fam: SER, i: 1 }) + estrella(x + 21, y + 48, 7, { punteado: true }); });
      return g; },
  };
  const GUIAS = {
    'sarah-l1': { nino: 'Sarah', leccion: 'Lección 1', tab: 'Sarah · Lección 1', cara: 'sarah', bloques: ['manos', 'negra', 'teclado'] },
    'david-preludio': { nino: 'David', leccion: 'Preludio', tab: 'David · Preludio', cara: 'david', bloques: ['estrellas', 'doRe', 'palmas'] },
    'sarah-l2': { nino: 'Sarah', leccion: 'Lección 2', tab: 'Sarah · Lección 2', cara: 'sarah', bloques: ['figuras', 'cincoDedos', 'blanca'] },
    'sarah-l3': { nino: 'Sarah', leccion: 'Lección 3', tab: 'Sarah · Lección 3', cara: 'sarah', bloques: ['l3a', 'l3b', 'l3c'] },
    'sarah-l4': { nino: 'Sarah', leccion: 'Lección 4', tab: 'Sarah · Lección 4', cara: 'sarah', bloques: ['l4a', 'l4b', 'l4c'] },
    'sarah-l5': { nino: 'Sarah', leccion: 'Lección 5', tab: 'Sarah · Lección 5', cara: 'sarah', bloques: ['l5a', 'l5b', 'l5c'] },
    'sarah-l6': { nino: 'Sarah', leccion: 'Lección 6', tab: 'Sarah · Lección 6', cara: 'sarah', bloques: ['l6a', 'l6b', 'l6c'] },
    'sarah-l7': { nino: 'Sarah', leccion: 'Lección 7', tab: 'Sarah · Lección 7', cara: 'sarah', bloques: ['l7a', 'l7b', 'l7c'] },
    'sarah-l8': { nino: 'Sarah', leccion: 'Lección 8', tab: 'Sarah · Lección 8', cara: 'sarah', bloques: ['l8a', 'l8b', 'l8c'] },
    'sarah-l9': { nino: 'Sarah', leccion: 'Lección 9', tab: 'Sarah · Lección 9', cara: 'sarah', bloques: ['l9a', 'l9b', 'l9c'] },
    'sarah-l10': { nino: 'Sarah', leccion: 'Lección 10', tab: 'Sarah · Lección 10', cara: 'sarah', bloques: ['l10a', 'l10b', 'l10c'] },
    'sarah-l11': { nino: 'Sarah', leccion: 'Lección 11', tab: 'Sarah · Lección 11', cara: 'sarah', bloques: ['l11a', 'l11b', 'l11c'] },
    'sarah-l12': { nino: 'Sarah', leccion: 'Lección 12', tab: 'Sarah · Lección 12', cara: 'sarah', bloques: ['l12a', 'l12b', 'l12c'] },
    'david-l1': { nino: 'David', leccion: 'Lección 1', tab: 'David · Lección 1', cara: 'david', bloques: ['manos', 'negra', 'teclado'] },
  };
  const ORDEN = ['sarah-l1', 'sarah-l2', 'sarah-l3', 'sarah-l4', 'sarah-l5', 'sarah-l6', 'sarah-l7', 'sarah-l8', 'sarah-l9', 'sarah-l10', 'sarah-l11', 'sarah-l12', 'david-preludio', 'david-l1'];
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
