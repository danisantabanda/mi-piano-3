'use strict';
// =====================================================================
//  LAS HOJAS DE LA GUÍA: UNA hoja A4 por niño y por lección, dibujada por código (SVG, 1 unidad = 1 mm).
//  Sarah · Lección 1, David · Preludio, David · Lección 1. La usan la clase («La guía en papel») y la guía imprimible (guia/index.html).
//  Impresión a color: papel blanco, línea negra fina, y color SOLO en el sello JSB y en las bolitas numeradas de los dedos.
//  Hojas.svg(id, { base }) → <svg>…</svg> (base = carpeta de arte/: 'arte/' en la clase, '../arte/' en la guía).
// =====================================================================
const Hojas = (() => {
  const TINTA = '#1d1d1d', GRIS = '#6b6b6b', SELLO = '#8a1414', SER = 'Cormorant Garamond,Georgia,serif', SAN = 'Andika,Arial,sans-serif';
  const DEDO = ['#d63a3a', '#e8892b', '#d9a81c', '#3f9a4d', '#2f66c0']; // las bolitas de los dedos 1-5 (lo único con relleno, junto al sello)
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
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(-20 ' + x + ' ' + y + ')" fill="#fff" stroke="' + TINTA + '" stroke-width="' + g.toFixed(2) + '"' + (o.traza ? ' stroke-dasharray="' + (s * .22).toFixed(2) + ' ' + (s * .2).toFixed(2) + '"' : '') + '/>' +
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
  const encab = (x, y, num, titulo, instr) => '<circle cx="' + (x + 4) + '" cy="' + (y - 2) + '" r="4.2" fill="none" stroke="' + TINTA + '" stroke-width=".5"/>' + TX(x + 4, y - .4, num, { s: 5.2 }) +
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
      g += '<circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="' + r + '" fill="' + DEDO[i] + '" stroke="#fff" stroke-width=".7"/><circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="' + r + '" fill="none" stroke="' + TINTA + '" stroke-width=".35"/>' ; // bolita vacía: el niño escribe el número
      const nt = notas && notas[i + 1]; if (nt) g += TX(cx, cy - 6.4, nt, { s: 5.2 }); });
    return { svg: g, w, x0: x, x1: x + w };
  };

  // ---------- partes de cada ejercicio ----------
  const bloqueManos = (op, y) => { // ejercicio «Mis dos manos»: la izquierda a la izquierda, la derecha a la derecha, rotuladas
    const h = 44, yh = y + 17; let g = encab(14, y, '1', 'Mis dos manos', 'Escribe el número en cada bolita: el 1 es el pulgar y el 5 es el meñique.');
    const a = mano(op, 'izq', 34, yh, h), b = mano(op, 'der', 132, yh, h, { 1: 'DO', 2: 'RE', 3: 'MI' });
    g += a.svg + b.svg + TX(a.x0 + a.w / 2, yh + h + 6, 'mano izquierda', { s: 4.6 }) + TX(b.x0 + b.w / 2, yh + h + 6, 'mano derecha', { s: 4.6 });
    // en medio: qué es cada número
    ['pulgar', 'índice', 'medio', 'anular', 'meñique'].forEach((t, i) => { const yy = yh + 9 + i * 8; g += '<circle cx="93" cy="' + (yy - 1.4) + '" r="3" fill="' + DEDO[i] + '" stroke="' + TINTA + '" stroke-width=".3"/>' + TX(93, yy - .2, i + 1, { s: 3.8, c: '#fff' }) + TX(98, yy, t, { s: 3.8, a: 'start', w: 600 }); });
    return g;
  };
  const bloqueNegra = y => { // la figura: la negra «tan» + cuatro negras en el pentagrama
    let g = encab(14, y, '2', 'La negra «tan»', 'Traza la negra grande y las cuatro del pentagrama. Cada una dice «tan».');
    const by = y + 10;
    g += '<rect x="14" y="' + by + '" width="182" height="27" rx="3" fill="none" stroke="' + TINTA + '" stroke-width=".45"/>' + negra(44, by + 21, 6, { traza: true, tallo: 18 });
    g += TX(66, by + 13, 'negra', { s: 13, fam: SER, i: 1, a: 'start' }) + TX(66, by + 21.5, 'se escribe así y dice «tan»', { s: 4.6, a: 'start', w: 400 });
    g += TX(163, by + 15.5, 'tan  tan  tan  tan', { s: 4.4, c: GRIS, w: 400 });
    const P = pauta(16, by + 36, 178, 4); g += P.svg;
    [78, 108, 138, 168].forEach(xx => { g += adicional(xx, P.y(0), 4) + negra(xx, P.y(0), 4, { traza: true }) + TX(xx, P.y(0) + 8, 'tan', { s: 4 }); });
    return g;
  };
  const bloqueTeclado = y => { // el teclado con DO RE MI y la frase MI MI RE RE DO
    let g = encab(14, y, '3', 'DO · RE · MI', 'Pinta las teclas DO, RE y MI. Abajo, la frase de Mozart: MI MI RE RE DO.');
    g += teclado(20, y + 10, 170, 25, 8, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' }, todas: true });
    g += TX(105, y + 42, 'la frase de Mozart', { s: 5.6, fam: SER, i: 1 });
    const P = pauta(16, y + 46, 178, 4), notas = [['MI', 2], ['MI', 2], ['RE', 1], ['RE', 1], ['DO', 0]], x = [80, 105, 130, 155, 180]; g += P.svg;
    notas.forEach(([n, idx], i) => { if (idx === 0) g += adicional(x[i], P.y(0), 4); g += negra(x[i], P.y(idx), 4, { traza: true }) + TX(x[i], P.y(0) + 8, n, { s: 4.4 }); });
    return g;
  };
  const bloqueEstrellas = y => { // Preludio 1: teclado con una estrella para pegar en cada DO
    let g = encab(14, y, '1', 'Una estrella en cada DO', 'DO vive a la izquierda de las dos negras. Pega una estrella en cada DO.');
    g += teclado(20, y + 12, 170, 46, 8, { dosNegras: true, estrellas: [0, 7], etiquetas: { 0: 'DO', 7: 'DO' }, todas: true });
    g += TX(105, y + 66, 'dos negras · dos negras', { s: 4, c: GRIS, w: 400 });
    return g;
  };
  const bloqueDoRe = y => { // Preludio 2: el DO y el RE junto a las dos negras (rodear)
    let g = encab(14, y, '2', 'DO y RE', 'Rodea el DO y el RE. RE vive en medio de las dos negras.');
    g += teclado(14, y + 12, 84, 42, 3, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE' } });
    const P = pauta(112, y + 20, 84, 4), x = [150, 176]; g += P.svg + adicional(x[0], P.y(0), 4) + negra(x[0], P.y(0), 4, { traza: true }) + negra(x[1], P.y(1), 4, { traza: true });
    g += TX(x[0], P.y(0) + 8, 'DO', { s: 4.4 }) + TX(x[1], P.y(0) + 8, 'RE', { s: 4.4 });
    g += TX(105, y + 62, 'las dos negras', { s: 4.4, fam: SER, i: 1, c: GRIS });
    return g;
  };
  const bloquePalmas = y => { // Preludio 3: las palmas del pulso (8 círculos)
    let g = encab(14, y, '3', 'Las palmas con Tic', 'Una palma por cada tan. Pinta un círculo cada vez que Tic haga tic.');
    for (let f = 0; f < 2; f++) for (let i = 0; i < 4; i++) { const cx = 38 + i * 46, cy = y + 24 + f * 24; g += '<circle cx="' + cx + '" cy="' + cy + '" r="9.5" fill="#fff" stroke="' + TINTA + '" stroke-width=".5"/>' + TX(cx, cy + 2.2, i + 1, { s: 6.5, c: GRIS }); }
    return g;
  };

  const GUIAS = {
    'sarah-l1': { nino: 'Sarah', leccion: 'Lección 1', tab: 'Sarah · Lección 1', cara: 'sarah', bloques: ['manos', 'negra', 'teclado'] },
    'david-preludio': { nino: 'David', leccion: 'Preludio', tab: 'David · Preludio', cara: 'david', bloques: ['estrellas', 'doRe', 'palmas'] },
    'david-l1': { nino: 'David', leccion: 'Lección 1', tab: 'David · Lección 1', cara: 'david', bloques: ['manos', 'negra', 'teclado'] },
  };
  const ORDEN = ['sarah-l1', 'david-preludio', 'david-l1'];
  const CARAS = { sarah: [465, 350], david: [384, 365] }; // px de clase/arte/cara-<id>-linea.png
  const BLOQUES = { manos: (op, y) => bloqueManos(op, y), negra: (op, y) => bloqueNegra(y), teclado: (op, y) => bloqueTeclado(y), estrellas: (op, y) => bloqueEstrellas(y), doRe: (op, y) => bloqueDoRe(y), palmas: (op, y) => bloquePalmas(y) };
  const YS = { manos: [48, 126, 206], preludio: [48, 130, 210] };
  // la hoja entera (210 × 297 mm)
  const hoja = (id, op) => {
    const G = GUIAS[id], pre = id === 'david-preludio', ys = pre ? YS.preludio : YS.manos; op = Object.assign({ base: 'arte/' }, op || {});
    let g = '<rect x="0" y="0" width="210" height="297" fill="#fff"/>';
    // encabezado: sello a color, nombre grande, su cara en línea
    g += sello(id, 24, 23, 10.5) + TX(40, 22, 'Guía de ' + G.nino, { s: 15, fam: SER, i: 1, a: 'start' }) + TX(40, 32, G.leccion + ' · Mi Piano · El cuaderno de Bach', { s: 4.6, a: 'start', c: GRIS, w: 400 });
    const [cw, ch] = CARAS[G.cara], hh = 27, ww = cw / ch * hh; g += '<image href="' + op.base + 'cara-' + G.cara + '-linea.png" x="' + (196 - ww).toFixed(2) + '" y="7" width="' + ww.toFixed(2) + '" height="' + hh + '" preserveAspectRatio="none"/>';
    g += L(14, 39.5, 196, 39.5, .5);
    G.bloques.forEach((b, i) => { g += BLOQUES[b](op, ys[i]); });
    g += TX(14, 289, 'Mi nombre:', { s: 4, a: 'start' }) + L(37, 289, 110, 289, .4) + TX(122, 289, 'Fecha:', { s: 4, a: 'start' }) + L(137, 289, 196, 289, .4);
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
