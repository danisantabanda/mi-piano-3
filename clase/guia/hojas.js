'use strict';
// =====================================================================
//  LAS HOJAS DE LA GUÍA: UNA hoja A4 por niño y por lección, dibujada por código (SVG, 1 unidad = 1 mm).
//  Sarah · Lección 1, David · Preludio, David · Lección 1. La usan la clase («La guía en papel») y la guía imprimible (guia/index.html).
//  Impresión a color: papel blanco, línea negra fina, y color SOLO en el sello JSB y en las bolitas numeradas de los dedos.
//  Hojas.svg(id, { base }) → <svg>…</svg> (base = carpeta de arte/: 'arte/' en la clase, '../arte/' en la guía).
// =====================================================================
/* La hoja de la clase 1.1 (copia de charlas/escena-1-1-7/hoja.js, de Diseño; aprobada por Daniel): una sola para los dos niños */
const H11=(()=>{
  const T='#1b1626',G='#6b6270',O='#c9971a',A='#1d3a8a',C={DO:'#ff5a5a',RE:'#ff9a3c',MI:'#ffd046'};
  const SE='Georgia,serif',SA="Andika,'Trebuchet MS',sans-serif";
  const tx=(x,y,t,s,o={})=>`<text x="${x}" y="${y}" font-family="${o.f||SA}" font-weight="700" font-size="${s}" text-anchor="${o.a||'middle'}" fill="${o.c||T}"${o.i?' font-style="italic"':''}${o.x||''}>${t}</text>`;
  const BLOQ=[[44,78],[128,76],[210,72]];
  const cab=(y,n,t,ins)=>`<circle cx="21" cy="${y+10}" r="5" fill="#fffdf7" stroke="${O}" stroke-width=".9"/>${tx(21,y+12,n,5.8,{c:A,f:SE})}${tx(30,y+10.4,t,8,{a:'start',f:SE,i:1})}${tx(30,y+16.4,ins,4.2,{a:'start',c:G})}`;
  const PUN={izq:[[38,332],[191,82],[337,38],[461,90],[555,217]],der:[[552,332],[396,82],[249,38],[126,90],[30,217]]};
  /* número para repasar: en gris claro */
  const rep=(x,y,t,s)=>`<text x="${x}" y="${y}" font-family="${SA}" font-weight="700" font-size="${s}" text-anchor="middle" fill="#c3bccb">${t}</text>`;
  function mano(op,lado,x,y,h){const ar=lado==='izq'?'der':'izq',k=h/679;let g=`<image href="${op.a}mano-${ar}-linea.png" x="${x}" y="${y}" width="${590*k}" height="${h}"/>`;
    PUN[ar].forEach(([px,py],i)=>{const X=x+px*k,Y=y+py*k;g+=`<circle cx="${X}" cy="${Y}" r="4.9" fill="#fff" stroke="${A}" stroke-width="1"/>${rep(X,Y+2.5,i+1,7)}`;g+=`<text class="uno" x="${X}" y="${Y+2.5}" font-family="${SA}" font-weight="700" font-size="7" text-anchor="middle" fill="${A}" opacity="0">${i+1}</text>`});return g}
  const b1=(op,y)=>cab(y,1,'Mis dos manos','Escribe el número de cada dedo.')+mano(op,'izq',38,y+20,49)+mano(op,'der',129,y+20,49)+tx(59.3,y+75,'izquierda',4.6)+tx(150.3,y+75,'derecha',4.6);
  function b2(op,y){let g=cab(y,2,'DO, RE y MI','Colorea DO de rojo, RE de naranja y MI de amarillo.');const x0=17,w=22,y0=y+21,h=49;
    for(let i=0;i<8;i++){const n=['DO','RE','MI'][i],x=x0+i*w;g+=`<rect x="${x}" y="${y0}" width="${w}" height="${h}" rx="1.6" fill="#fff" stroke="${T}" stroke-width=".6"/>`;if(n)g+=`<rect class="col" x="${x+.3}" y="${y0+.3}" width="${w-.6}" height="${h-.6}" rx="1.4" fill="${C[n]}" opacity="0"/>${tx(x+w/2,y0+h-11,n,9.4)}<circle cx="${x+w/2}" cy="${y0+h-5}" r="2.5" fill="${C[n]}" stroke="${T}" stroke-width=".4"/>`}
    for(const i of [1,2,4,5,6])g+=`<rect x="${x0+i*w-6.4}" y="${y0}" width="12.8" height="28" rx="1.2" fill="${T}"/>`;return g}
  const cabeza=(x,y,s,f,p,c)=>`<ellipse cx="${x}" cy="${y}" rx="${s*.64}" ry="${s*.45}" transform="rotate(-20 ${x} ${y})" fill="${f}" stroke="${p?'#8f8798':T}" stroke-width=".6"${p?' stroke-dasharray="1.1 .9"':''}${c||''}/>`;
  const palo=(x,y,s,l,p)=>`<path d="M${x+s*.58} ${y-s*.14}V${y-l}" stroke="${p?'#8f8798':T}" stroke-width="${p?.8:.85}" stroke-linecap="round"${p?' stroke-dasharray="1.6 1.5"':''}/>`;
  function b3(op,y){let g=cab(y,3,'La negra','Rellena las cuatro negras.')+cabeza(152,y+21,5.6,T)+palo(152,y+21,5.6,17.5)+tx(160,y+21.6,'tan',10,{a:'start',f:SE,i:1});
    const s=5.4,y0=y+27,B=y0+4*s,D=B+s;for(let i=0;i<5;i++)g+=`<path d="M17 ${y0+i*s}H193" stroke="${T}" stroke-width=".4"/>`;
    g+=clave(29,B-s,s*.76);
    [64,100,136,172].forEach((x,i)=>{g+=`<path d="M${x-6.4} ${D}H${x+6.4}" stroke="${T}" stroke-width=".5"/>`+palo(x,D,s*1.12,19,1)+cabeza(x,D,s*1.12,'#e9e6ee',1)+(i?'':cabeza(x,D,s*1.12,T,0,' class="neg" opacity="0"'))+tx(x,D+10,'DO',4.8)});return g}
  const clave=(x,y,s)=>{const p=v=>v.map(q=>(q*s).toFixed(2)).join(' ');return `<g transform="translate(${x} ${y})" fill="none" stroke="${T}" stroke-width="${s*.24}" stroke-linecap="round" stroke-linejoin="round"><path d="M${p([.1,3.2])}L${p([.1,-3.4])}C${p([.1,-5.6,1.9,-5.6,1.7,-3.6])}C${p([1.5,-1.9,-1.9,-1.4,-1.7,.8])}C${p([-1.5,2.3,.9,2.4,1.2,.6])}C${p([1.5,-1.2,-.6,-1.6,-.7,.2])}"/><path d="M${p([.1,3.2])}C${p([.1,4.4,-1.2,4.6,-1.2,3.5])}"/><circle cx="${-1.2*s}" cy="${3.5*s}" r="${.35*s}" fill="${T}" stroke="none"/></g>`};
  const BL=[b1,b2,b3];
  function svg(op){op={a:'a/',...op};let g='<rect width="210" height="297" fill="#fff"/>';
    g+=`<circle cx="24" cy="23" r="10.5" fill="#8a1414"/><circle cx="24" cy="23" r="8.8" fill="none" stroke="#f3d9a0" stroke-width=".5" opacity=".7"/>${tx(24,25.6,'JSB',8,{f:SE,i:1,c:'#f3d9a0'})}${tx(40,23,'La hoja de '+op.nino,13.5,{a:'start',f:SE,i:1})}${tx(40,32,'Clase 1.1 · El cuaderno de Bach',4.8,{a:'start',c:G})}<image href="${op.a}cara-${op.nino.toLowerCase()}.webp" x="160" y="4.5" width="36" height="36"/><path d="M14 41H196" stroke="${O}" stroke-width=".9"/>`;
    BL.forEach((f,i)=>g+=`<g class="blq" data-i="${i}"><rect x="10" y="${BLOQ[i][0]}" width="190" height="${BLOQ[i][1]}" rx="4" fill="#fff" stroke="${T}" stroke-width=".6"/>${f(op,BLOQ[i][0])}</g>`);
    g+=tx(105,290.5,'Lápiz y tres colores: rojo, naranja y amarillo.',4.2,{c:G});
    return `<svg viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">${g}</svg>`}
  return{BL}})();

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
  // teclado: n blancas desde DO, todo en línea (sin relleno). etiquetas: {i: 'DO'}; estrellas: [i] (círculo punteado donde se colorea); dosNegras: corchete en cada grupo de dos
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
  const mano = (op, lado, x, y, h, notas, rb) => {
    // vista desde arriba, como sobre el teclado: la mano izquierda lleva el pulgar a la DERECHA del dibujo y la derecha a la IZQUIERDA (así DO RE MI = dedos 1-2-3 van en el orden del teclado)
    const arch = lado === 'izq' ? 'der' : 'izq';
    const k = h / IMG_H, w = IMG_W * k; let g = '<image href="' + op.base + 'mano-' + arch + '-linea.png" x="' + x + '" y="' + y + '" width="' + w.toFixed(2) + '" height="' + h + '" preserveAspectRatio="none"/>';
    PUNTAS[arch].forEach(([px, py], i) => { const cx = x + px * k, cy = y + py * k, r = rb || 4.4;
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
    let g = encab(14, y, '3', 'La negra «tan»', '1 Repasa la línea punteada del palito.  2 Rellena la cabeza.  3 Señala cada una y di «tan».');
    const by = y + 8;
    g += negra(40, by + 15, 5, { tallo: 12 });
    g += TX(62, by + 15, 'negra · tan', { s: 12, fam: SER, i: 1, a: 'start' });
    const P = pauta(16, by + 24, 178, 4); g += P.svg;
    [78, 108, 138, 168].forEach(xx => { g += adicional(xx, P.y(0), 4) + negra(xx, P.y(0), 4, { traza: true }) + TX(xx, P.y(0) + 8, 'DO', { s: 3.8 }); });
    return g;
  };
  const bola = (x, y) => '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="2.9" fill="#fff" stroke="#1d3a8a" stroke-width=".9"/>';
  const bloqueTeclado = (y, nino) => { // el teclado con DO RE MI y la frase MI MI RE RE DO: paso 1 pinta, paso 2 el dedo bajo cada tecla, paso 3 el dedo bajo cada nota
    const d = nino === 'David';
    let g = encab(14, y, '2', 'DO · RE · MI', d ? '1 Colorea DO, RE y MI.  2 Colorea cada bolita de abajo del color de su dedo.' : '1 Colorea DO, RE y MI.  2 Escribe el dedo en cada bolita de abajo: 1, 2, 3.');
    g += TX(25, y + 9.4, d ? '3 Colorea la bolita sobre cada nota.' : '3 Escribe el dedo sobre cada nota.', { s: 3.6, c: GRIS, w: 400, a: 'start' });
    g += teclado(20, y + 12, 170, 15, 8, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' }, todas: true });
    [0, 1, 2].forEach(i => { g += bola(20 + i * 21.25 + 10.6, y + 32.5); });
    const P = pauta(16, y + 38.5, 178, 4), notas = [['MI', 2], ['MI', 2], ['RE', 1], ['RE', 1], ['DO', 0]], x = [96, 119, 142, 165, 188]; g += P.svg;
    notas.forEach(([n, idx], i) => { if (idx === 0) g += adicional(x[i], P.y(0), 4); g += negra(x[i], P.y(idx), 4, { traza: true }) + TX(x[i], P.y(0) + 8, n, { s: 4.4 }) + bola(x[i], P.y(8) - 6.8); });
    return g;
  };
  const bloqueEstrellas = y => { // Preludio 1: teclado con una estrella para colorear en cada DO
    let g = encab(14, y, '1', 'Una estrella en cada DO', 'Colorea una estrella en cada DO.');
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
    let g = encab(14, y, '3', 'Las palmas con Tic', 'Colorea un círculo por cada tic de Tic.');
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
    const by = y + 3; g += negra(36, by + 14, 5, { tallo: 12, hueca: 1 }) + TX(52, by + 15, 'blanca · taaan', { s: 11, fam: SER, i: 1, a: 'start' });
    const P = pauta(16, by + 25, 178, 4); g += P.svg;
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
    pc1a: (op, y) => { let g = encab(14, y, '1', 'Los tics de Tic', 'Colorea los ocho corazones.'); for (let i = 0; i < 8; i++) g += corazon(32 + i * 20, y + 26, 7.5); return g; },
    pc1b: (op, y) => encab(14, y, '2', 'Mi mano redonda', 'Colorea la mano.', 1) + mano(op, 'der', 82, y + 11, 54, {}).svg,
    pc1c: (op, y) => { let g = encab(14, y, '3', 'Puntos parejos', 'Traza los puntos, uno tras otro.'); for (let i = 0; i < 8; i++) g += '<circle cx="' + (32 + i * 20) + '" cy="' + (y + 24) + '" r="3.2" fill="none" stroke="' + TINTA + '" stroke-width=".7" stroke-dasharray="1.4 1.1"/>'; return g; },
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
    d8c: (op, y) => { const R = dRen(y + 18, [{ x: 66, i: 0, m: 't', n: 'DO' }, { x: 104, i: 0, m: 't', n: 'DO' }, { x: 142, i: 4, m: 'e', n: 'SOL' }, { x: 180, i: 4, m: 'e', n: 'SOL' }]); return encab(14, y, '3', 'Mis notas', 'Colorea dos estrellas en SOL.') + R.svg; },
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
  // =====================================================================
  //  LECCIONES 13 A 30 (Sarah y David): piezas nuevas. Corcheas «taca», acordes en bloque, clave de fa, cifrado, canon, portada con S.D.G.
  // =====================================================================
  const bk = (n, t, i, r, f) => (op, y) => encab(14, y, n, t, i, r) + f(op, y); // un bloque: encabezado + dibujo
  // una cabeza de negra suelta (para acordes) y las dos corcheas unidas por una barra («taca»)
  const cab = (x, y, s, o) => { o = o || {}; const g = Math.max(.4, s * .13);
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (s * .66) + '" ry="' + (s * .5) + '" transform="rotate(-20 ' + x + ' ' + y + ')" fill="' + (o.hueca ? '#fff' : o.traza ? '#d9d5df' : TINTA) + '" stroke="' + TINTA + '" stroke-width="' + g.toFixed(2) + '"' + (o.traza ? ' stroke-dasharray="' + (s * .22).toFixed(2) + ' ' + (s * .2).toFixed(2) + '"' : '') + '/>'; };
  const taca = (x, y1, y2, s, o) => { o = o || {}; const d = s * 2.4, g = Math.max(.4, s * .13), top = Math.min(y1, y2) - s * 3.4, px1 = x + s * .61, px2 = x + d + s * .61;
    return negra(x, y1, s, { traza: o.traza, tallo: y1 - top }) + negra(x + d, y2, s, { traza: o.traza, tallo: y2 - top }) +
      '<rect x="' + (px1 - g / 2).toFixed(2) + '" y="' + top.toFixed(2) + '" width="' + (px2 - px1 + g).toFixed(2) + '" height="' + (s * .5).toFixed(2) + '" fill="' + (o.traza ? '#d9d5df' : TINTA) + '" stroke="' + TINTA + '" stroke-width="' + (g * .7).toFixed(2) + '"' + (o.traza ? ' stroke-dasharray="' + (s * .22).toFixed(2) + ' ' + (s * .2).toFixed(2) + '"' : '') + '/>'; };
  // dibujos sencillos con trazos
  const campana = (cx, y, s) => '<path d="M' + (cx - s * .55) + ' ' + (y + s * .95) + 'Q' + (cx - s * .5) + ' ' + (y + s * .12) + ' ' + cx + ' ' + (y + s * .12) + 'Q' + (cx + s * .5) + ' ' + (y + s * .12) + ' ' + (cx + s * .55) + ' ' + (y + s * .95) + 'z" fill="none" stroke="' + TINTA + '" stroke-width=".6" stroke-linejoin="round"/>' + L(cx - s * .72, y + s * .95, cx + s * .72, y + s * .95, .6) + '<circle cx="' + cx + '" cy="' + (y + s * 1.12) + '" r="' + (s * .12) + '" fill="none" stroke="' + TINTA + '" stroke-width=".5"/><circle cx="' + cx + '" cy="' + (y + s * .05) + '" r="' + (s * .08) + '" fill="none" stroke="' + TINTA + '" stroke-width=".5"/>';
  const faro = (cx, y, s) => '<path d="M' + (cx - s * .3) + ' ' + (y + s) + 'L' + (cx - s * .2) + ' ' + (y + s * .32) + 'H' + (cx + s * .2) + 'L' + (cx + s * .3) + ' ' + (y + s) + 'z" fill="none" stroke="' + TINTA + '" stroke-width=".55" stroke-linejoin="round"/>' +
    '<rect x="' + (cx - s * .2) + '" y="' + (y + s * .14) + '" width="' + (s * .4) + '" height="' + (s * .18) + '" fill="none" stroke="' + TINTA + '" stroke-width=".55"/><path d="M' + (cx - s * .24) + ' ' + (y + s * .14) + 'L' + cx + ' ' + y + 'L' + (cx + s * .24) + ' ' + (y + s * .14) + '" fill="none" stroke="' + TINTA + '" stroke-width=".55" stroke-linejoin="round"/>' +
    L(cx - s * .26, y + s * .22, cx - s * .8, y + s * .1, .7, ORO) + L(cx - s * .26, y + s * .26, cx - s * .8, y + s * .34, .7, ORO) + L(cx + s * .26, y + s * .22, cx + s * .8, y + s * .1, .7, ORO) + L(cx + s * .26, y + s * .26, cx + s * .8, y + s * .34, .7, ORO) + L(cx - s * .25, y + s * .62, cx + s * .25, y + s * .62, .45);
  const cruz = (cx, cy, s) => L(cx, cy - s, cx, cy + s * 1.3, 1.3, ORO) + L(cx - s * .65, cy - s * .25, cx + s * .65, cy - s * .25, 1.3, ORO);
  const corona = (cx, y, w) => '<path d="M' + (cx - w / 2) + ' ' + (y + 9) + 'L' + (cx - w / 2) + ' ' + (y + 2.5) + 'L' + (cx - w / 4) + ' ' + (y + 6) + 'L' + cx + ' ' + y + 'L' + (cx + w / 4) + ' ' + (y + 6) + 'L' + (cx + w / 2) + ' ' + (y + 2.5) + 'L' + (cx + w / 2) + ' ' + (y + 9) + 'z" fill="none" stroke="' + ORO + '" stroke-width=".9" stroke-linejoin="round"/>' + L(cx - w / 2, y + 7, cx + w / 2, y + 7, .6, ORO) +
    [-w / 2, 0, w / 2].map((d, k) => '<circle cx="' + (cx + d) + '" cy="' + (y + (k === 1 ? -.2 : 1.8)) + '" r=".8" fill="none" stroke="' + ORO + '" stroke-width=".6"/>').join('');
  const caritaT = (cx, cy, r, k) => k === 0 ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + TINTA + '" stroke-width=".6"/>' + L(cx - r * .38, cy - r * .25, cx - r * .38, cy - r * .05, .7) + L(cx + r * .38, cy - r * .25, cx + r * .38, cy - r * .05, .7) + '<path d="M' + (cx - r * .5) + ' ' + (cy + r * .65) + 'Q' + cx + ' ' + (cy + r * .15) + ' ' + (cx + r * .5) + ' ' + (cy + r * .65) + '" fill="none" stroke="' + TINTA + '" stroke-width=".6" stroke-linecap="round"/>' : carita(cx, cy, r, k === 2);
  const textoCalco = (x, y, t, sz) => '<text x="' + x + '" y="' + y + '" font-family="' + SER + '" font-weight="700" font-style="italic" font-size="' + sz + '" text-anchor="middle" fill="none" stroke="' + TINTA + '" stroke-width=".35" stroke-dasharray="1 .8">' + t + '</text>';
  const textoColor = (x, y, t, sz) => '<text x="' + x + '" y="' + y + '" font-family="' + SER + '" font-weight="700" font-style="italic" font-size="' + sz + '" text-anchor="middle" fill="#fff" stroke="' + TINTA + '" stroke-width=".5">' + t + '</text>';
  const golpe = (cx, cy, r) => estrella(cx, cy, r, { punteado: true, g: .9 });
  const sorpresaD = y => circP(36, y + 38, 9) + circP(70, y + 38, 9) + flechaG(86, y + 38, 108, y + 38) + golpe(150, y + 38, 24);

  // ---------- el pentagrama con todo: sol o fa, notas sueltas, acordes, corcheas ----------
  // items: {x, i (sol: C4 = 0 · fa: G2 = 0 en la línea de abajo), a: [varias alturas] (acorde), t: 1 (dos corcheas), n: nombre, n2: segundo rótulo, m}
  // m: 'k' llena · 't' calco · 'h' hueca · 'ht' hueca de calco (para pintar) · 'v' solo un punto guía · 'x' nada (solo el nombre) · 'p' círculo para colorear · 'e' estrella
  const ren = (y0, items, o) => { o = o || {}; const s = o.s || 4, bajo = o.clave === 'fa', x0 = o.x0 || 16, w = o.w || 178, arr = o.lab === 'arriba'; let g, yy;
    if (bajo) { g = ''; for (let i = 0; i < 5; i++) g += L(x0, y0 + i * s, x0 + w, y0 + i * s, .35); g += o.cl === undefined ? claveFa(x0 + 2 * s, y0, s) : claveG(x0 + 2 * s, y0, s, o.cl); yy = st => y0 + 4 * s - st * s / 2; }
    else { const P = pauta(x0, y0, w, s); g = P.svg; yy = P.y; }
    const led = (x, i) => { if (bajo || i === undefined || i > 0) return ''; let r = ''; for (let k = 0; k >= (i % 2 === 0 ? i : i + 1); k -= 2) r += L(x - s * 1.1, yy(k), x + s * 1.1, yy(k), .45); return r; };
    (o.barras || []).forEach(bx => { g += L(bx, y0, bx, y0 + 4 * s, .5); });
    (o.barrasT || []).forEach(bx => { g += L(bx, y0 - 1, bx, y0 + 4 * s + 1, .9, GR, '1.2 .9'); });
    (o.barrasP || []).forEach(bx => { g += L(bx, y0, bx, y0 + 4 * s, .8, TINTA, '.1 1.2'); });
    items.forEach(q => { const m = q.m || 'k', tr = m === 't' || m === 'ht', hu = m === 'h' || m === 'ht', hs = q.a || [q.i];
      if (m === 'x') { /* solo el nombre */ }
      else if (m === 'v') hs.forEach(p => { g += led(q.x, p) + '<circle cx="' + q.x + '" cy="' + yy(p).toFixed(2) + '" r="1.1" fill="' + GRIS + '"/>'; });
      else if (m === 'p') hs.forEach(p => { g += led(q.x, p) + circP(q.x, yy(p), s * .85); });
      else if (m === 'e') g += led(q.x, q.i) + estrella(q.x, yy(q.i), s * .9, { punteado: true });
      else if (m === 'R' || m === 'Rt') g += led(q.x, q.i) + redonda(q.x, yy(q.i), s, { traza: m === 'Rt' });
      else if (m === 'bp' || m === 'bpt') g += led(q.x, q.i) + blPunt(q.x, yy(q.i), s, { traza: m === 'bpt' });
      else if (q.t && m === 'c2') { const i2 = q.i2 === undefined ? q.i : q.i2; g += led(q.x, q.i) + led(q.x + s * 2.4, i2) + cab(q.x, yy(q.i), s, {}) + cab(q.x + s * 2.4, yy(i2), s, {}); }
      else if (q.t) { const i2 = q.i2 === undefined ? q.i : q.i2; g += led(q.x, q.i) + led(q.x + s * 2.4, i2) + taca(q.x, yy(q.i), yy(i2), s, { traza: tr }); }
      else if (q.a) hs.forEach(p => { g += cab(q.x, yy(p), s, { traza: tr, hueca: hu }); });
      else g += led(q.x, q.i) + negra(q.x, yy(q.i), s, { traza: tr, hueca: hu, tallo: o.sinTallo ? .1 : Math.min(s * 3.2, yy(q.i) - (arr ? y0 - 1 : y0 - s * 1.2)) });
      if (q.n) g += TX(q.x + (q.t ? s * 1.2 : 0), arr ? y0 - (s < 5 ? 2.5 : 3.5) : y0 + (bajo ? 4 : 5) * s + (s < 5 ? 8 : 12), q.n, { s: s < 5 ? 4.2 : 4.6 });
      if (q.n2) g += TX(q.x + (q.t ? s * 1.2 : 0), y0 + (bajo ? 4 : 5) * s + (s < 5 ? 13 : 17), q.n2, { s: 3.8, c: GRIS, w: 400 }); });
    return { svg: g, y: yy }; };
  // sistema: pentagrama de sol y pentagrama de fa, unidos; el DO central cae en la rayita entre los dos (y0 + 5s)
  const sistema = (y0, s, x0, w, cl) => { const P = pauta(x0, y0, w, s), y1 = y0 + 6 * s; let g = P.svg; for (let i = 0; i < 5; i++) g += L(x0, y1 + i * s, x0 + w, y1 + i * s, .35); return { svg: g + L(x0, y0, x0, y1 + 4 * s, .5) + (cl === undefined ? claveFa(x0 + 2 * s, y1, s) : claveG(x0 + 2 * s, y1, s, cl)), y: P.y, yDO: y0 + 5 * s }; };
  // lista [['DO', 0], …] → items repartidos en el renglón
  const fx = (lista, m, o) => { o = o || {}; const n = lista.length, a = o.a || (n < 5 ? 64 : 56), b = o.b || (n < 5 ? 64 + (n - 1) * 30 : 186);
    return lista.map((q, k) => Object.assign({ x: Math.round(n === 1 ? (a + b) / 2 : a + k * (b - a) / (n - 1)), i: q[1], n: o.sinN ? undefined : q[0], m }, q[2] || {})); };
  const DOREMI = [['DO', 0], ['RE', 1], ['MI', 2], ['DO', 0]], HAYDN = [['DO', 0], ['DO', 0], ['MI', 2], ['MI', 2], ['SOL', 4], ['SOL', 4], ['MI', 2]];
  const MOZ = [['MI', 2], ['MI', 2], ['RE', 1], ['RE', 1], ['DO', 0]], TEMA = [['FA', 3], ['FA', 3], ['MI', 2], ['MI', 2], ['RE', 1], ['RE', 1], ['DO', 0]];

  // ---------- unir dos columnas (un sonido con su figura, una música con su autor…) ----------
  const iNegra = s => (x, yy) => negra(x - 2, yy + 1.5, s, { tallo: s * 2.6 });
  const iBlanca = s => (x, yy) => negra(x - 2, yy + 1.5, s, { tallo: s * 2.6, hueca: 1 });
  const iTaca = s => (x, yy) => taca(x - s * 1.4, yy + 1.5, yy + 1.5, s);
  const iPal = (t, sz) => (x, yy) => TX(x, yy + 3, t, { s: sz || 9, fam: SER, i: 1 });
  const iPuno = (x, yy) => puno(x, yy, 11);
  const iSil = (x, yy) => silencioNegra(x, yy - 6, 3.2);
  const iCasa = (x, yy) => casa(x, yy - 6, 12);
  const iInt = (x, yy) => TX(x, yy + 4.5, '?', { s: 13, fam: SER, i: 1 });
  const iNom = t => (x, yy) => caja(x - 15, yy - 6.5, 30, 13) + TX(x, yy + 2.6, t, { s: 7.2 });
  const iHuella1 = (x, yy) => huella(x, yy + 1, 1.3);
  const iHuella2 = (x, yy) => huella(x - 6, yy + 1, 1.1) + huella(x + 6, yy + 1, 1.1);
  const unirCols = (y, izq, der, o) => { o = o || {}; const R = o.R || (izq.length === 2 ? [y + 24, y + 46] : [y + 22, y + 37, y + 52]), xl = o.xl || 44, xr = o.xr || 158, dl = o.dl || 70, dr = o.dr || 132, dot = o.pto ? pto : (x, yy) => cir(x, yy, 1.8); let g = '';
    izq.forEach((f, r) => { g += f(xl, R[r]) + dot(dl, R[r]); }); der.forEach((f, r) => { g += dot(dr, R[r]) + f(xr, R[r]); }); return g; };

  // ---------- cajas con figuras (rodear las taca, los puños…) ----------
  const cajasFig = (y, filas) => { let g = ''; filas.forEach((p, r) => { for (let i = 0; i < 4; i++) { const x = 20 + i * 44, by = y + 11 + r * 25, t = p[i]; g += caja(x, by, 40, 22);
    g += t === 'N' ? negra(x + 18, by + 15, 4.4, { tallo: 11 }) : t === 'B' ? negra(x + 18, by + 15, 4.4, { tallo: 11, hueca: 1 }) : t === 'C' ? taca(x + 14, by + 15, by + 15, 4.4) : puno(x + 20, by + 11, 13); } }); return g; };
  const cajasFrase = (y, nombres) => { const n = nombres.length, w = 28, gp = 4, x0 = 105 - (n * w + (n - 1) * gp) / 2; let g = ''; nombres.forEach((t, i) => { const x = x0 + i * (w + gp); g += caja(x, y, w, 14) + TX(x + w / 2, y + 9.6, t, { s: 6.4 }) + cir(x + w / 2, y + 22, 4.2, DEDO[0]); }); return TX(x0 - 3, y + 23.4, 'dedo', { s: 3.6, c: GRIS, w: 400, a: 'end' }) + g; };
  // ---------- teclado con marcas: círculos punteados (para pintar) o puntos llenos ----------
  const marcasT = (x0, w, n, idx, my, r, lleno) => idx.map(i => { const cx = x0 + (i + .5) * w / n; return lleno ? '<circle cx="' + cx.toFixed(2) + '" cy="' + my + '" r="' + r + '" fill="' + TINTA + '"/>' : circP(cx.toFixed(2), my, r); }).join('');
  // ---------- acordes: DO, FA, SOL en el pentagrama grave (G2 = 0 en la línea de abajo) ----------
  const ACORDE = { DO: [3, 5, 7], FA: [-1, 1, 3], SOL: [0, 2, 4] };
  // cifrado: compases con 4 pulsos y, debajo, un hueco para escribir DO, FA o SOL
  const compases = (y, n, o) => { o = o || {}; const h = o.h || 14, bw = o.w || (n === 3 ? 52 : 40), gp = o.gp || (n === 3 ? 6 : 5), x0 = 105 - (n * bw + (n - 1) * gp) / 2, s = o.s || 2.2; let g = '';
    for (let i = 0; i < n; i++) { const x = x0 + i * (bw + gp); g += caja(x, y, bw, h); for (let k = 0; k < 4; k++) g += negra(x + bw * (k + .5) / 4 - s * .6, y + h * .72, s, { tallo: s * 3.2 }); g += punt(x + bw / 2 - 12, y + h + 2, 24, o.wh || 10); } return g; };
  // las cuatro tarjetas de la cadencia (DO FA SOL DO), en el orden que se da
  const tarjetas = (y, nombres, o) => { o = o || {}; const h = o.h || 22; let g = ''; nombres.forEach((t, i) => { const x = 16 + i * 48; g += caja(x, y, 34, h) + TX(x + 17, y + h / 2 + 3, t, { s: 9 }); if (o.flechas && i < 3) g += flechaG(x + 36, y + h / 2, x + 46, y + h / 2); }); return g; };
  // dos voces en canon: la segunda entra un compás más tarde
  const canon = (y, o) => { o = o || {}; const r = o.r || 4.8, nom = ['DO', 'RE', 'MI', 'DO']; let g = TX(22, y + 10, 'voz 1', { s: 3.8, a: 'start', c: GRIS, w: 400 }) + TX(22, y + 36, 'voz 2', { s: 3.8, a: 'start', c: GRIS, w: 400 });
    [0, 1, 2].forEach(c => { for (let k = 0; k < 4; k++) { const cx = 28 + (c * 4 + k) * 14.6;
      if (c < 2) g += '<circle cx="' + cx + '" cy="' + (y + 20) + '" r="' + r + '" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>' + (o.sinN ? '' : TX(cx, y + 21.4, nom[k], { s: 3.6 }));
      if (c > 0) g += '<circle cx="' + cx + '" cy="' + (y + 46) + '" r="' + r + '" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>' + (o.sinN ? '' : TX(cx, y + 47.4, nom[k], { s: 3.6 })); } });
    [1, 2].forEach(c => { g += L(28 + (c * 4) * 14.6 - 7.3, y + 12, 28 + (c * 4) * 14.6 - 7.3, y + 56, .4, GRIS, '1.2 1.2'); });
    return g + flecha(28 + 4 * 14.6 - 2, y + 28, 28 + 4 * 14.6 + 10, y + 38) + TX(28 + 4 * 14.6 + 12, y + 33, 'un compás después', { s: 3.8, a: 'start', c: GRIS, w: 400 }); };
  // mini-dibujo de una melodía: puntos unidos que suben y bajan
  const miniMel = (x, yy, offs) => { const n = offs.length, w = 54, pts = offs.map((v, k) => [x - w / 2 + k * w / (n - 1), yy + 6 - v * 2.2]); let g = '<path d="M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + '" fill="none" stroke="' + GRIS + '" stroke-width=".4"/>';
    return g + pts.map(p => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="1.9" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>').join(''); };
  // tres tarjetas con un contorno de tres puntos (sube, baja…)
  const contornos = (y, cards, o) => { o = o || {}; let g = ''; cards.forEach((c, k) => { const x = 16 + k * 62, by = y + 12, w = 56, h = 34; g += caja(x, by, w, h);
    const pts = c.p.map((v, j) => [x + 10 + j * (w - 20) / 2, by + h - 7 - v * (h - 14) / 4]); g += '<path d="M' + pts.map(p => p[0] + ' ' + p[1]).join('L') + '" fill="none" stroke="' + TINTA + '" stroke-width="' + (o.big ? 1 : .5) + '"/>' + pts.map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (o.big ? 3.4 : 2.6) + '" fill="#fff" stroke="' + TINTA + '" stroke-width=".7"/>').join('');
    g += o.big ? pto(x + w / 2, by + h) : TX(x + w / 2, by + h + 6, c.t, { s: 4, c: GRIS, w: 400 }); }); return g; };
  const estrellasSobre = (x0, w, n, idx, y, r) => idx.map(i => estrella(x0 + (i + .5) * w / n, y, r, { punteado: true })).join('');
  const rodeaDoSol = (y, op, conMano) => { let g = teclado(conMano ? 70 : 30, y + 12, conMano ? 120 : 150, 34, 8, { etiquetas: { 0: 'DO', 4: 'SOL' } }); if (conMano) g += mano(op, 'izq', 16, y + 14, 36, null, 3).svg; return g; };
  const portadaCartas = (R, a, b, c) => { let g = a(44, R[0]) + b(44, R[1]) + c(44, R[2]); R.forEach(yy => { g += pto(70, yy) + pto(112, yy); }); return g; };

  const BN = {
    // =============== 13 · dos corcheas en un tic ===============
    s13a: bk('1', 'Tan y taca', 'Une cada figura con su sonido. Cuenta los golpes.', 0, (op, y) => unirCols(y, [iTaca(5), iNegra(5)], [iPal('tan'), iPal('taca')]) + TX(188, y + 13, 'golpes', { s: 3.6, c: GRIS, w: 400 }) + cir(188, y + 22.5, 4, DEDO[0]) + cir(188, y + 44.5, 4, DEDO[0])),
    s13b: bk('2', 'Lo de antes', 'Une cada figura con su sonido.', 1, (op, y) => unirCols(y, [iNegra(4), iBlanca(4), iSil], [iPal('taaan'), iPuno, iPal('tan')])),
    s13c: bk('3', 'Corcheas en el pentagrama', 'Calca las corcheas del DO. En RE y MI, ponles tallo y barra.', 0, (op, y) => ren(y + 24, [{ x: 64, i: 0, t: 1, m: 't', n: 'DO', n2: 'taca' }, { x: 104, i: 1, t: 1, m: 'c2', n: 'RE', n2: 'taca' }, { x: 144, i: 2, t: 1, m: 'c2', n: 'MI', n2: 'taca' }]).svg),
    d13a: bk('1', 'Tan y taca', 'Une figura y pasitos.', 0, (op, y) => unirCols(y, [iTaca(5), iNegra(5)], [iHuella1, iHuella2], { pto: 1, R: [y + 28, y + 52] })),
    d13b: bk('2', 'Corto y largo', 'Une nota y camino.', 1, (op, y) => corLar(y, [negraFig, blancaFig])),
    d13c: bk('3', 'Las dos corcheas', 'Rodea las corcheas.', 0, (op, y) => ren(y + 18, [{ x: 60, i: 2 }, { x: 86, i: 4, t: 1 }, { x: 120, i: 2 }, { x: 146, i: 4, t: 1 }, { x: 182, i: 2 }], { s: 6 }).svg),
    // =============== 14 · Martinillo, frase 1 ===============
    s14a: bk('1', 'La frase en las teclas', 'Pinta DO, RE y MI. Escribe el dedo de cada nota.', 0, (op, y) => teclado(30, y + 10, 150, 22, 5, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI', 3: 'FA', 4: 'SOL' } }) + cajasFrase(y + 40, ['DO', 'RE', 'MI', 'DO'])),
    s14b: bk('2', 'Lo de ayer', 'Rodea las taca. Pon un punto en las tan.', 1, (op, y) => cajasFig(y, ['NCNC', 'CCNN'])),
    s14c: bk('3', 'La frase en el pentagrama', 'Dibuja DO RE MI DO. El DO lleva su rayita.', 0, (op, y) => ren(y + 26, fx(DOREMI, 'x')).svg),
    d14a: bk('1', 'Las tres teclas', 'Colorea tecla y bolita.', 0, (op, y) => teclado(30, y + 11, 150, 36, 3, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } }) + bolitasDedos(30, 150, 3, y + 55)),
    d14b: bk('2', 'Taca', 'Rodea las dos corcheas.', 1, (op, y) => cajasFig(y, ['NCNC', 'CCNN'])),
    d14c: bk('3', 'La campana', 'Colorea notas y campana.', 0, (op, y) => ren(y + 18, fx(DOREMI, 't', { a: 56, b: 146 }), { s: 6 }).svg + campana(180, y + 20, 15)),
    // =============== 15 · Martinillo, frase 2 ===============
    s15a: bk('1', 'El dibujo que sube', 'Traza las flechas que suben: MI, FA, SOL.', 0, (op, y) => { let g = ''; [0, 1].forEach(r => { [['MI', 0], ['FA', 1], ['SOL', 2]].forEach(([n, k]) => { const cx = 24 + r * 92 + k * 30, cy = y + 56 - k * 13; g += cir(cx, cy, 5.2) + TX(cx, cy + 1.3, n, { s: 3.6 });
      if (k < 2) g += flechaG(cx + 4, cy - 4, cx + 25, cy - 9); }); }); return g + TX(105, y + 65, 'MI → FA → SOL: sube', { s: 4.2, fam: SER, i: 1 }); }),
    s15b: bk('2', 'Lo de ayer', 'Pinta DO, RE y MI. Une cada tecla con su dedo.', 1, (op, y) => { let g = teclado(30, y + 10, 150, 22, 5, { etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } }); [[0, 105, '1'], [1, 45, '2'], [2, 75, '3']].forEach(([k, bx, n]) => { g += pto(45 + k * 30, y + 35) + cir(bx, y + 55, 4.6, DEDO[0]) + TX(bx, y + 56.6, n, { s: 4.6 }); }); return g; }),
    s15c: bk('3', 'La frase en el pentagrama', 'Dibuja MI FA SOL, la frase que sube.', 0, (op, y) => ren(y + 26, fx([['MI', 2], ['FA', 3], ['SOL', 4]], 'x')).svg),
    d15a: bk('1', 'Sube y sube', 'Sigue las flechas que suben.', 0, (op, y) => { const xs = [70, 110, 150], is = [2, 3, 4], R = ren(y + 22, xs.map((x, k) => ({ x, i: is[k], m: 't' })), { s: 6, sinTallo: 1 }); let g = R.svg; for (let k = 0; k < 2; k++) g += arcoG(xs[k] + 2, R.y(is[k]) - 7, xs[k + 1] - 2, R.y(is[k + 1]) - 7, 4); return g; }),
    d15b: bk('2', 'Las tres teclas', 'Colorea las tres teclas.', 1, (op, y) => teclado(30, y + 11, 150, 36, 3, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI' } })),
    d15c: bk('3', 'Dedos y teclas', 'Une dedos y teclas.', 0, (op, y) => { const m = mano(op, 'der', 20, y + 20, 40); let g = m.svg + teclado(70, y + 36, 120, 22, 5, { etiquetas: { 2: 'MI', 3: 'FA', 4: 'SOL' } }); for (let i = 0; i < 5; i++) g += pto(70 + 12 + i * 24, y + 36); return g; }),
    // =============== 16 · las líneas ===============
    s16a: bk('1', 'Las notas en las líneas', 'Rodea las notas que están sobre una línea.', 0, (op, y) => ren(y + 22, [2, 3, 4, 1, 5, 4].map((i, k) => ({ x: 54 + k * 24, i }))).svg),
    s16b: bk('2', 'Lo de ayer', 'Pinta igual los dos dibujos que se parecen.', 1, (op, y) => contornos(y, [{ p: [0, 2, 4], t: 'DO RE MI' }, { p: [4, 2, 0], t: 'SOL FA MI' }, { p: [0, 2, 4], t: 'MI FA SOL' }])),
    s16c: bk('3', 'DO MI SOL en el pentagrama', 'Calca el MI. Dibuja DO y SOL sobre sus líneas.', 0, (op, y) => ren(y + 26, [{ x: 70, i: 0, m: 'x', n: 'DO' }, { x: 110, i: 2, m: 't', n: 'MI' }, { x: 150, i: 4, m: 'x', n: 'SOL' }]).svg),
    d16a: bk('1', 'Notas en línea', 'Rodea las notas en línea.', 0, (op, y) => ren(y + 18, [2, 3, 4, 1, 5, 4].map((i, k) => ({ x: 54 + k * 24, i })), { s: 6 }).svg),
    d16b: bk('2', 'Los dos iguales', 'Une los dos iguales.', 1, (op, y) => contornos(y, [{ p: [0, 2, 4] }, { p: [4, 2, 0] }, { p: [0, 2, 4] }], { big: 1 })),
    d16c: bk('3', 'DO · MI · SOL', 'Colorea DO, MI y SOL.', 0, (op, y) => teclado(30, y + 11, 150, 36, 5, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI', 3: 'FA', 4: 'SOL' } }) + marcasT(30, 150, 5, [0, 2, 4], y + 24, 6)),
    // =============== 17 · las notas faro ===============
    s17a: bk('1', 'Los faros', 'Pinta de oro el SOL y el DO central. El DO central está entre las dos claves.', 0, (op, y) => { const y0 = y + 14, S = sistema(y0, 4, 16, 130); let g = S.svg;
      [[50, 2], [76, 4], [102, 5]].forEach(([x, i]) => { g += negra(x, S.y(i), 4, { hueca: 1 }); });
      g += adicional(130, S.yDO, 4) + negra(130, S.yDO, 4, { hueca: 1 }) + L(135, S.yDO, 150, S.yDO, .5, GRIS, '1 1') + TX(152, S.yDO + 1.4, 'DO central', { s: 4.4, a: 'start' }) + TX(152, y0 + 8, 'clave de sol', { s: 3.8, a: 'start', c: GRIS, w: 400 }) + TX(152, y0 + 36, 'clave de fa', { s: 3.8, a: 'start', c: GRIS, w: 400 });
      return g + TX(81, y + 62, 'El mismo DO se lee desde las dos claves.', { s: 4.4, fam: SER, i: 1 }) + faro(187, y + 40, 11); }),
    s17b: bk('2', 'Lo de ayer', 'Rodea las notas sobre una línea y únelas con su tecla.', 1, (op, y) => { let g = ren(y + 14, [0, 1, 2, 3, 4].map(i => ({ x: 45 + i * 30, i }))).svg + teclado(30, y + 42, 150, 18, 5, {}); for (let i = 0; i < 5; i++) g += TX(45 + i * 30, y + 56.5, i + 1, { s: 5.4, c: '#1d3a8a' }) + pto(45 + i * 30, y + 40); return g; }),
    s17c: bk('3', 'Martinillo en el pentagrama', 'Calca el DO faro. Cuenta desde él y dibuja RE, MI y DO.', 0, (op, y) => ren(y + 26, [{ x: 62, i: 0, m: 't', n: 'DO' }, { x: 92, i: 1, m: 'x', n: 'RE' }, { x: 122, i: 2, m: 'x', n: 'MI' }, { x: 152, i: 0, m: 'x', n: 'DO' }]).svg + faro(182, y + 8, 13)),
    d17a: bk('1', 'Los dos faros', 'Colorea los dos faros.', 0, (op, y) => teclado(20, y + 24, 170, 34, 8, { etiquetas: { 0: 'DO', 4: 'SOL' } }) + faro(182, y - 6, 13)),
    d17b: bk('2', 'Notas en línea', 'Rodea las notas en línea.', 1, (op, y) => ren(y + 18, [4, 1, 2, 5, 3, 4].map((i, k) => ({ x: 54 + k * 24, i })), { s: 6 }).svg),
    d17c: bk('3', 'Los faros del renglón', 'Colorea los faros.', 0, (op, y) => ren(y + 20, [['DO', 0], ['MI', 2], ['SOL', 4]].map(([n, i], k) => ({ x: 70 + k * 40, i, m: 't', n })), { s: 6 }).svg + faro(182, y + 14, 14)),
    // =============== 18 · la sorpresa de Haydn ===============
    s18a: bk('1', 'La sorpresa', 'Dibuja la sorpresa: un golpe fuerte en la música suave.', 0, (op, y) => { let g = ''; [16, 62].forEach(x => { g += caja(x, y + 12, 42, 24) + '<path d="M' + (x + 5) + ' ' + (y + 24) + 'Q' + (x + 11) + ' ' + (y + 21) + ' ' + (x + 16) + ' ' + (y + 24) + 'T' + (x + 27) + ' ' + (y + 24) + 'T' + (x + 37) + ' ' + (y + 24) + '" fill="none" stroke="' + TINTA + '" stroke-width=".6"/>' + TX(x + 21, y + 33, 'suave', { s: 3.8, c: GRIS, w: 400 }); });
      return g + flecha(108, y + 24, 118, y + 24) + punt(122, y + 12, 72, 48, 'dibuja aquí el golpe fuerte') + TX(58, y + 50, 'primero, suave… suave…', { s: 4.4, fam: SER, i: 1 }); }),
    s18b: bk('2', 'Lo de ayer', 'Pinta de oro los faros en el teclado. Dibújalos en el pentagrama.', 1, (op, y) => teclado(30, y + 9, 150, 18, 8, { todas: 1 }) + ren(y + 38, [{ x: 80, i: 0, m: 'x', n: 'DO' }, { x: 130, i: 4, m: 'x', n: 'SOL' }], { s: 3.4 }).svg),
    s18c: bk('3', 'Haydn en el pentagrama', 'Dibuja el tema: DO DO MI MI SOL.', 0, (op, y) => ren(y + 26, fx(HAYDN.slice(0, 5), 'x')).svg),
    d18a: bk('1', 'La sorpresa', 'Colorea la sorpresa.', 0, (op, y) => sorpresaD(y)),
    d18b: bk('2', 'DO · MI · SOL', 'Rodea DO, MI y SOL.', 1, (op, y) => teclado(30, y + 11, 150, 36, 5, { dosNegras: true, etiquetas: { 0: 'DO', 1: 'RE', 2: 'MI', 3: 'FA', 4: 'SOL' } })),
    d18c: bk('3', 'El tema de Haydn', 'Colorea las siete notas.', 0, (op, y) => ren(y + 18, fx(HAYDN, 't', { a: 54, b: 186 }), { s: 6 }).svg),
    // =============== 19 · la mano que acompaña ===============
    s19b: bk('2', 'Lo de ayer', 'Escribe el dedo 1, 3 o 5. Rodea las notas repetidas.', 1, (op, y) => ren(y + 22, fx(HAYDN, 'k', { a: 54, b: 186 })).svg + HAYDN.map((q, k) => cir(54 + k * 22, y + 14, 3.8, DEDO[0])).join('')),
    s19c: bk('3', 'DO y SOL en el pentagrama grave', 'Calca DO y SOL en el pentagrama de los graves.', 0, (op, y) => ren(y + 18, [{ x: 80, i: 3, m: 't', n: 'DO' }, { x: 130, i: 7, m: 't', n: 'SOL' }], { clave: 'fa', s: 5 }).svg + TX(190, y + 11, 'el pentagrama de los graves', { s: 3.8, c: GRIS, w: 400, a: 'end' })),
    d19a: bk('1', 'Mi mano izquierda', 'Colorea los cinco dedos.', 0, (op, y) => mano(op, 'izq', 82, y + 11, 54).svg),
    d19b: bk('2', 'El tema de Haydn', 'Rodea DO y SOL.', 1, (op, y) => ren(y + 18, fx(HAYDN, 'k', { a: 54, b: 186 }), { s: 6 }).svg),
    d19c: bk('3', 'Las teclas graves', 'Une cada nota y tecla.', 0, (op, y) => { const R = ren(y + 12, [{ x: 70, i: 3, m: 't' }, { x: 140, i: 7, m: 't' }], { s: 6, clave: 'fa' }); return R.svg + teclado(45, y + 46, 120, 16, 8, {}) + pto(70, y + 41) + pto(140, y + 41) + pto(52.5, y + 46) + pto(112.5, y + 46); }),
    // =============== 20 · las dos manos por turno ===============
    s20a: bk('1', 'Quién toca qué', 'Pinta cada turno: un color para cada mano.', 0, (op, y) => { let g = circP(26, y + 14, 3) + TX(32, y + 15.4, 'derecha · melodía', { s: 4, a: 'start' }) + circP(112, y + 14, 3) + TX(118, y + 15.4, 'izquierda · sombra', { s: 4, a: 'start' });
      [0, 1, 2, 3].forEach(i => { const x = 20 + i * 44, cx = x + 20; g += caja(x, y + 24, 40, 26) + (i % 2 ? cab(cx, y + 33, 4, {}) + cab(cx, y + 40, 4, {}) + TX(cx, y + 47.5, 'sombra', { s: 3.6, c: GRIS, w: 400 }) : negra(cx - 2, y + 39, 4.4, { tallo: 11 }) + TX(cx, y + 47.5, 'melodía', { s: 3.6, c: GRIS, w: 400 })); });
      return g + TX(105, y + 60, 'Una canta y la otra sostiene.', { s: 4.6, fam: SER, i: 1 }); }),
    s20b: bk('2', 'Lo de ayer', 'Une cada nota con su tecla grave y con su dedo.', 1, (op, y) => teclado(40, y + 27, 130, 18, 8, {}) + iNom('SOL')(58, y + 15) + iNom('DO')(150, y + 15) + pto(58, y + 23.5) + pto(150, y + 23.5) + pto(48.1, y + 27) + pto(113.1, y + 27) + pto(48.1, y + 45) + pto(113.1, y + 45) + cir(48, y + 57, 4.6, DEDO[0]) + TX(48, y + 58.6, 1, { s: 4.8 }) + cir(113, y + 57, 4.6, DEDO[0]) + TX(113, y + 58.6, 5, { s: 4.8 })),
    s20c: bk('3', 'Mis notas en el pentagrama', 'Arriba dibuja DO DO MI MI. Abajo, DO y SOL sobre los puntos.', 0, (op, y) => ren(y + 13, fx(HAYDN.slice(0, 4), 'x', { a: 60, b: 150 }), { lab: 'arriba' }).svg + ren(y + 42, [{ x: 70, i: 3, m: 'v', n: 'DO' }, { x: 110, i: 7, m: 'v', n: 'SOL' }], { clave: 'fa', lab: 'arriba' }).svg),
    d20a: bk('1', 'Dos manos', 'Colorea. Une mano y sonido.', 0, (op, y) => { const a = mano(op, 'izq', 18, y + 9, 28, null, 2.6), b = mano(op, 'der', 18, y + 36, 28, null, 2.6); return a.svg + b.svg + pto(52, y + 22) + pto(52, y + 50) + pto(122, y + 22) + pto(122, y + 50) + negra(142, y + 26, 5, { tallo: 12 }) + negra(158, y + 22, 5, { tallo: 12 }) + negra(174, y + 18, 5, { tallo: 12 }) + cab(158, y + 50, 5, { traza: 1 }) + cab(158, y + 57, 5, { traza: 1 }); }),
    d20b: bk('2', 'DO y SOL graves', 'Rodea DO y SOL.', 1, (op, y) => rodeaDoSol(y, op, 0)),
    d20c: bk('3', 'La sombra', 'Colorea la sombra.', 0, (op, y) => ren(y + 20, [60, 95, 130, 165].map(x => ({ x, a: [3, 7], m: 't' })), { s: 6, clave: 'fa' }).svg),
    // =============== 21 · la mano cambia de lugar ===============
    s21a: bk('1', 'El camino de la mano', 'Traza el camino: de FA y RE hasta SI y SOL.', 0, (op, y) => { const x0 = 16, w = 178, kw = w / 12, kx = i => x0 + kw * (i + .5), ky = y + 30; return teclado(x0, ky, w, 26, 12, { etiquetas: { 4: 'SOL', 6: 'SI', 7: 'DO', 8: 'RE', 10: 'FA' } }) + arcoG(kx(10), ky - 3, kx(8), ky - 3, 4) + arcoG(kx(8), ky - 3, kx(6), ky - 3, 5) + arcoG(kx(6), ky - 3, kx(4), ky - 3, 4) + TX(kx(10), ky - 12, 'sales', { s: 3.8, c: GRIS, w: 400 }) + TX(kx(4), ky - 12, 'llegas', { s: 3.8, c: GRIS, w: 400 }); }),
    s21b: bk('2', 'Lo de ayer', 'Pinta de un color la derecha y de otro la izquierda.', 1, (op, y) => ren(y + 14, fx(HAYDN, 'h', { a: 54, b: 186, sinN: 1 })).svg + TX(192, y + 12, 'derecha', { s: 3.8, c: GRIS, w: 400, a: 'end' }) + ren(y + 44, [60, 95, 130, 165].map(x => ({ x, a: [3, 7], m: 'h' })), { clave: 'fa' }).svg + TX(192, y + 42, 'izquierda', { s: 3.8, c: GRIS, w: 400, a: 'end' })),
    s21c: bk('3', 'La frase 2 en el pentagrama', 'Dibuja FA y RE. Calca SI y SOL, las notas nuevas.', 0, (op, y) => ren(y + 16, [['FA', 3, 'x'], ['RE', 1, 'x'], ['SI', -1, 't'], ['SOL', -3, 't']].map(([n, i, m], k) => ({ x: 62 + k * 35, i, n, m })), { lab: 'arriba' }).svg),
    d21a: bk('1', 'El camino', 'Colorea el camino.', 0, (op, y) => { const x0 = 16, w = 178, kw = w / 12, kx = i => x0 + kw * (i + .5), ky = y + 24; return teclado(x0, ky, w, 32, 12, {}) + arcoG(kx(10), ky - 3, kx(8), ky - 3, 4) + arcoG(kx(8), ky - 3, kx(6), ky - 3, 5) + arcoG(kx(6), ky - 3, kx(4), ky - 3, 4); }),
    d21b: bk('2', 'Mi mano izquierda', 'Colorea los cinco dedos.', 1, (op, y) => mano(op, 'izq', 82, y + 11, 54).svg),
    d21c: bk('3', 'Las notas nuevas', 'Rodea las notas nuevas.', 0, (op, y) => ren(y + 14, [['FA', 3], ['RE', 1], ['SI', -1], ['SOL', -3]].map(([n, i], k) => ({ x: 62 + k * 35, i, m: 't' })), { s: 6, lab: 'arriba' }).svg),
    // =============== 22 · Kyrie ===============
    s22a: bk('1', 'Gracias, Señor', 'Calca la frase y decora tu hoja con colores.', 0, (op, y) => '<rect x="22" y="' + (y + 9) + '" width="166" height="56" rx="5" fill="none" stroke="' + GRIS + '" stroke-width=".5" stroke-dasharray="2 1.6"/>' + cruz(105, y + 19, 5) + textoCalco(105, y + 44, 'Gracias, Señor', 17) + estrella(32, y + 19, 4.4, { punteado: 1 }) + estrella(178, y + 19, 4.4, { punteado: 1 }) + estrella(32, y + 55, 4.4, { punteado: 1 }) + estrella(178, y + 55, 4.4, { punteado: 1 }) + TX(105, y + 58, 'dibuja flores y estrellas alrededor', { s: 3.8, c: GRIS, w: 400 })),
    s22b: bk('2', 'Mi mano izquierda', 'Rodea y pinta el DO y el SOL graves.', 1, (op, y) => rodeaDoSol(y, op, 1) + TX(130, y + 58, 'dedo 5 en el DO · dedo 1 en el SOL', { s: 4, c: GRIS, w: 400 })),
    s22c: bk('3', 'Las notas de Haydn', 'Escribe: DO DO MI MI SOL SOL MI.', 0, (op, y) => ren(y + 26, fx(HAYDN, 'x')).svg),
    d22a: bk('1', 'Gracias, Señor', 'Colorea las letras.', 0, (op, y) => cruz(105, y + 20, 6) + textoColor(105, y + 48, 'Gracias, Señor', 17) + estrella(30, y + 22, 5, { punteado: 1 }) + estrella(180, y + 22, 5, { punteado: 1 })),
    d22b: bk('2', 'DO y SOL graves', 'Rodea DO y SOL.', 1, (op, y) => rodeaDoSol(y, op, 1)),
    d22c: bk('3', 'Nota y tecla', 'Une cada nota y tecla.', 0, (op, y) => { const R = ren(y + 13, [{ x: 66, i: 0, m: 't' }, { x: 105, i: 2, m: 't' }, { x: 144, i: 4, m: 't' }], { s: 5 }); return R.svg + teclado(45, y + 50, 120, 13, 8, {}) + pto(66, y + 44) + pto(105, y + 44) + pto(144, y + 44) + pto(52.5, y + 50) + pto(82.5, y + 50) + pto(112.5, y + 50); }),
    // =============== 23 · todo junto ===============
    s23a: bk('1', 'Mi carita', 'Dibuja una carita para cada pieza, según cómo te salió.', 0, (op, y) => ['Martinillo', 'La sorpresa de Haydn', 'Estrellita'].map((t, i) => { const x = 14 + i * 62; return caja(x, y + 10, 58, 52) + circP(x + 29, y + 30, 13) + TX(x + 29, y + 56, t, { s: 4.4, fam: SER, i: 1 }); }).join('')),
    s23b: bk('2', '¿De quién es?', 'Une cada música con quien la escribió.', 1, (op, y) => unirCols(y, [iPal('Kyrie', 8), iPal('La sorpresa', 8), iPal('Estrellita', 8)], [iPal('Mozart', 8), iPal('Bach', 8), iPal('Haydn', 8)])),
    s23c: bk('3', 'Las notas', 'Dibuja Martinillo arriba y la frase de Mozart abajo.', 0, (op, y) => ren(y + 12, fx(DOREMI, 'x', { a: 64, b: 154 }), { lab: 'arriba' }).svg + ren(y + 41, fx(MOZ, 'x', { a: 56, b: 186 }), { lab: 'arriba' }).svg),
    d23a: bk('1', 'Mi carita', 'Dibuja tu carita.', 0, (op, y) => [0, 1, 2].map(i => { const x = 16 + i * 62, cx = x + 29; return caja(x, y + 10, 58, 54) + (i === 0 ? campana(cx, y + 13, 12) : i === 1 ? golpe(cx, y + 21, 7) : estrella(cx, y + 21, 7.5, { punteado: 1 })) + circP(cx, y + 45, 11); }).join('')),
    d23b: bk('2', 'Dibujo y notas', 'Une dibujo y notas.', 1, (op, y) => { const R = [y + 22, y + 37, y + 52]; return portadaCartas(R, (x, yy) => campana(x, yy - 5, 9), (x, yy) => golpe(x, yy, 5.5), (x, yy) => estrella(x, yy, 5.5, { punteado: 1 })) + miniMel(150, R[0] - 3, [2, 2, 1, 1, 0]) + miniMel(150, R[1] - 3, [0, 1, 2, 0]) + miniMel(150, R[2] - 3, [0, 0, 2, 2, 4, 4, 2]); }),
    d23c: bk('3', 'La frase de Mozart', 'Colorea las cinco notas.', 0, (op, y) => ren(y + 18, fx(MOZ, 't', { a: 62, b: 170 }), { s: 6 }).svg),
    // =============== 24 · el segundo concierto ===============
    s24a: bk('1', 'Portada del segundo concierto', 'Dibuja tu portada y calca la firma.', 0, (op, y) => '<rect x="40" y="' + (y + 9) + '" width="130" height="58" rx="3" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>' + TX(46, y + 15, 'J.J.', { s: 4.6, fam: SER, i: 1, a: 'start', c: GRIS }) + corona(105, y + 12, 16) + TX(105, y + 30, 'Mi segundo concierto', { s: 8.4, fam: SER, i: 1 }) + punt(52, y + 34, 106, 14, 'dibuja aquí') + textoCalco(105, y + 58, 'S.D.G.', 10) + TX(105, y + 64, 'Soli Deo Gloria', { s: 3.6, c: GRIS, w: 400 })),
    s24b: bk('2', 'El programa', 'Une cada pieza con quien la escribió. Numera el orden.', 1, (op, y) => { const L2 = t => (x, yy) => TX(34, yy + 2.6, t, { s: 7.5, fam: SER, i: 1, a: 'start' }), R2 = (t, sz) => (x, yy) => TX(x, yy + 2.6, t, { s: sz || 7.5, fam: SER, i: 1, a: 'start' }); const R = [y + 22, y + 37, y + 52];
      return unirCols(y, [L2('Martinillo'), L2('La sorpresa'), L2('Estrellita')], [R2('Mozart'), R2('canción popular', 6.5), R2('Haydn')], { xr: 138, dl: 76, dr: 132 }) + R.map(yy => cir(23, yy, 4, DEDO[0])).join('') + TX(23, y + 12, 'orden', { s: 3.6, c: GRIS, w: 400 }); }),
    s24c: bk('3', 'Las notas del programa', 'Dibuja las notas: Martinillo arriba y Haydn abajo.', 0, (op, y) => ren(y + 13, fx(DOREMI, 'x', { a: 64, b: 154 }), { lab: 'arriba' }).svg + ren(y + 43, fx(HAYDN.slice(0, 5), 'x', { a: 56, b: 186 }), { lab: 'arriba' }).svg),
    d24a: bk('1', 'Mi portada', 'Colorea tu portada.', 0, (op, y) => '<rect x="46" y="' + (y + 9) + '" width="118" height="58" rx="3" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>' + corona(105, y + 13, 20) + textoColor(105, y + 58, 'S.D.G.', 15) + estrella(105, y + 38, 11, { punteado: 1, g: .9 })),
    d24b: bk('2', 'Dibujo y notas', 'Une dibujo y notas.', 1, (op, y) => { const R = [y + 22, y + 37, y + 52]; return portadaCartas(R, (x, yy) => estrella(x, yy, 5.5, { punteado: 1 }), (x, yy) => campana(x, yy - 5, 9), (x, yy) => golpe(x, yy, 5.5)) + miniMel(150, R[0] - 3, [0, 0, 2, 2, 4, 4, 2]) + miniMel(150, R[1] - 3, [2, 2, 1, 1, 0]) + miniMel(150, R[2] - 3, [0, 1, 2, 0]); }),
    d24c: bk('3', 'La frase de la campana', 'Colorea las notas.', 0, (op, y) => ren(y + 18, fx(DOREMI, 't', { a: 56, b: 146 }), { s: 6 }).svg + campana(180, y + 20, 15)),
    // =============== 25 · el coral ===============
    s25a: bk('1', 'El acorde de DO', 'Pinta DO, MI y SOL: tres notas a la vez. Escribe su cifrado.', 0, (op, y) => teclado(16, y + 12, 112, 34, 8, { todas: 1 }) + TX(72, y + 58, 'Tres notas a la vez: un acorde.', { s: 4.4, fam: SER, i: 1 }) + TX(166, y + 15, 'cifrado', { s: 4, c: GRIS, w: 400 }) + punt(142, y + 19, 48, 28) + TX(166, y + 56, 'escribe aquí', { s: 3.6, c: GRIS, w: 400 })),
    s25b: bk('2', 'Martinillo en canon', 'Rodea con un color la voz 1 y con otro la voz 2.', 1, (op, y) => canon(y + 3)),
    s25c: bk('3', 'Las notas del coral', 'Copia en el pentagrama las primeras notas de la melodía de la app.', 0, (op, y) => ren(y + 24, []).svg + TX(105, y + 58, 'cinco notas, una tras otra', { s: 3.8, c: GRIS, w: 400 })),
    d25a: bk('1', 'El acorde de DO', 'Colorea las tres teclas.', 0, (op, y) => teclado(20, y + 14, 170, 40, 8, { etiquetas: { 0: 'DO', 2: 'MI', 4: 'SOL' } }) + marcasT(20, 170, 8, [0, 2, 4], y + 28, 4.2)),
    d25b: bk('2', 'El canon', 'Colorea cada voz.', 1, (op, y) => canon(y, { r: 6.2, sinN: 1 })),
    d25c: bk('3', 'El acorde en el pentagrama', 'Colorea el acorde.', 0, (op, y) => ren(y + 16, [{ x: 105, a: ACORDE.DO, m: 't', n: 'DO' }], { s: 6, clave: 'fa' }).svg),
    // =============== 26 · el acorde de SOL ===============
    s26a: bk('1', 'Casa y pregunta', 'Escribe DO o SOL bajo cada compás, como lo tocaste.', 0, (op, y) => compases(y + 11, 3, { h: 22, s: 3, wh: 12 }) + casa(54, y + 52, 10) + TX(62, y + 60, 'DO: la casa', { s: 4.4, a: 'start' }) + TX(122, y + 62, '?', { s: 11, fam: SER, i: 1 }) + TX(128, y + 60, 'SOL: pregunta', { s: 4.4, a: 'start' })),
    s26b: bk('2', 'El acorde de DO', 'Rodea y pinta las tres teclas del acorde de DO.', 1, (op, y) => teclado(30, y + 12, 150, 36, 8, { etiquetas: { 0: 'DO' } }) + TX(105, y + 58, 'DO · MI · SOL a la vez', { s: 4.6, fam: SER, i: 1 })),
    s26c: bk('3', 'Las notas de los acordes', 'Calca el acorde de DO. Sobre los puntos, dibuja el de SOL.', 0, (op, y) => ren(y + 18, [{ x: 76, a: ACORDE.DO, m: 't', n: 'DO', n2: 'DO · MI · SOL' }, { x: 140, a: ACORDE.SOL, m: 'v', n: 'SOL', n2: 'SOL · SI · RE' }], { clave: 'fa' }).svg),
    d26a: bk('1', 'Casa y pregunta', 'Colorea. Rodea la pregunta.', 0, (op, y) => teclado(14, y + 26, 84, 22, 9, {}) + marcasT(14, 84, 9, [0, 2, 4], y + 56, 3.4) + teclado(112, y + 26, 84, 22, 9, {}) + marcasT(112, 84, 9, [4, 6, 8], y + 56, 3.4) + casa(56, y + 8, 12) + TX(154, y + 21, '?', { s: 13, fam: SER, i: 1 })),
    d26b: bk('2', 'El acorde de DO', 'Colorea las tres teclas.', 1, (op, y) => teclado(30, y + 11, 150, 36, 8, { etiquetas: { 0: 'DO' } }) + marcasT(30, 150, 8, [0, 2, 4], y + 26, 3.8)),
    d26c: bk('3', 'Dos acordes', 'Colorea los dos acordes.', 0, (op, y) => ren(y + 16, [{ x: 76, a: ACORDE.DO, m: 't', n: 'DO' }, { x: 140, a: ACORDE.SOL, m: 't', n: 'SOL' }], { s: 6, clave: 'fa' }).svg),
    // =============== 27 · el acorde de FA ===============
    s27a: bk('1', 'Tres colores', 'Escribe DO, FA o SOL bajo cada compás.', 0, (op, y) => compases(y + 10, 3, { h: 13, s: 2, wh: 10 }) + compases(y + 38, 3, { h: 13, s: 2, wh: 10 }) + TX(14, y + 17, '1', { s: 4, c: GRIS }) + TX(14, y + 45, '2', { s: 4, c: GRIS })),
    s27b: bk('2', 'Casa y pregunta', 'Une cada acorde con su sonido. Rodea el que pregunta.', 1, (op, y) => unirCols(y, [iNom('DO'), iNom('SOL')], [iInt, iCasa])),
    s27c: bk('3', 'Las notas de FA', 'Sobre los puntos, DO. Calca FA. Dibuja tú el SOL.', 0, (op, y) => ren(y + 18, [{ x: 60, a: ACORDE.DO, m: 'v', n: 'DO' }, { x: 105, a: ACORDE.FA, m: 't', n: 'FA', n2: 'FA · LA · DO' }, { x: 150, a: ACORDE.SOL, m: 'x', n: 'SOL' }], { clave: 'fa' }).svg),
    d27a: bk('1', 'Tres acordes', 'Colorea cada acorde.', 0, (op, y) => [['DO', [0, 2, 4]], ['FA', [3, 5, 7]], ['SOL', [4, 6, 8]]].map(([n, ix], k) => { const yy = y + 10 + k * 20; return TX(26, yy + 11, n, { s: 8 }) + teclado(50, yy, 130, 16, 9, {}) + marcasT(50, 130, 9, ix, yy + 13, 2.4); }).join('')),
    d27b: bk('2', 'Casa y pregunta', 'Une cada acorde y dibujo.', 1, (op, y) => unirCols(y, [iNom('DO'), iNom('SOL')], [iInt, iCasa], { pto: 1 })),
    d27c: bk('3', 'Los tres colores', 'Colorea los tres acordes.', 0, (op, y) => ren(y + 16, [{ x: 55, a: ACORDE.DO, m: 't', n: 'DO' }, { x: 105, a: ACORDE.FA, m: 't', n: 'FA' }, { x: 155, a: ACORDE.SOL, m: 't', n: 'SOL' }], { s: 6, clave: 'fa' }).svg),
    // =============== 28 · la cadencia ===============
    s28a: bk('1', 'Los acordes en orden', 'Numera los acordes en el orden de la cadencia: DO, FA, SOL, DO.', 0, (op, y) => tarjetas(y + 12, ['FA', 'DO', 'SOL', 'DO']) + [0, 1, 2, 3].map(i => cir(33 + i * 48, y + 44, 4.4, DEDO[0])).join('') + TX(105, y + 60, 'La cadencia cierra la frase, como una puerta.', { s: 4.6, fam: SER, i: 1 })),
    s28b: bk('2', 'Los tres colores', 'Une cada acorde del teclado con su nombre.', 1, (op, y) => unirCols(y, [[0, 2, 4], [3, 5, 7], [4, 6, 8]].map(ix => (x, yy) => teclado(x - 28, yy - 7, 56, 14, 9, {}) + marcasT(x - 28, 56, 9, ix, yy + 4.4, 1.3, 1)), [iNom('SOL'), iNom('DO'), iNom('FA')], { xl: 50, dl: 84, dr: 122, xr: 152 })),
    s28c: bk('3', 'Las notas de la cadencia', 'Dibuja los cuatro acordes. En FA, sigue los puntos.', 0, (op, y) => ren(y + 18, ['DO', 'FA', 'SOL', 'DO'].map((n, k) => ({ x: 52 + k * 36, a: ACORDE[n], m: n === 'FA' ? 'v' : 'x', n })), { clave: 'fa' }).svg),
    d28a: bk('1', 'Los acordes en orden', 'Colorea. Sigue las flechas.', 0, (op, y) => tarjetas(y + 12, ['DO', 'FA', 'SOL', 'DO'], { flechas: 1 }) + [0, 1, 2, 3].map(i => circP(33 + i * 48, y + 48, 8)).join('')),
    d28b: bk('2', 'DO y SOL', 'Rodea DO y SOL.', 1, (op, y) => [['DO', iCasa], ['FA', null], ['SOL', iInt]].map(([n, f], k) => { const x = 18 + k * 62; return caja(x, y + 12, 52, 40) + TX(x + 26, y + 44, n, { s: 13 }) + (f ? f(x + 26, y + 24) : ''); }).join('')),
    d28c: bk('3', 'La casa', 'Colorea. Rodea la casa.', 0, (op, y) => ren(y + 22, ['DO', 'FA', 'SOL', 'DO'].map((n, k) => ({ x: 52 + k * 36, a: ACORDE[n], m: 't', n })), { s: 6, clave: 'fa' }).svg + casa(160, y + 4, 10)),
    // =============== 29 · Cristo me ama, con acompañamiento ===============
    s29a: bk('1', 'Los acordes de la canción', 'Escribe el cifrado bajo cada compás de la primera frase.', 0, (op, y) => compases(y + 12, 4, { h: 20, s: 3, wh: 12 }) + TX(105, y + 54, 'Bach te dice qué acorde va en cada compás.', { s: 4.4, fam: SER, i: 1 })),
    s29b: bk('2', 'La puerta', 'Escribe de memoria los cuatro acordes de la cadencia, en orden.', 1, (op, y) => [0, 1, 2, 3].map(i => caja(16 + i * 48, y + 22, 34, 20) + cir(33 + i * 48, y + 14, 4.2, DEDO[0]) + TX(33 + i * 48, y + 15.4, i + 1, { s: 4.4 }) + (i < 3 ? flechaG(52 + i * 48, y + 32, 62 + i * 48, y + 32) : '')).join('') + TX(105, y + 56, 'Una puerta que se cierra.', { s: 4.6, fam: SER, i: 1 })),
    s29c: bk('3', 'La melodía', 'Copia en el pentagrama las notas de la primera frase.', 0, (op, y) => ren(y + 24, []).svg + TX(105, y + 58, 'las notas que ves en la app, una tras otra', { s: 3.8, c: GRIS, w: 400 })),
    d29a: bk('1', 'DO y SOL', 'Colorea DO y SOL.', 0, (op, y) => [['DO', 24], ['SOL', 112]].map(([n, x]) => caja(x, y + 12, 74, 46) + TX(x + 37, y + 43, n, { s: 22 })).join('')),
    d29b: bk('2', 'La puerta', 'Sigue las flechas.', 1, (op, y) => tarjetas(y + 20, ['DO', 'FA', 'SOL', 'DO'], { flechas: 1 })),
    d29c: bk('3', 'Estrellita', 'Colorea las siete notas.', 0, (op, y) => ren(y + 18, fx(TEMA, 't', { a: 54, b: 186 }), { s: 6 }).svg),
    // =============== 30 · mitad del coral ===============
    s30a: bk('1', 'Mi carita', 'Dibuja una carita para cada cosa del cuaderno.', 0, (op, y) => ['DO', 'FA', 'SOL', 'la puerta', 'la canción'].map((t, i) => { const x = 12 + i * 38; return caja(x, y + 10, 34, 46) + circP(x + 17, y + 27, 10) + TX(x + 17, y + 50, t, { s: 4.4, fam: SER, i: 1 }); }).join('')),
    s30b: bk('2', 'Mis tres colores', 'Une cada cifrado con su acorde.', 1, (op, y) => { const R = [y + 22, y + 37, y + 52]; let g = unirCols(y, [iNom('SOL'), iNom('DO'), iNom('FA')], [(x, yy) => '', (x, yy) => '', (x, yy) => ''], { dr: 130 });
      [[3, 5, 7], [0, 2, 4], [4, 6, 8]].forEach((ix, k) => { g += teclado(134, R[k] - 7, 60, 14, 9, {}) + marcasT(134, 60, 9, ix, R[k] + 4.6, 1.5, 1); }); return g; }),
    s30c: bk('3', 'Las notas', 'Dibuja Haydn arriba (DO DO MI MI) y la cadencia abajo.', 0, (op, y) => ren(y + 17, fx(HAYDN.slice(0, 4), 'x', { a: 60, b: 150 }), { lab: 'arriba' }).svg + ren(y + 46, ['DO', 'FA', 'SOL', 'DO'].map((n, k) => ({ x: 56 + k * 40, a: ACORDE[n], m: 'x', n })), { clave: 'fa', lab: 'arriba' }).svg),
    d30a: bk('1', 'Mi carita', 'Colorea tu carita.', 0, (op, y) => [0, 1, 2].map(i => { const x = 20 + i * 60; return caja(x, y + 10, 50, 50) + caritaT(x + 25, y + 35, 17, i); }).join('')),
    d30b: bk('2', 'DO y SOL', 'Rodea DO y SOL.', 1, (op, y) => ren(y + 18, [['DO', 3], ['RE', 4], ['MI', 5], ['FA', 6], ['SOL', 7]].map(([n, i], k) => ({ x: 70 + k * 26, i, n, m: 'k' })), { s: 6, clave: 'fa' }).svg),
    d30c: bk('3', 'Cifrado y teclado', 'Une cifrado y teclado.', 0, (op, y) => { const R = [y + 22, y + 37, y + 52]; let g = unirCols(y, [iNom('SOL'), iNom('DO'), iNom('FA')], [(x, yy) => '', (x, yy) => '', (x, yy) => ''], { dr: 130, pto: 1 });
      [[3, 5, 7], [0, 2, 4], [4, 6, 8]].forEach((ix, k) => { g += teclado(134, R[k] - 7, 60, 14, 9, {}) + marcasT(134, 60, 9, ix, R[k] + 4.6, 1.5, 1); }); return g; }),
  };
  // =====================================================================
  //  LECCIONES 31 A 60 (Sarah y David): clave de fa, redonda, blanca con puntillo, compás de 3, el Himno, Sublime gracia.
  //  ESCALA DE RETIRADA DE AYUDA (cada concepto sube un peldaño por clase y no vuelve al gris):
  //   A calcar en gris solo lo NUEVO (1–2 notas) · B completar (línea guía / punto) · C dibujar desde el NOMBRE (sin gris) · D leer y decir lo que otro escribió.
  //  David: A colorear/trazar lo gris · B unir · C ubicar entre 2–3 · D rodear lo escrito. Nunca dibuja notas solo.
  //  Piezas reales (Cristo me ama, el coral, Sublime gracia, el minueto): las notas NO se inventan; se copian de la app.
  // =====================================================================
  const GR = '#9a93a3';
  const claveG = (x, y0, s, modo) => { if (modo === 'x') return ''; const c = claveFa(x, y0, s);
    if (modo === 'traza') return c.replace(/stroke="#1b1626"/g, 'stroke="' + GR + '" stroke-dasharray="1.1 .9"').replace(/fill="#1b1626"/g, 'fill="#d9d5df"');
    return c.replace('stroke="#1b1626"', 'stroke="#1b1626" stroke-dasharray=".01 1.5"').replace(/fill="#1b1626"/g, 'fill="#fff" stroke="#1b1626" stroke-width=".4"'); };
  const redonda = (x, y, s, o) => { o = o || {}; const g = Math.max(.5, s * .15), d = o.traza ? ' stroke-dasharray="' + Math.min(1.6, s * .22).toFixed(2) + ' ' + Math.min(1.4, s * .2).toFixed(2) + '"' : '';
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (s * .9).toFixed(2) + '" ry="' + (s * .58).toFixed(2) + '" fill="' + (o.traza ? '#d9d5df' : '#fff') + '" stroke="' + TINTA + '" stroke-width="' + Math.min(1.1, g * 1.3).toFixed(2) + '"' + d + '/>' +
      (o.traza ? '' : '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (s * .4).toFixed(2) + '" ry="' + (s * .2).toFixed(2) + '" transform="rotate(-50 ' + x + ' ' + y + ')" fill="none" stroke="' + TINTA + '" stroke-width="' + Math.min(.7, g * .8).toFixed(2) + '"/>'); };
  const blPunt = (x, y, s, o) => { o = o || {}; return negra(x, y, s, { hueca: 1, traza: o.traza, tallo: o.tallo || s * 3.2 }) + '<circle cx="' + (x + s * 1.3).toFixed(2) + '" cy="' + (y - s * .3).toFixed(2) + '" r="' + (s * .17).toFixed(2) + '" fill="' + (o.traza ? GR : TINTA) + '"/>'; };
  // una nota suelta según su modo (para el gran pentagrama): k llena · t calco · h hueca · R redonda · Rt redonda calco · bp/bpt blanca con puntillo · v punto guía · p círculo para pintar · x nada
  const nt = (x, y, s, m, tl) => { tl = tl || s * 3;
    return m === 'k' ? negra(x, y, s, { tallo: tl }) : m === 't' ? negra(x, y, s, { traza: 1, tallo: tl }) : m === 'h' ? negra(x, y, s, { hueca: 1, tallo: tl }) : m === 'R' ? redonda(x, y, s) : m === 'Rt' ? redonda(x, y, s, { traza: 1 }) : m === 'bp' ? blPunt(x, y, s) : m === 'bpt' ? blPunt(x, y, s, { traza: 1 }) :
      m === 'v' ? '<circle cx="' + x + '" cy="' + y + '" r="1.1" fill="' + GRIS + '"/>' : m === 'p' ? circP(x, y, s * .85) : m === 'e' ? estrella(x, y, s * .9, { punteado: true }) : ''; };
  // gran pentagrama. items: {x, cl: 'g' (sol, C4 = 0) | 'f' (fa, G2 = 0), i, a: [alturas] (acorde), m, n, n2, cn: 1 = rayita del DO central}
  const sist = (y0, items, o) => { o = o || {}; const s = o.s || 4, S = sistema(y0, s, 16, 178, o.cl), y1 = y0 + 6 * s, yF = st => y1 + 4 * s - st * s / 2; let g = S.svg;
    (o.barras || []).forEach(bx => { g += L(bx, y0, bx, y0 + 4 * s, .5) + L(bx, y1, bx, y1 + 4 * s, .5); });
    items.forEach(q => { const f = q.cl === 'f', hs = q.a || [q.i], m = q.m || 'k';
      hs.forEach(p => { const yy = f ? yF(p) : S.y(p); if (q.cn) g += adicional(q.x, S.yDO, s); g += q.a ? (m === 'k' || m === 't' ? cab(q.x, yy, s, { traza: m === 't' }) : nt(q.x, yy, s, m)) : nt(q.x, yy, s, m, q.tallo); });
      if (q.n) g += TX(q.x, y1 + 4 * s + 8, q.n, { s: 4.2 }); if (q.n2) g += TX(q.x, y1 + 4 * s + 13, q.n2, { s: 3.8, c: GRIS, w: 400 }); });
    return { svg: g, yF, yG: S.y, yDO: S.yDO }; };
  const HIM1 = [['MI', 2], ['MI', 2], ['FA', 3], ['SOL', 4], ['SOL', 4], ['FA', 3], ['MI', 2], ['RE', 1]], HIM2 = [['DO', 0], ['DO', 0], ['RE', 1], ['MI', 2], ['MI', 2], ['RE', 1], ['RE', 1]];
  const fm = (lista, ms, o) => fx(lista.map((q, k) => [q[0], q[1], { m: ms[k] }]), 'x', o); // cada nota con su modo
  const acs = (nombres, m, o) => { o = o || {}; const n = nombres.length, a = o.a || 56, b = o.b || (n < 5 ? 56 + (n - 1) * 36 : 186); return nombres.map((c, k) => ({ x: Math.round(n === 1 ? (a + b) / 2 : a + k * (b - a) / (n - 1)), a: ACORDE[c], m: Array.isArray(m) ? m[k] : m, n: o.sinN ? undefined : c })); };
  const rayas = (items, yy) => items.map(q => L(q.x - 6, yy, q.x + 6, yy, .4)).join('');
  const leer = (y0, lista, o) => { const it = fx(lista, 'k', Object.assign({ sinN: 1 }, o || {})); return ren(y0, it, (o && o.ren) || {}).svg + rayas(it, y0 + 27); }; // D: notas escritas, el niño escribe el nombre
  const leerAc = (y0, nombres, o) => { const it = acs(nombres, 'k', Object.assign({ sinN: 1 }, o || {})); return ren(y0, it, { clave: 'fa' }).svg + rayas(it, y0 + 28); };
  const unico = (t, y, x) => TX(x || 105, y, t, { s: 4.4, fam: SER, i: 1 });
  const nota3 = (t, y) => TX(105, y, t, { s: 3.8, c: GR, w: 400 });
  const verso = (y, t) => TX(105, y, t, { s: 3.8, fam: SER, i: 1, c: GRIS });
  // un acorde por frase: arriba el hueco del cifrado (o el calco en gris), abajo la frase
  const frasesC = (y, cifras, modos) => { const n = cifras.length, w = n === 3 ? 48 : 40, gp = 6, x0 = 105 - (n * w + (n - 1) * gp) / 2; let g = '';
    cifras.forEach((c, i) => { const x = x0 + i * (w + gp), m = modos[i]; g += caja(x, y + 22, w, 16) + TX(x + w / 2, y + 32, 'frase ' + (i + 1), { s: 4, c: GRIS, w: 400 }) + L(x + 6, y + 18, x + w - 6, y + 18, .35, GRIS, '1 1');
      g += m === 'x' ? punt(x + w / 2 - 13, y + 1, 26, 15) : m === 't' ? textoCalco(x + w / 2, y + 14, c, 11) : TX(x + w / 2, y + 14, c, { s: 9 }); }); return g; };
  const tresNom = (y, nombres) => nombres.map((n, k) => { const x = 18 + k * 62; return caja(x, y + 12, 52, 40) + TX(x + 26, y + 40, n, { s: 15 }); }).join('');
  const manoLado = (op, y) => mano(op, 'izq', 20, y + 12, 44, null, 3).svg + mano(op, 'der', 124, y + 12, 44, null, 3).svg;
  const caritas = (y, rotulos, cel) => rotulos.map((t, i) => { const n = rotulos.length, w = n === 3 ? 58 : 36, gp = n === 3 ? 4 : 5, x = 105 - (n * w + (n - 1) * gp) / 2 + i * (w + gp); return caja(x, y + 10, w, 52) + (cel ? caritaT(x + w / 2, y + 30, 13, i) : circP(x + w / 2, y + 30, 12)) + TX(x + w / 2, y + 56, t, { s: n === 3 ? 4.4 : 3.8, fam: SER, i: 1 }); }).join('');
  const caritasD = (y) => [0, 1, 2].map(i => { const x = 20 + i * 60; return caja(x, y + 10, 50, 50) + caritaT(x + 25, y + 35, 17, i); }).join('');
  const barca = (cx, y, s, tr) => { const c = tr ? GR : TINTA, a = ' fill="none" stroke="' + c + '" stroke-width="' + (tr ? 1.1 : .6) + '"' + (tr ? ' stroke-dasharray="1.6 1.2"' : '') + ' stroke-linejoin="round" stroke-linecap="round"';
    return '<path d="M' + (cx - s * .5) + ' ' + (y + s * .6) + 'H' + (cx + s * .5) + 'L' + (cx + s * .34) + ' ' + (y + s * .9) + 'H' + (cx - s * .34) + 'z"' + a + '/><path d="M' + cx + ' ' + (y + s * .6) + 'V' + y + 'M' + (cx + s * .04) + ' ' + (y + s * .04) + 'L' + (cx + s * .42) + ' ' + (y + s * .5) + 'H' + (cx + s * .04) + 'M' + (cx - s * .04) + ' ' + (y + s * .14) + 'L' + (cx - s * .34) + ' ' + (y + s * .5) + 'H' + (cx - s * .04) + '"' + a + '/>'; };
  const mar = (x, y, w) => onda(x, y, w) + onda(x + 6, y + 6, w - 12);
  const flechaT = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), c = 3.2; return L(x1, y1, x2, y2, 1.3, GR, '2.2 1.6') + L(x2, y2, x2 - c * Math.cos(a - .5), y2 - c * Math.sin(a - .5), 1.3, GR) + L(x2, y2, x2 - c * Math.cos(a + .5), y2 - c * Math.sin(a + .5), 1.3, GR); };
  // círculos con nombre que suben o bajan por pasos (offs = altura relativa): tr = flechas en gris para calcar · g = flechas negras discontinuas para seguir
  const pasos = (y, nombres, offs, tr) => { let g = ''; const n = nombres.length, dx = 36, x0 = 105 - (n - 1) * dx / 2;
    nombres.forEach((t, k) => { const cx = x0 + k * dx, cy = y + 46 - offs[k] * 12; g += cir(cx, cy, 5.4) + TX(cx, cy + 1.3, t, { s: 3.8 });
      if (k < n - 1) { const cy2 = y + 46 - offs[k + 1] * 12, a = Math.atan2(cy2 - cy, dx - 11); g += (tr === 'g' ? flechaG : flechaT)(cx + 6, cy + (cy2 - cy) * .12, cx + dx - 6, cy2 - (cy2 - cy) * .12); } }); return g; };
  const escalera = (y, nombres, modo) => { let g = ''; const n = nombres.length, w = 34;
    nombres.forEach((t, k) => { const x = 105 - n * w / 2 + k * w, yy = y + 8 + k * 9; g += '<rect x="' + x + '" y="' + yy + '" width="' + w + '" height="' + (44 - k * 9) + '" fill="none" stroke="' + (modo === 'c' ? GR : TINTA) + '" stroke-width=".6"' + (modo === 'c' ? ' stroke-dasharray="2 1.6"' : '') + '/>' + TX(x + w / 2, yy + 8, t, { s: 6 }); });
    return g; };
  const contorno = (x, y, offs, tr) => { const n = offs.length, w = 46, pts = offs.map((v, k) => [x + k * w / (n - 1), y - v * 4.5]);
    return '<path d="M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + '" fill="none" stroke="' + (tr ? GR : TINTA) + '" stroke-width="' + (tr ? 1.2 : .6) + '"' + (tr ? ' stroke-dasharray="1.8 1.3"' : '') + '/>' + pts.map(p => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2" fill="#fff" stroke="' + (tr ? GR : TINTA) + '" stroke-width=".7"/>').join(''); };
  const programa = (y, piezas, o) => { o = o || {}; let g = ''; piezas.forEach((t, k) => { const yy = y + 18 + k * 10.5; g += cir(24, yy - 1.6, 4, DEDO[0]) + TX(34, yy, t, { s: 6.4, a: 'start', fam: SER, i: 1 }); }); return g; };
  const firmaB = (x, y) => textoCalco(x, y, 'S.D.', 14) + punt(x + 14, y - 11, 14, 14) + TX(x + 21, y + 7, 'escribe la G.', { s: 3.2, c: GR, w: 400 });
  const cuentas = (xs, yy, txt, c) => xs.map((x, k) => TX(x, yy, txt[k], { s: 5, c: c || '#1d3a8a' })).join('');
  const barquillas = y => caja(20, y + 12, 170, 40);
  const figCaja = (y, figs) => figs.map((f, k) => { const x = 18 + k * 62; return caja(x, y + 10, 52, 36) + f(x + 26, y + 28); }).join('');
  const fNegra = (x, yy) => negra(x - 2, yy + 5, 7, { tallo: 17 }), fBlanca = (x, yy) => negra(x - 2, yy + 5, 7, { tallo: 17, hueca: 1 }), fRed = (x, yy) => redonda(x, yy, 9), fBp = (x, yy) => blPunt(x - 4, yy + 5, 7, { tallo: 17 });
  const redFig = (x, yy) => redonda(x, yy + 1.5, 6);
  const tarjetaM = (x, y, w, h, offs, rot) => caja(x, y, w, h) + contorno(x + 10, y + h - 10, offs, 0) + TX(x + w / 2, y + 7, rot, { s: 4.2, fam: SER, i: 1 });
  const barcoMar = y => barca(105, y + 14, 50, 0) + mar(30, y + 62, 150);
  const MOZ5 = MOZ, TEMA5 = TEMA.slice(0, 5), HAY5 = HAYDN.slice(0, 5);
  const golpes = (y, modo) => { let g = ''; const xs = [40, 105, 170]; xs.forEach((x, k) => { const c = modo === 'c' ? GR : TINTA, dd = modo === 'c' ? ' stroke-dasharray="1.6 1.2"' : '';
      g += TX(x, y + 13, k + 1, { s: 5, c: '#1d3a8a' }) + caja(x - 24, y + 18, 48, 36);
      if (k === 0) g += '<circle cx="' + x + '" cy="' + (y + 36) + '" r="7" fill="' + (modo === 'c' ? '#d9d5df' : TINTA) + '" stroke="' + c + '" stroke-width=".7"' + dd + '/>' + TX(x, y + 49, 'bum', { s: 4.2, fam: SER, i: 1 });
      else { [0, 1, 2].forEach(j => { g += '<circle cx="' + x + '" cy="' + (y + 44 - j * 8) + '" r="3.2" fill="' + (modo === 'c' ? '#d9d5df' : '#fff') + '" stroke="' + c + '" stroke-width=".7"' + dd + '/>'; }); g += TX(x, y + 51, 'chas', { s: 4.2, fam: SER, i: 1 }); } });
    return g; };

  const BM = {
    // =============== 31 · el bajo de Cristo me ama · acorde por frase A→ · cadencia D · melodía: copiar de la app ===============
    s31a: bk('1', 'Un acorde por frase', 'Escucha y escribe DO o SOL. Calca el primero.', 0, (op, y) => frasesC(y + 6, ['DO', 'DO', 'SOL', 'DO'], ['t', 'x', 'x', 'x']) + unico('La izquierda sostiene: un acorde por frase.', y + 54)),
    s31b: bk('2', 'La cadencia', 'Lee los acordes y escribe su nombre.', 1, (op, y) => leerAc(y + 14, ['DO', 'FA', 'SOL', 'DO'])),
    s31c: bk('3', 'La melodía de Cristo me ama', 'Copia de la app las cuatro primeras notas.', 0, (op, y) => ren(y + 22, []).svg + nota3('Mira la app: una nota, y la siguiente.', y + 56)),
    d31a: bk('1', 'Mi mano izquierda', 'Colorea la mano que sostiene.', 0, (op, y) => mano(op, 'izq', 82, y + 9, 54).svg + TX(160, y + 38, 'sostiene', { s: 6, fam: SER, i: 1 })),
    d31b: bk('2', 'Los tres colores', 'Rodea el FA.', 1, (op, y) => tresNom(y, ['DO', 'FA', 'SOL'])),
    d31c: bk('3', 'Dos acordes', 'Rodea el acorde de SOL.', 0, (op, y) => ren(y + 16, acs(['DO', 'SOL'], 'k', { a: 76, b: 140 }), { s: 6, clave: 'fa' }).svg),
    // =============== 32 · cantar y acompañar · FA en la canción A · cadencia C · una nota por frase: copiar ===============
    s32a: bk('1', 'DO, FA o SOL', 'Escribe el acorde de cada frase. Calca el FA.', 0, (op, y) => frasesC(y + 6, ['DO', 'FA', 'SOL', 'DO'], ['x', 't', 'x', 'x']) + unico('Mira a quien canta y toca con él.', y + 54)),
    s32b: bk('2', 'La cadencia', 'Dibuja los acordes: DO · FA · SOL · DO.', 1, (op, y) => ren(y + 20, acs(['DO', 'FA', 'SOL', 'DO'], 'x'), { clave: 'fa' }).svg),
    s32c: bk('3', 'Una nota por frase', 'Copia de la app la primera nota de cada frase.', 0, (op, y) => ren(y + 22, [], { barras: [70, 124] }).svg + [43, 97, 151].map((x, k) => TX(x, y + 56, 'frase ' + (k + 1), { s: 3.8, c: GR, w: 400 })).join('')),
    d32a: bk('1', 'Cada frase, un acorde', 'Colorea el acorde de cada frase.', 0, (op, y) => ['DO', 'FA', 'SOL'].map((t, k) => { const x = 18 + k * 62; return TX(x + 26, y + 18, 'frase ' + (k + 1), { s: 4.4, c: GRIS, w: 400 }) + caja(x, y + 24, 52, 24) + TX(x + 26, y + 41, t, { s: 12 }) + circP(x + 26, y + 58, 6); }).join('')),
    d32b: bk('2', 'La puerta', 'Sigue las flechas.', 1, (op, y) => tarjetas(y + 20, ['DO', 'FA', 'SOL', 'DO'], { flechas: 1 })),
    d32c: bk('3', 'Tres acordes', 'Rodea el acorde de FA.', 0, (op, y) => ren(y + 16, acs(['DO', 'FA', 'SOL'], 'k', { a: 55, b: 155 }), { s: 6, clave: 'fa' }).svg),
    // =============== 33 · servir con música · Salmo 100:2 · cifrado C · tres acordes desde el nombre C ===============
    s33a: bk('1', 'A quien acompaño', 'Dibuja a quien acompañas con tu música.', 0, (op, y) => punt(24, y + 12, 162, 42) + verso(y + 60, '«Servid a Jehová con alegría.» Salmo 100:2')),
    s33b: bk('2', 'El cifrado', 'Escribe DO, FA o SOL bajo cada compás.', 1, (op, y) => compases(y + 11, 4, { h: 20, s: 3, wh: 12 }) + unico('Bach te dice qué acorde va en cada compás.', y + 54)),
    s33c: bk('3', 'Los tres acordes', 'Dibuja DO · FA · SOL en el pentagrama grave.', 0, (op, y) => ren(y + 22, acs(['DO', 'FA', 'SOL'], 'x', { a: 60, b: 150 }), { clave: 'fa' }).svg),
    d33a: bk('1', 'A quien acompaño', 'Dibuja a quien acompañas.', 0, (op, y) => punt(30, y + 12, 150, 42) + verso(y + 60, '«Servid a Jehová con alegría.» Salmo 100:2')),
    d33b: bk('2', 'Teclado y nombre', 'Une teclado y nombre.', 1, (op, y) => unirCols(y, [[0, 2, 4], [3, 5, 7], [4, 6, 8]].map(ix => (x, yy) => teclado(x - 28, yy - 7, 56, 14, 9, {}) + marcasT(x - 28, 56, 9, ix, yy + 4.4, 1.3, 1)), [iNom('SOL'), iNom('DO'), iNom('FA')], { xl: 50, dl: 84, dr: 122, xr: 152, pto: 1 })),
    d33c: bk('3', 'Los tres acordes', 'Rodea el acorde de DO.', 0, (op, y) => ren(y + 16, acs(['FA', 'DO', 'SOL'], 'k', { a: 55, b: 155 }), { s: 6, clave: 'fa' }).svg),
    // =============== 34 · el coral · voces A · cadencia C · melodía y bajo: copiar ===============
    s34a: bk('1', 'Cuatro voces', 'Calca con el dedo la voz de arriba y píntala.', 0, (op, y) => ['arriba · melodía', 'voz 2', 'voz 3', 'abajo · bajo'].map((t, k) => { const yy = y + 12 + k * 13; return TX(24, yy + 1.5, t, { s: 3.8, a: 'start', c: GRIS, w: 400 }) + (k === 0 ? '<path d="M64 ' + yy + 'C84 ' + (yy - 5) + ' 94 ' + (yy + 4) + ' 118 ' + yy + 'S152 ' + (yy - 4) + ' 184 ' + yy + '" fill="none" stroke="' + GR + '" stroke-width="1.8" stroke-dasharray="2.2 1.6" stroke-linecap="round"/>' : L(64, yy, 184, yy, .5)); }).join('') + unico('Una música, cuatro voces a la vez.', y + 62)),
    s34b: bk('2', 'La cadencia', 'Dibuja los acordes: DO · FA · SOL · DO.', 1, (op, y) => ren(y + 20, acs(['DO', 'FA', 'SOL', 'DO'], 'x'), { clave: 'fa' }).svg),
    s34c: bk('3', 'Melodía y bajo', 'Copia de la app 3 notas arriba y 2 abajo, cada voz de un color.', 0, (op, y) => sist(y + 12, []).svg + circP(150, y + 58, 3) + TX(156, y + 59.4, 'melodía', { s: 3.8, a: 'start' }) + circP(30, y + 58, 3) + TX(36, y + 59.4, 'bajo', { s: 3.8, a: 'start' })),
    d34a: bk('1', 'Cuatro voces', 'Colorea la voz de arriba.', 0, (op, y) => [0, 1, 2, 3].map(k => { const yy = y + 14 + k * 13; return k === 0 ? '<path d="M30 ' + yy + 'C60 ' + (yy - 6) + ' 80 ' + (yy + 5) + ' 110 ' + yy + 'S160 ' + (yy - 5) + ' 180 ' + yy + '" fill="none" stroke="' + GR + '" stroke-width="2.4" stroke-dasharray="2.4 1.8" stroke-linecap="round"/>' : L(30, yy, 180, yy, .6); }).join('')),
    d34b: bk('2', 'En orden', 'Sigue las flechas.', 1, (op, y) => tarjetas(y + 20, ['DO', 'FA', 'SOL', 'DO'], { flechas: 1 })),
    d34c: bk('3', 'Arriba y abajo', 'Colorea arriba y abajo.', 0, (op, y) => sist(y + 12, [{ x: 100, cl: 'g', i: 4, m: 'p' }, { x: 100, cl: 'f', i: 3, m: 'p' }]).svg + TX(124, y + 20, 'arriba', { s: 4.4, a: 'start' }) + TX(124, y + 46, 'abajo', { s: 4.4, a: 'start' })),
    // =============== 35 · sin ayudas · caritas C · notas D · Haydn desde el nombre C ===============
    s35a: bk('1', 'Mi carita', 'Dibuja una carita para cada cosa.', 0, (op, y) => caritas(y, ['La cadencia', 'Cristo me ama', 'Los acordes'], 0)),
    s35b: bk('2', 'Sin ayuda: las notas', 'Lee y escribe el nombre de cada nota.', 1, (op, y) => leer(y + 20, [['MI', 2], ['DO', 0], ['SOL', 4], ['RE', 1], ['FA', 3]])),
    s35c: bk('3', 'Haydn sin ayuda', 'Dibuja el tema: DO DO MI MI SOL.', 1, (op, y) => ren(y + 24, fx(HAY5, 'x')).svg),
    d35a: bk('1', 'Mi carita', 'Colorea tu carita.', 0, (op, y) => caritasD(y)),
    d35b: bk('2', 'Sin ayuda: las notas', 'Rodea todos los DO.', 1, (op, y) => ren(y + 18, [['DO', 0], ['SOL', 4], ['DO', 0], ['MI', 2], ['RE', 1], ['DO', 0]].map(([n, i], k) => ({ x: 62 + k * 25, i, n, m: 'k' })), { s: 6 }).svg),
    d35c: bk('3', 'Dos acordes', 'Rodea el acorde de SOL.', 1, (op, y) => ren(y + 16, acs(['SOL', 'DO'], 'k', { a: 76, b: 140 }), { s: 6, clave: 'fa' }).svg),
    // =============== 36 · tercer concierto · firma B · autores C ===============
    s36a: bk('1', 'El programa', 'Numera el orden. Calca S.D. y escribe la G.', 0, (op, y) => programa(y, ['Estrellita', 'Martinillo', 'La sorpresa de Haydn', 'Cristo me ama (acompañada)']) + firmaB(126, y + 56) + TX(70, y + 57, 'firma:', { s: 4.4, a: 'end', c: GRIS })),
    s36b: bk('2', '¿De quién es?', 'Une cada música con quien la escribió.', 1, (op, y) => unirCols(y, [iPal('Estrellita', 8), iPal('Kyrie', 8), iPal('La sorpresa', 8)], [iPal('Bach', 8), iPal('Haydn', 8), iPal('Mozart', 8)])),
    s36c: bk('3', 'El tema de Mozart', 'Dibuja la frase: MI MI RE RE DO.', 1, (op, y) => ren(y + 24, fx(MOZ5, 'x', { a: 56, b: 186 })).svg),
    d36a: bk('1', 'Mi programa', 'Colorea la corona y la firma.', 0, (op, y) => '<rect x="46" y="' + (y + 9) + '" width="118" height="56" rx="3" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>' + corona(105, y + 13, 20) + estrella(105, y + 36, 10, { punteado: 1, g: .9 }) + textoColor(105, y + 58, 'S.D.G.', 15)),
    d36b: bk('2', 'Dibujo y notas', 'Une dibujo y notas.', 1, (op, y) => { const R = [y + 22, y + 37, y + 52]; return portadaCartas(R, (x, yy) => campana(x, yy - 5, 9), (x, yy) => golpe(x, yy, 5.5), (x, yy) => estrella(x, yy, 5.5, { punteado: 1 })) + miniMel(150, R[0] - 3, [2, 2, 1, 1, 0]) + miniMel(150, R[1] - 3, [0, 1, 2, 0]) + miniMel(150, R[2] - 3, [0, 0, 2, 2, 4, 4, 2]); }),
    d36c: bk('3', 'La frase de Mozart', 'Rodea el DO final.', 1, (op, y) => ren(y + 18, fx(MOZ5, 'k', { a: 62, b: 170 }), { s: 6 }).svg),
    // =============== 37 · la alegría de Beethoven · pasos (flechas) A · el Himno MI MI FA SOL desde el nombre C ===============
    s37a: bk('1', 'Sube por pasos', 'Calca las flechas: MI · MI · FA · SOL.', 0, (op, y) => pasos(y + 4, ['MI', 'MI', 'FA', 'SOL'], [0, 0, 1, 2], 'c') + unico('Cada nota es la vecina de la anterior.', y + 62)),
    s37b: bk('2', 'Haydn', 'Lee y escribe el nombre de cada nota.', 1, (op, y) => leer(y + 20, HAY5)),
    s37c: bk('3', 'El Himno en el pentagrama', 'Dibuja MI MI FA SOL. Luego, sube por sus pasos.', 0, (op, y) => ren(y + 24, fx(HIM1.slice(0, 4), 'x')).svg),
    d37a: bk('1', 'Sube por pasos', 'Sigue las flechas.', 0, (op, y) => pasos(y + 4, ['MI', 'MI', 'FA', 'SOL'], [0, 0, 1, 2], 'g')),
    d37b: bk('2', 'Haydn', 'Rodea el SOL.', 1, (op, y) => ren(y + 18, fx(HAY5, 'k', { a: 54, b: 170 }), { s: 6 }).svg),
    d37c: bk('3', 'El Himno', 'Colorea las cuatro notas.', 0, (op, y) => ren(y + 18, fx(HIM1.slice(0, 4), 't', { a: 62, b: 158 }), { s: 6 }).svg),
    // =============== 38 · frase 1 · escalera B · frase 1 (4 dadas, 4 con punto) ===============
    s38a: bk('1', 'La escalera que baja', 'Pinta los escalones: SOL · FA · MI · RE.', 0, (op, y) => escalera(y + 2, ['SOL', 'FA', 'MI', 'RE'], 'k') + unico('Los pasos seguidos suenan como una escalera.', y + 62)),
    s38b: bk('2', 'Sube y baja', 'Rodea el dibujo que baja.', 1, (op, y) => contornos(y, [{ p: [0, 2, 4], t: 'sube' }, { p: [4, 2, 0], t: 'baja' }, { p: [2, 2, 2], t: 'repite' }])),
    s38c: bk('3', 'Frase 1 del Himno', 'Las cuatro primeras están. Dibuja SOL FA MI RE sobre los puntos.', 0, (op, y) => ren(y + 24, fm(HIM1, ['k', 'k', 'k', 'k', 'v', 'v', 'v', 'v'], { a: 52, b: 186 })).svg),
    d38a: bk('1', 'La escalera', 'Colorea la escalera.', 0, (op, y) => escalera(y + 2, ['', '', '', ''], 'c')),
    d38b: bk('2', 'Sube y baja', 'Une los dos iguales.', 1, (op, y) => contornos(y, [{ p: [0, 2, 4] }, { p: [4, 2, 0] }, { p: [0, 2, 4] }], { big: 1 })),
    d38c: bk('3', 'Frase 1', 'Rodea las que bajan.', 0, (op, y) => ren(y + 18, fx(HIM1, 'k', { a: 52, b: 186 }), { s: 6 }).svg),
    // =============== 39 · frase 2 · pregunta y respuesta A · frase 1 C · frase 2 (dos dadas, cinco desde el nombre) C ===============
    s39a: bk('1', 'Pregunta y respuesta', 'Pinta la pregunta de un color y la respuesta de otro.', 0, (op, y) => [['pregunta', [2, 2, 3, 4, 3, 2]], ['respuesta', [0, 0, 1, 2, 2, 1]]].map(([t, o], k) => { const x = 18 + k * 90; return caja(x, y + 10, 84, 40) + miniMel(x + 42, y + 26, o) + TX(x + 42, y + 45, t, { s: 5, fam: SER, i: 1 }) + circP(x + 42, y + 58, 4); }).join('')),
    s39b: bk('2', 'Frase 1', 'Dibuja SOL FA MI RE. Las otras ya están.', 1, (op, y) => ren(y + 24, fm(HIM1, ['k', 'k', 'k', 'k', 'x', 'x', 'x', 'x'], { a: 52, b: 186 })).svg),
    s39c: bk('3', 'Frase 2 del Himno', 'Dibuja DO DO RE MI MI. Los dos RE están.', 0, (op, y) => ren(y + 24, fm(HIM2, ['x', 'x', 'x', 'x', 'x', 'k', 'k'], { a: 52, b: 186 })).svg),
    d39a: bk('1', 'Pregunta y respuesta', 'Colorea cada frase.', 0, (op, y) => [['pregunta', [2, 2, 3, 4, 3, 2]], ['respuesta', [0, 0, 1, 2, 2, 1]]].map(([t, o], k) => { const x = 18 + k * 90; return caja(x, y + 10, 84, 40) + miniMel(x + 42, y + 26, o) + circP(x + 42, y + 58, 6); }).join('')),
    d39b: bk('2', 'Frase 1', 'Rodea el SOL.', 1, (op, y) => ren(y + 18, fx(HIM1.slice(0, 5), 'k', { a: 54, b: 170 }), { s: 6 }).svg),
    d39c: bk('3', 'Baja a casa', 'Colorea los dos DO.', 0, (op, y) => ren(y + 18, fm(HIM2, ['t', 't', 'k', 'k', 'k', 'k', 'k'], { a: 52, b: 186, sinN: 1 }), { s: 6 }).svg),
    // =============== 40 · el tema completo · mismo tema, otro lugar A · frases D · DO y RE desde el nombre C ===============
    s40a: bk('1', 'Mismo tema, otro lugar', 'Calca la tarjeta de RE como la de DO.', 0, (op, y) => caja(18, y + 10, 84, 40) + caja(108, y + 10, 84, 40) + contorno(36, y + 38, [0, 0, 1, 2], 0) + contorno(126, y + 38, [0, 0, 1, 2], 1) + TX(60, y + 17, 'en DO', { s: 5, fam: SER, i: 1 }) + TX(150, y + 17, 'en RE', { s: 5, fam: SER, i: 1 }) + unico('La misma forma, en otro lugar.', y + 60)),
    s40b: bk('2', 'La frase 1', 'Lee y escribe el nombre de cada nota.', 1, (op, y) => leer(y + 20, HIM1.slice(0, 5))),
    s40c: bk('3', 'DO y RE, las casas', 'Dibuja la casa DO y la casa RE.', 0, (op, y) => ren(y + 26, [{ x: 70, i: 0, m: 'x', n: 'DO' }, { x: 140, i: 1, m: 'x', n: 'RE' }]).svg + casa(70, y + 12, 9) + casa(140, y + 12, 9) + verso(y + 65, '«Regocijaos en el Señor siempre.» Filipenses 4:4')),
    d40a: bk('1', 'Mismo dibujo', 'Une los dos iguales.', 0, (op, y) => caja(18, y + 10, 76, 40) + caja(116, y + 10, 76, 40) + contorno(30, y + 38, [0, 0, 1, 2], 0) + contorno(128, y + 38, [0, 0, 1, 2], 0) + pto(99, y + 30) + pto(111, y + 30) + L(101.6, y + 30, 108.4, y + 30, 1.1) + verso(y + 60, '«Regocijaos en el Señor siempre.» Filipenses 4:4')),
    d40b: bk('2', 'Pregunta y respuesta', 'Rodea la respuesta.', 1, (op, y) => [['pregunta', [2, 2, 3, 4, 3, 2]], ['respuesta', [0, 0, 1, 2, 2, 1]]].map(([t, o], k) => { const x = 18 + k * 90; return caja(x, y + 10, 84, 40) + miniMel(x + 42, y + 28, o); }).join('')),
    d40c: bk('3', 'Las casas', 'Colorea las casas.', 0, (op, y) => ren(y + 22, [{ x: 70, i: 0, m: 'p', n: 'DO' }, { x: 140, i: 1, m: 'p', n: 'RE' }], { s: 6 }).svg + casa(70, y + 11, 9) + casa(140, y + 11, 9)),
    // =============== 41 · clave de fa A · Himno D · DO y SOL graves desde el nombre C (clave en puntos B) ===============
    s41a: bk('1', 'La clave de fa', 'Calca la clave de fa, grande.', 0, (op, y) => ren(y + 14, [], { clave: 'fa', cl: 'traza', s: 7 }).svg + TX(105, y + 60, 'La clave de fa escribe las notas graves.', { s: 4.4, fam: SER, i: 1 })),
    s41b: bk('2', 'El Himno', 'Lee y escribe el nombre de cada nota.', 1, (op, y) => leer(y + 20, HIM1.slice(0, 5))),
    s41c: bk('3', 'DO y SOL graves', 'Une los puntos de la clave. Dibuja DO · SOL · DO.', 0, (op, y) => ren(y + 20, [{ x: 70, i: 3, m: 'x', n: 'DO' }, { x: 120, i: 7, m: 'x', n: 'SOL' }, { x: 170, i: 3, m: 'x', n: 'DO' }], { clave: 'fa', cl: 'puntos', s: 5 }).svg),
    d41a: bk('1', 'La clave de fa', 'Colorea la clave de fa.', 0, (op, y) => ren(y + 14, [], { clave: 'fa', cl: 'traza', s: 7 }).svg),
    d41b: bk('2', 'El Himno', 'Rodea el SOL.', 1, (op, y) => ren(y + 18, fx(HIM1.slice(0, 4), 'k', { a: 62, b: 158 }), { s: 6 }).svg),
    d41c: bk('3', 'DO y SOL graves', 'Rodea DO y SOL.', 0, (op, y) => ren(y + 18, [{ x: 80, i: 3, m: 'k', n: 'DO' }, { x: 140, i: 7, m: 'k', n: 'SOL' }], { s: 6, clave: 'fa' }).svg),
    // =============== 42 · la izquierda lee · RE MI graves A · clave en puntos B · DO y SOL D · cada mano su clave ===============
    s42a: bk('1', 'Mi izquierda lee', 'Dibuja DO. Calca RE y MI. Completa la clave.', 0, (op, y) => ren(y + 26, [{ x: 70, i: 3, m: 'x', n: 'DO' }, { x: 110, i: 4, m: 't', n: 'RE' }, { x: 150, i: 5, m: 't', n: 'MI' }], { clave: 'fa', cl: 'puntos' }).svg),
    s42b: bk('2', 'DO y SOL graves', 'Lee y escribe el nombre de cada nota.', 1, (op, y) => { const it = [3, 7, 3, 7].map((i, k) => ({ x: 60 + k * 34, i, m: 'k' })); return ren(y + 20, it, { clave: 'fa' }).svg + rayas(it, y + 47); }),
    s42c: bk('3', 'Cada mano, su clave', 'Une cada mano con su clave.', 0, (op, y) => unirCols(y, [iPal('izquierda', 8), iPal('derecha', 8)], [(x, yy) => miniClave(x, yy, 'g'), (x, yy) => miniClave(x, yy, 'f')], { xl: 44, xr: 152, dl: 80, dr: 122, pto: 1 })),
    d42a: bk('1', 'Mi mano izquierda', 'Colorea la mano.', 0, (op, y) => mano(op, 'izq', 62, y + 9, 54).svg + ren(y + 20, [], { clave: 'fa', s: 3, x0: 128, w: 60 }).svg),
    d42b: bk('2', 'La clave de fa', 'Rodea la clave de fa.', 1, (op, y) => [0, 1].map(k => caja(22 + k * 90, y + 14, 76, 40) + miniClave(60 + k * 90, y + 34, k ? 'f' : 'g')).join('')),
    d42c: bk('3', 'DO · RE · MI', 'Colorea RE y MI.', 0, (op, y) => ren(y + 18, [{ x: 70, i: 3, m: 'k', n: 'DO' }, { x: 110, i: 4, m: 't', n: 'RE' }, { x: 150, i: 5, m: 't', n: 'MI' }], { s: 6, clave: 'fa' }).svg),
    // =============== 43 · la redonda A · figuras C · redonda en el bajo (gris) ===============
    s43a: bk('1', 'La redonda', 'Calca la redonda y únela con su sonido.', 0, (op, y) => unirCols(y, [(x, yy) => redonda(x, yy + 1.5, 6, { traza: 1 }), iNegra(5)], [iPal('tan', 11), iPal('taaaan', 11)], { R: [y + 24, y + 46] }) + [0, 1, 2, 3].map(k => cir(22 + k * 12, y + 60, 3.6) + TX(22 + k * 12, y + 61.3, k + 1, { s: 3.4 })).join('') + TX(76, y + 61, '← cuenta: uno, dos, tres, cuatro', { s: 3.8, a: 'start', c: GRIS, w: 400 })),
    s43b: bk('2', 'Cuántos pulsos', 'Une cada figura con su sonido.', 1, (op, y) => unirCols(y, [iNegra(4), iBlanca(4), iTaca(3.4)], [iPal('taca'), iPal('taaan'), iPal('tan')], { R: [y + 20, y + 38, y + 58] })),
    s43c: bk('3', 'Redonda y Himno', 'Calca la redonda. Dibuja MI MI FA SOL.', 0, (op, y) => sist(y + 12, [{ x: 60, cl: 'f', i: 3, m: 'Rt', n: 'DO' }, { x: 60, cl: 'g', i: 2, m: 'x' }, { x: 84, cl: 'g', i: 2, m: 'x' }, { x: 108, cl: 'g', i: 3, m: 'x' }, { x: 132, cl: 'g', i: 4, m: 'x' }]).svg + TX(96, y + 58, 'MI · MI · FA · SOL', { s: 4.4 })),
    d43a: bk('1', 'La redonda', 'Colorea la redonda.', 0, (op, y) => redonda(105, y + 28, 18, { traza: 1 }) + [0, 1, 2, 3].map(k => circP(62 + k * 29, y + 60, 6)).join('')),
    d43b: bk('2', 'Corto y largo', 'Une nota y camino.', 1, (op, y) => corLar(y, [negraFig, blancaFig])),
    d43c: bk('3', 'La redonda y el Himno', 'Colorea la redonda.', 0, (op, y) => sist(y + 12, [{ x: 60, cl: 'f', i: 3, m: 'Rt' }, { x: 60, cl: 'g', i: 2, m: 'k' }, { x: 84, cl: 'g', i: 2, m: 'k' }, { x: 108, cl: 'g', i: 3, m: 'k' }, { x: 132, cl: 'g', i: 4, m: 'k' }]).svg),
    // =============== 44 · las manos juntas · redonda B (punto) · cifrado D ===============
    s44a: bk('1', 'Dos manos', 'Pinta la melodía de un color y la redonda de otro.', 0, (op, y) => sist(y + 12, [{ x: 56, cl: 'f', i: 3, m: 'R' }, { x: 124, cl: 'f', i: 3, m: 'R' }].concat(HIM1.map(([n, i], k) => ({ x: 56 + k * 18, cl: 'g', i, m: 'k' })))).svg + circP(140, y + 58, 3) + TX(146, y + 59.4, 'derecha', { s: 3.8, a: 'start' }) + circP(40, y + 58, 3) + TX(46, y + 59.4, 'izquierda', { s: 3.8, a: 'start' })),
    s44b: bk('2', 'Los acordes', 'Lee los acordes y escribe su nombre.', 1, (op, y) => leerAc(y + 14, ['SOL', 'DO', 'FA'], { a: 60, b: 150 })),
    s44c: bk('3', 'Una redonda en el bajo', 'Dibuja las dos redondas sobre los puntos.', 0, (op, y) => sist(y + 12, [{ x: 56, cl: 'f', i: 3, m: 'v', n: 'DO' }, { x: 128, cl: 'f', i: 3, m: 'v', n: 'DO' }].concat(HIM1.map(([n, i], k) => ({ x: 56 + k * 18, cl: 'g', i, m: 'k' })))).svg),
    d44a: bk('1', 'Cada mano', 'Colorea cada mano.', 0, (op, y) => mano(op, 'izq', 24, y + 9, 46, null, 3).svg + mano(op, 'der', 126, y + 9, 46, null, 3).svg + TX(47, y + 62, 'redonda', { s: 4.6 }) + TX(149, y + 62, 'melodía', { s: 4.6 })),
    d44b: bk('2', 'Los tres colores', 'Rodea el SOL.', 1, (op, y) => tresNom(y, ['FA', 'SOL', 'DO'])),
    d44c: bk('3', 'Dos manos', 'Rodea la redonda.', 0, (op, y) => sist(y + 12, [{ x: 60, cl: 'f', i: 3, m: 'R' }, { x: 60, cl: 'g', i: 2, m: 'k' }, { x: 84, cl: 'g', i: 2, m: 'k' }, { x: 108, cl: 'g', i: 3, m: 'k' }, { x: 132, cl: 'g', i: 4, m: 'k' }]).svg),
    // =============== 45 · DO central, el puente · puente A · clave de fa C · tres DO C ===============
    s45a: bk('1', 'El puente', 'Calca la rayita del DO central.', 0, (op, y) => { const S = sistema(y + 12, 4, 16, 130); return S.svg + L(100, S.yDO, 124, S.yDO, 1.3, GR, '2 1.4') + TX(132, S.yDO + 1.4, 'DO central', { s: 4.4, a: 'start' }) + TX(150, y + 18, 'clave de sol', { s: 3.8, a: 'start', c: GRIS, w: 400 }) + TX(150, y + 46, 'clave de fa', { s: 3.8, a: 'start', c: GRIS, w: 400 }) + unico('El DO central une las dos claves.', y + 63); }),
    s45b: bk('2', 'La clave de fa', 'Dibuja la clave de fa y una redonda en DO.', 1, (op, y) => ren(y + 22, [{ x: 100, i: 3, m: 'x', n: 'DO', n2: 'redonda' }], { clave: 'fa', cl: 'x' }).svg),
    s45c: bk('3', 'Tres DO', 'Dibuja el DO grave, el central y el agudo.', 0, (op, y) => sist(y + 12, [{ x: 62, cl: 'f', i: 3, m: 'x', n: 'DO grave' }, { x: 110, cl: 'g', i: 0, m: 'x', n: 'DO central', cn: 1 }, { x: 158, cl: 'g', i: 7, m: 'x', n: 'DO agudo' }]).svg),
    d45a: bk('1', 'El puente', 'Traza la rayita.', 0, (op, y) => { const S = sistema(y + 12, 4, 16, 160); return S.svg + L(94, S.yDO, 126, S.yDO, 1.6, GR, '2 1.4') + L(94, S.yDO - 1.2, 126, S.yDO - 1.2, .01); }),
    d45b: bk('2', 'La figura larga', 'Rodea la redonda.', 1, (op, y) => figCaja(y, [fNegra, fBlanca, fRed])),
    d45c: bk('3', 'Tres DO', 'Rodea el DO central.', 0, (op, y) => sist(y + 12, [{ x: 62, cl: 'f', i: 3, m: 'k' }, { x: 110, cl: 'g', i: 0, m: 'k', cn: 1 }, { x: 158, cl: 'g', i: 7, m: 'k' }]).svg),
    // =============== 46 · cantar el Himno · Salmo 98:4 · Himno D / C ===============
    s46a: bk('1', 'Mi palabra de alegría', 'Escribe una palabra que te alegre.', 0, (op, y) => caja(40, y + 12, 130, 28) + L(52, y + 33, 158, y + 33, .5, GRIS, '1 1') + estrella(54, y + 52, 4.4, { punteado: 1 }) + estrella(156, y + 52, 4.4, { punteado: 1 }) + verso(y + 60, '«Cantad alegres a Jehová, toda la tierra.» Salmo 98:4')),
    s46b: bk('2', 'La frase 2', 'Lee y escribe el nombre de cada nota.', 1, (op, y) => leer(y + 20, HIM2.slice(0, 5))),
    s46c: bk('3', 'El tema para cantar', 'Dibuja MI MI FA SOL SOL. Escribe tu palabra bajo ellas.', 0, (op, y) => { const it = fx(HIM1.slice(0, 5), 'x', { sinN: 1 }); return ren(y + 18, fx(HIM1.slice(0, 5), 'x')).svg + rayas(it, y + 53); }),
    d46a: bk('1', 'Algo que me alegra', 'Dibuja algo que te alegra.', 0, (op, y) => punt(30, y + 12, 150, 42) + verso(y + 62, '«Cantad alegres a Jehová, toda la tierra.» Salmo 98:4')),
    d46b: bk('2', 'Pregunta y respuesta', 'Rodea la pregunta.', 1, (op, y) => [['pregunta', [2, 2, 3, 4, 3, 2]], ['respuesta', [0, 0, 1, 2, 2, 1]]].map(([t, o], k) => { const x = 18 + k * 90; return caja(x, y + 10, 84, 40) + miniMel(x + 42, y + 28, o); }).join('')),
    d46c: bk('3', 'El tema', 'Rodea los SOL.', 0, (op, y) => ren(y + 18, fx(HIM1.slice(0, 7), 'k', { a: 52, b: 180, sinN: 0 }), { s: 6 }).svg),
    // =============== 47 · sin ayudas · las dos claves ===============
    s47a: bk('1', 'Mi carita', 'Dibuja una carita para cada cosa.', 0, (op, y) => caritas(y, ['El Himno', 'La clave de fa', 'La redonda'], 0)),
    s47b: bk('2', 'Las dos claves', 'Lee y escribe el nombre de cada nota.', 1, (op, y) => { const it = [{ x: 56, cl: 'g', i: 2 }, { x: 94, cl: 'g', i: 4 }, { x: 132, cl: 'f', i: 3 }, { x: 170, cl: 'f', i: 7 }]; return sist(y + 12, it).svg + it.map(q => L(q.x - 6, y + 55, q.x + 6, y + 55, .4)).join(''); }),
    s47c: bk('3', 'Sin ayuda', 'Dibuja MI MI FA arriba y DO · SOL abajo.', 1, (op, y) => sist(y + 12, [{ x: 54, cl: 'g', i: 2, m: 'x', n: 'MI' }, { x: 84, cl: 'g', i: 2, m: 'x', n: 'MI' }, { x: 114, cl: 'g', i: 3, m: 'x', n: 'FA' }, { x: 144, cl: 'f', i: 3, m: 'x', n: 'DO' }, { x: 174, cl: 'f', i: 7, m: 'x', n: 'SOL' }]).svg),
    d47a: bk('1', 'Mi carita', 'Colorea tu carita.', 0, (op, y) => caritasD(y)),
    d47b: bk('2', 'Las dos claves', 'Rodea las notas graves.', 1, (op, y) => sist(y + 12, [{ x: 56, cl: 'g', i: 2 }, { x: 94, cl: 'g', i: 4 }, { x: 132, cl: 'f', i: 3 }, { x: 170, cl: 'f', i: 7 }]).svg),
    d47c: bk('3', 'El Himno', 'Rodea el DO final.', 1, (op, y) => ren(y + 18, fx(HIM2, 'k', { a: 52, b: 186, sinN: 0 }), { s: 6 }).svg),
    // =============== 48 · cuarto concierto · firma C ===============
    s48a: bk('1', 'El programa', 'Numera el orden. Escribe la firma.', 0, (op, y) => programa(y, ['Himno de la alegría', 'La sorpresa de Haydn', 'Estrellita', 'Cristo me ama']) + punt(108, y + 50, 70, 14) + TX(143, y + 59.4, 'firma: Soli Deo Gloria', { s: 3.6, c: GR, w: 400 })),
    s48b: bk('2', '¿De quién es?', 'Une cada música con quien la escribió.', 1, (op, y) => unirCols(y, [iPal('Himno', 8), iPal('La sorpresa', 8), iPal('Estrellita', 8)], [iPal('Mozart', 8), iPal('Beethoven', 8), iPal('Haydn', 8)])),
    s48c: bk('3', 'La clave de fa', 'Lee la clave de fa y escribe el nombre de cada nota.', 1, (op, y) => { const it = [3, 4, 5, 6, 7].map((i, k) => ({ x: 62 + k * 28, i, m: 'k' })); return ren(y + 22, it, { clave: 'fa' }).svg + rayas(it, y + 51); }),
    d48a: bk('1', 'Mi programa', 'Colorea la corona y la firma.', 0, (op, y) => '<rect x="46" y="' + (y + 9) + '" width="118" height="56" rx="3" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>' + corona(105, y + 13, 20) + estrella(105, y + 36, 10, { punteado: 1, g: .9 }) + textoColor(105, y + 58, 'S.D.G.', 15)),
    d48b: bk('2', 'Dibujo y notas', 'Une dibujo y notas.', 1, (op, y) => { const R = [y + 22, y + 37, y + 52]; return portadaCartas(R, (x, yy) => estrella(x, yy, 5.5, { punteado: 1 }), (x, yy) => campana(x, yy - 5, 9), (x, yy) => golpe(x, yy, 5.5)) + miniMel(150, R[0] - 3, [0, 0, 2, 2, 4, 4, 2]) + miniMel(150, R[1] - 3, [2, 2, 1, 1, 0]) + miniMel(150, R[2] - 3, [0, 1, 2, 0]); }),
    d48c: bk('3', 'Las dos claves', 'Rodea la clave de fa.', 1, (op, y) => sist(y + 12, [{ x: 70, cl: 'g', i: 4 }, { x: 140, cl: 'f', i: 3 }]).svg),
    // =============== 49 · el balanceo de tres · barras A · pulsos C ===============
    s49a: bk('1', 'La barquita', 'Dibuja una barquita que se mece. Cuenta 1-2-3.', 0, (op, y) => punt(24, y + 12, 100, 42) + mar(132, y + 40, 50) + [0, 1, 2].map(k => TX(142 + k * 16, y + 28, k + 1, { s: 7, c: GR, fam: SER, i: 1 })).join('') + unico('Se mece: fuerte, suave, suave.', y + 62)),
    s49b: bk('2', 'Cuántos pulsos', 'Une cada figura con su número de pulsos.', 1, (op, y) => unirCols(y, [iNegra(5), iBlanca(5), (x, yy) => redonda(x, yy + 1.5, 6)], [iPal('4', 11), iPal('1', 11), iPal('2', 11)])),
    s49c: bk('3', 'Las barras de tres en tres', 'Calca las barras de compás cada tres notas.', 0, (op, y) => { const it = fx([['DO', 0], ['RE', 1], ['MI', 2], ['DO', 0], ['RE', 1], ['MI', 2]], 'k', { a: 50, b: 170, sinN: 1 }); return ren(y + 22, it, { barrasT: [110, 182] }).svg + cuentas(it.map(q => q.x), y + 55, ['1', '2', '3', '1', '2', '3']) + nota3('1 fuerte · 2 y 3 suaves', y + 63); }),
    d49a: bk('1', 'La barquita', 'Colorea la barquita.', 0, (op, y) => barca(105, y + 6, 54, 1) + mar(40, y + 58, 130)),
    d49b: bk('2', 'La figura larga', 'Rodea la redonda.', 1, (op, y) => figCaja(y, [fRed, fNegra, fBlanca])),
    d49c: bk('3', 'Tres en tres', 'Colorea las barras.', 0, (op, y) => { const it = fx([['DO', 0], ['RE', 1], ['MI', 2], ['DO', 0], ['RE', 1], ['MI', 2]], 'k', { a: 50, b: 170, sinN: 1 }); return ren(y + 18, it, { s: 6, barrasT: [110, 182] }).svg; }),
    // =============== 50 · contar 1-2-3 · pulsos B · barras B · figuras C ===============
    s50a: bk('1', 'Tic cuenta de tres', 'Escribe 1, 2, 3 en los otros dos compases.', 0, (op, y) => [0, 1, 2].map(c => { const x = 20 + c * 58; return caja(x, y + 10, 52, 22) + [0, 1, 2].map(k => negra(x + 9 + k * 17, y + 26, 3.4, { tallo: 9 }) + (c === 0 ? TX(x + 9 + k * 17, y + 41, k + 1, { s: 5.5, c: '#1d3a8a' }) : punt(x + 9 + k * 17 - 5, y + 35, 10, 8))).join(''); }).join('') + unico('Un compás de 3 repite el 1-2-3.', y + 58)),
    s50b: bk('2', 'Cuántos pulsos', 'Escribe cuántos pulsos dura cada figura.', 1, (op, y) => figCaja(y, [fNegra, fBlanca, fRed]) + [0, 1, 2].map(k => cir(44 + k * 62, y + 55, 4.4, DEDO[0])).join('')),
    s50c: bk('3', 'DO RE MI en tres', 'Dibuja DO RE MI en el 1.er compás. Completa las barras.', 0, (op, y) => { const it = [{ x: 50, i: 0, m: 'x', n: 'DO' }, { x: 74, i: 1, m: 'x', n: 'RE' }, { x: 98, i: 2, m: 'x', n: 'MI' }, { x: 126, i: 0, m: 'k' }, { x: 150, i: 1, m: 'k' }, { x: 174, i: 2, m: 'k' }]; return ren(y + 24, it, { barras: [112], barrasP: [186] }).svg + cuentas(it.map(q => q.x), y + 61, ['1', '2', '3', '1', '2', '3']); }),
    d50a: bk('1', 'Cuenta de tres', 'Colorea el 1, el 2 y el 3.', 0, (op, y) => [0, 1, 2].map(k => circP(50 + k * 55, y + 34, 15) + TX(50 + k * 55, y + 40, k + 1, { s: 15, fam: SER, i: 1, c: GR })).join('')),
    d50b: bk('2', 'La barquita', 'Rodea la barquita.', 1, (op, y) => caja(24, y + 12, 70, 44) + barca(59, y + 16, 40, 0) + caja(116, y + 12, 70, 44) + negra(151, y + 40, 6, { tallo: 17 })),
    d50c: bk('3', 'Tres en tres', 'Rodea el 1 de cada compás.', 0, (op, y) => { const it = fx([['DO', 0], ['RE', 1], ['MI', 2], ['DO', 0], ['RE', 1], ['MI', 2]], 'k', { a: 50, b: 170, sinN: 1 }); return ren(y + 18, it, { s: 6, barras: [110, 182] }).svg + cuentas(it.map(q => q.x), y + 61, ['1', '2', '3', '1', '2', '3'], TINTA); }),
    // =============== 51 · tres pulsos de una vez · blanca con puntillo A · cuenta C ===============
    s51a: bk('1', 'Blanca con puntillo', 'Calca la blanca con puntillo. Cuenta 1, 2, 3.', 0, (op, y) => blPunt(52, y + 36, 9, { traza: 1, tallo: 28 }) + [0, 1, 2].map(k => cir(96 + k * 22, y + 36, 5) + TX(96 + k * 22, y + 37.6, k + 1, { s: 4.6 })).join('') + TX(76, y + 58, 'taaa-aan: tres pulsos', { s: 4.6, fam: SER, i: 1 })),
    s51b: bk('2', 'Contar y barras', 'Escribe 1-2-3 bajo las notas. Dibuja las barras.', 1, (op, y) => { const it = fx([['DO', 0], ['RE', 1], ['MI', 2], ['DO', 0], ['RE', 1], ['MI', 2]], 'k', { a: 50, b: 170, sinN: 1 }); return ren(y + 22, it, {}).svg + rayas(it, y + 50) + nota3('1-2-3 · 1-2-3', y + 61); }),
    s51c: bk('3', 'Notas largas de tres', 'Calca las dos blancas con puntillo: DO y SOL.', 0, (op, y) => ren(y + 22, [{ x: 70, i: 3, m: 'bpt', n: 'DO', n2: 'tres pulsos' }, { x: 138, i: 7, m: 'bpt', n: 'SOL', n2: 'tres pulsos' }], { clave: 'fa', barras: [104, 172] }).svg),
    d51a: bk('1', 'Tres pulsos', 'Colorea la nota larga.', 0, (op, y) => blPunt(70, y + 40, 12, { traza: 1, tallo: 36 }) + [0, 1, 2].map(k => circP(116 + k * 22, y + 38, 8)).join('')),
    d51b: bk('2', 'Tres en tres', 'Rodea el 1 de cada compás.', 1, (op, y) => { const it = fx([['DO', 0], ['RE', 1], ['MI', 2], ['DO', 0], ['RE', 1], ['MI', 2]], 'k', { a: 50, b: 170, sinN: 1 }); return ren(y + 18, it, { s: 6, barras: [110, 182] }).svg + cuentas(it.map(q => q.x), y + 61, ['1', '2', '3', '1', '2', '3'], TINTA); }),
    d51c: bk('3', 'La nota larga', 'Colorea la nota larga.', 0, (op, y) => ren(y + 18, [{ x: 100, i: 3, m: 'bpt', n: 'DO' }], { s: 6, clave: 'fa' }).svg),
    // =============== 52 · el bajo de tres · bum-chas-chas A · barras C ===============
    s52a: bk('1', 'Bum · chas · chas', 'Calca los tres golpes del bajo.', 0, (op, y) => golpes(y + 2, 'c')),
    s52b: bk('2', 'Las barras', 'Dibuja las barras de compás.', 1, (op, y) => { const it = fx([['DO', 0], ['RE', 1], ['MI', 2], ['DO', 0], ['RE', 1], ['MI', 2]], 'k', { a: 50, b: 170, sinN: 1 }); return ren(y + 22, it, {}).svg + cuentas(it.map(q => q.x), y + 52, ['1', '2', '3', '1', '2', '3']) + nota3('Una barra cada tres tiempos', y + 62); }),
    s52c: bk('3', 'Las notas del bajo', 'Dibuja el DO grave y los dos acordes de DO.', 0, (op, y) => ren(y + 22, [{ x: 70, i: 3, m: 'x', n: 'bum', n2: 'DO' }, { x: 114, a: ACORDE.DO, m: 'x', n: 'chas', n2: 'DO · MI · SOL' }, { x: 158, a: ACORDE.DO, m: 'k', n: 'chas' }], { clave: 'fa' }).svg),
    d52a: bk('1', 'Tres golpes', 'Colorea los tres golpes.', 0, (op, y) => golpes(y + 2, 'c')),
    d52b: bk('2', 'La figura larga', 'Rodea la de tres pulsos.', 1, (op, y) => figCaja(y, [fNegra, fBp, fRed])),
    d52c: bk('3', 'DO y el acorde', 'Colorea el acorde.', 0, (op, y) => ren(y + 16, [{ x: 70, i: 3, m: 'k', n: 'bum' }, { x: 120, a: ACORDE.DO, m: 't', n: 'chas' }, { x: 160, a: ACORDE.DO, m: 'k', n: 'chas' }], { s: 6, clave: 'fa' }).svg),
    // =============== 53 · Sublime gracia · Efesios 2:8 · melodía: copiar ===============
    s53a: bk('1', 'Un barco', 'Dibuja el barco y el mar.', 0, (op, y) => punt(24, y + 12, 162, 42) + verso(y + 61, '«Por gracia sois salvos por medio de la fe.» Efesios 2:8')),
    s53b: bk('2', 'Cuántos pulsos', 'Cuenta y escribe cuántos pulsos dura cada compás.', 1, (op, y) => ['negra', 'bp', 'red'].map((t, k) => { const x = 18 + k * 62; return caja(x, y + 10, 52, 34) + (t === 'negra' ? [0, 1, 2].map(j => negra(x + 12 + j * 14, y + 34, 3.4, { tallo: 9 })).join('') : t === 'bp' ? blPunt(x + 24, y + 36, 5, { tallo: 14 }) : redonda(x + 26, y + 28, 7)) + cir(x + 26, y + 54, 4.4, DEDO[0]); }).join('')),
    s53c: bk('3', 'La primera frase', 'Copia de la app las notas de la primera frase.', 0, (op, y) => ren(y + 22, []).svg + nota3('Escucha, mira la app y copia.', y + 56)),
    d53a: bk('1', 'Un barco', 'Colorea el barco.', 0, (op, y) => barca(105, y + 2, 48, 1) + mar(40, y + 48, 130) + verso(y + 64, '«Por gracia sois salvos.» Efesios 2:8')),
    d53b: bk('2', 'Cuenta de tres', 'Rodea el 3.', 1, (op, y) => [1, 2, 3].map((n, k) => caja(24 + k * 58, y + 14, 48, 36) + TX(48 + k * 58, y + 42, n, { s: 22, fam: SER, i: 1 })).join('')),
    d53c: bk('3', 'La nota larga', 'Rodea la de tres pulsos.', 0, (op, y) => ren(y + 18, [{ x: 54, i: 3, m: 'k' }, { x: 105, i: 3, m: 'bp' }, { x: 156, i: 3, m: 'R' }], { s: 6, clave: 'fa' }).svg),
    // =============== 54 · frase 2 · frases como cuento ===============
    s54a: bk('1', 'Las frases, como un cuento', 'Escribe 1 y 2 en el orden en que suenan.', 0, (op, y) => [['frase', [0, 1, 2, 1]], ['frase', [2, 3, 2, 0]]].map(([t, o], k) => { const x = 20 + k * 90; return caja(x, y + 10, 80, 38) + miniMel(x + 40, y + 20, o) + cir(x + 40, y + 58, 4.6, DEDO[0]); }).join('')),
    s54b: bk('2', 'Notas largas', 'Dibuja DO, FA y SOL con tres pulsos.', 1, (op, y) => ren(y + 22, [{ x: 60, i: 3, m: 'x', n: 'DO', n2: 'tres pulsos' }, { x: 110, i: 6, m: 'x', n: 'FA', n2: 'tres pulsos' }, { x: 160, i: 7, m: 'x', n: 'SOL', n2: 'tres pulsos' }], { clave: 'fa' }).svg),
    s54c: bk('3', 'La frase 2', 'Copia de la app las notas de la frase 2.', 0, (op, y) => ren(y + 22, []).svg + nota3('Después de la frase 1, la melodía sigue.', y + 56)),
    d54a: bk('1', 'Dos frases', 'Une las dos frases.', 0, (op, y) => [[18, [0, 1, 2, 1]], [116, [2, 3, 2, 0]]].map(([x, o]) => caja(x, y + 10, 76, 38) + miniMel(x + 38, y + 20, o)).join('') + pto(99, y + 30) + pto(111, y + 30) + L(101.6, y + 30, 108.4, y + 30, 1.1)),
    d54b: bk('2', 'Tres golpes', 'Rodea el golpe 1.', 1, (op, y) => golpes(y + 2, 'k')),
    d54c: bk('3', 'La nota larga', 'Rodea la de tres.', 0, (op, y) => ren(y + 18, [{ x: 70, i: 3, m: 'k' }, { x: 130, i: 7, m: 'bp' }], { s: 6, clave: 'fa' }).svg),
    // =============== 55 · completa ===============
    s55a: bk('1', 'Mi programa', 'Dibuja el programa de tu concierto.', 0, (op, y) => caja(40, y + 8, 130, 54) + TX(105, y + 18, 'Mi concierto', { s: 8, fam: SER, i: 1 }) + punt(52, y + 22, 106, 26) + textoCalco(105, y + 58, 'S.D.G.', 9)),
    s55b: bk('2', 'El bajo de tres', 'Escribe bum o chas bajo cada golpe.', 1, (op, y) => [0, 1, 2, 3, 4, 5].map(k => { const x = 20 + k * 28; return caja(x, y + 12, 24, 30) + (k % 3 === 0 ? '<circle cx="' + (x + 12) + '" cy="' + (y + 28) + '" r="5" fill="' + TINTA + '"/>' : [0, 1, 2].map(j => '<circle cx="' + (x + 12) + '" cy="' + (y + 34 - j * 6) + '" r="2.4" fill="#fff" stroke="' + TINTA + '" stroke-width=".6"/>').join('')) + L(x + 3, y + 53, x + 21, y + 53, .4); }).join('')),
    s55c: bk('3', 'Sublime gracia', 'Copia de la app las cinco primeras notas.', 0, (op, y) => ren(y + 22, []).svg + nota3('Cantar y tocar: la melodía entera.', y + 56)),
    d55a: bk('1', 'Mi programa', 'Colorea el programa.', 0, (op, y) => caja(46, y + 8, 118, 54) + corona(105, y + 12, 20) + estrella(105, y + 36, 10, { punteado: 1, g: .9 }) + textoColor(105, y + 58, 'S.D.G.', 14)),
    d55b: bk('2', 'El bajo de tres', 'Rodea el golpe 1.', 1, (op, y) => golpes(y + 2, 'k')),
    d55c: bk('3', 'Las notas largas', 'Rodea la de tres.', 0, (op, y) => ren(y + 18, [{ x: 54, i: 3, m: 'R' }, { x: 105, i: 3, m: 'k' }, { x: 156, i: 3, m: 'bp' }], { s: 6, clave: 'fa' }).svg),
    // =============== 56 · melodía y bajo · bajo de tres B ===============
    s56a: bk('1', 'Dos manos, un vals', 'Pinta la derecha de un color y la izquierda de otro.', 0, (op, y) => manoLado(op, y) + TX(42, y + 62, 'bajo', { s: 4.6 }) + TX(146, y + 62, 'melodía', { s: 4.6 })),
    s56b: bk('2', 'Cuenta de tres', 'Escribe los pulsos de cada figura: 1, 2 o 3.', 1, (op, y) => figCaja(y, [fBp, fBlanca, fNegra]) + [0, 1, 2].map(k => cir(44 + k * 62, y + 55, 4.4, DEDO[0])).join('')),
    s56c: bk('3', 'El bajo de tres', 'Dibuja el DO sobre su punto y los dos acordes.', 0, (op, y) => ren(y + 22, [{ x: 70, i: 3, m: 'v', n: 'bum', n2: 'DO' }, { x: 114, a: ACORDE.DO, m: 'v', n: 'chas', n2: 'DO · MI · SOL' }, { x: 158, a: ACORDE.DO, m: 'v', n: 'chas' }], { clave: 'fa' }).svg),
    d56a: bk('1', 'Mis dos manos', 'Colorea las manos.', 0, (op, y) => manoLado(op, y) + TX(42, y + 62, 'bajo', { s: 4.6 }) + TX(146, y + 62, 'melodía', { s: 4.6 })),
    d56b: bk('2', 'Cuenta de tres', 'Rodea el 3.', 1, (op, y) => [3, 1, 2].map((n, k) => caja(24 + k * 58, y + 14, 48, 36) + TX(48 + k * 58, y + 42, n, { s: 22, fam: SER, i: 1 })).join('')),
    d56c: bk('3', 'El bajo de tres', 'Rodea el acorde.', 0, (op, y) => ren(y + 16, [{ x: 70, i: 3, m: 'k', n: 'bum' }, { x: 120, a: ACORDE.DO, m: 'k', n: 'chas' }, { x: 160, a: ACORDE.DO, m: 'k', n: 'chas' }], { s: 6, clave: 'fa' }).svg),
    // =============== 57 · el minueto de Mozart ===============
    s57a: bk('1', 'Mozart, a los cinco años', 'Dibuja a Mozart niño tocando.', 0, (op, y) => punt(24, y + 12, 162, 46) + TX(105, y + 64, 'su primer minueto, K. 1', { s: 4.4, fam: SER, i: 1 })),
    s57b: bk('2', 'Las barras', 'Dibuja las barras de compás.', 1, (op, y) => { const it = fx([['MI', 2], ['FA', 3], ['SOL', 4], ['MI', 2], ['FA', 3], ['SOL', 4]], 'k', { a: 50, b: 170, sinN: 1 }); return ren(y + 22, it, {}).svg + cuentas(it.map(q => q.x), y + 52, ['1', '2', '3', '1', '2', '3']); }),
    s57c: bk('3', 'Notas del minueto', 'Copia de la app las notas del primer compás.', 0, (op, y) => ren(y + 22, []).svg + nota3('Un compás: tres tiempos.', y + 56)),
    d57a: bk('1', 'Un baile antiguo', 'Colorea el minueto.', 0, (op, y) => [0, 1, 2].map(k => circP(50 + k * 55, y + 34, 15) + TX(50 + k * 55, y + 40, k + 1, { s: 15, fam: SER, i: 1, c: GR })).join('')),
    d57b: bk('2', 'La barquita', 'Rodea la barquita.', 1, (op, y) => caja(24, y + 12, 70, 44) + negra(59, y + 40, 6, { tallo: 17 }) + caja(116, y + 12, 70, 44) + barca(151, y + 16, 40, 0)),
    d57c: bk('3', 'Tres en tres', 'Rodea el 1 de cada compás.', 0, (op, y) => { const it = fx([['MI', 2], ['FA', 3], ['SOL', 4], ['MI', 2], ['FA', 3], ['SOL', 4]], 'k', { a: 50, b: 170, sinN: 1 }); return ren(y + 18, it, { s: 6, barras: [110, 182] }).svg + cuentas(it.map(q => q.x), y + 61, ['1', '2', '3', '1', '2', '3'], TINTA); }),
    // =============== 58 · todo junto · bajo C ===============
    s58a: bk('1', 'Mi carita', 'Dibuja una carita para cada cosa.', 0, (op, y) => caritas(y, ['Bajo de tres', 'Sublime gracia', 'El minueto'], 0)),
    s58b: bk('2', 'Sin ayuda: las notas', 'Lee y escribe el nombre de cada nota.', 1, (op, y) => leer(y + 20, [['MI', 2], ['SOL', 4], ['DO', 0], ['RE', 1], ['FA', 3]])),
    s58c: bk('3', 'El bajo de tres', 'Dibuja el DO grave y los dos acordes de DO.', 1, (op, y) => ren(y + 22, [{ x: 70, i: 3, m: 'x', n: 'bum' }, { x: 114, a: ACORDE.DO, m: 'x', n: 'chas' }, { x: 158, a: ACORDE.DO, m: 'x', n: 'chas' }], { clave: 'fa' }).svg),
    d58a: bk('1', 'Mi carita', 'Colorea tu carita.', 0, (op, y) => caritasD(y)),
    d58b: bk('2', 'El bajo de tres', 'Rodea el golpe 1.', 1, (op, y) => golpes(y + 2, 'k')),
    d58c: bk('3', 'Tres golpes', 'Rodea el acorde de DO.', 1, (op, y) => ren(y + 16, acs(['FA', 'DO', 'SOL'], 'k', { a: 55, b: 155 }), { s: 6, clave: 'fa' }).svg),
    // =============== 59 · ensayo con Bach · Salmo 150:4 ===============
    s59a: bk('1', 'El cartel dorado', 'Dibuja el cartel de tu concierto.', 0, (op, y) => caja(36, y + 8, 138, 48) + corona(105, y + 11, 22) + TX(105, y + 28, 'Concierto', { s: 8, fam: SER, i: 1 }) + punt(50, y + 32, 110, 20) + verso(y + 64, '«Alabadle con cuerdas y flautas.» Salmo 150:4')),
    s59b: bk('2', 'El programa', 'Numera el orden en que tocarás.', 1, (op, y) => programa(y, ['Sublime gracia con bajo', 'El minueto K. 1', 'El Himno de la alegría'])),
    s59c: bk('3', 'El Himno', 'Dibuja MI MI FA SOL SOL.', 1, (op, y) => ren(y + 24, fx(HIM1.slice(0, 5), 'x')).svg),
    d59a: bk('1', 'El cartel dorado', 'Colorea el cartel.', 0, (op, y) => caja(46, y + 8, 118, 48) + corona(105, y + 12, 22) + estrella(105, y + 36, 10, { punteado: 1, g: .9 }) + verso(y + 64, '«Alabadle con cuerdas y flautas.» Salmo 150:4')),
    d59b: bk('2', 'El programa', 'Une dibujo y notas.', 1, (op, y) => { const R = [y + 22, y + 37, y + 52]; return portadaCartas(R, (x, yy) => barca(x, yy - 7, 12, 0), (x, yy) => estrella(x, yy, 5.5, { punteado: 1 }), (x, yy) => campana(x, yy - 5, 9)) + miniMel(150, R[0] - 3, [0, 1, 2, 2, 1]) + miniMel(150, R[1] - 3, [2, 2, 3, 4, 4, 3, 2]) + miniMel(150, R[2] - 3, [2, 3, 4, 2]); }),
    d59c: bk('3', 'El Himno', 'Rodea el SOL.', 1, (op, y) => ren(y + 18, fx(HIM1.slice(0, 5), 'k', { a: 54, b: 170 }), { s: 6 }).svg),
    // =============== 60 · concierto para Dios en privado · Mateo 6:6 · firma C ===============
    s60a: bk('1', 'La portada del concierto', 'Dibuja la portada y escribe la firma.', 0, (op, y) => caja(36, y + 6, 138, 52) + TX(105, y + 15, 'Mi concierto para Dios', { s: 7.4, fam: SER, i: 1 }) + punt(50, y + 19, 110, 18) + TX(70, y + 50, 'firma:', { s: 4.4, a: 'end', c: GRIS }) + punt(74, y + 41, 42, 13) + TX(122, y + 49, 'Soli Deo Gloria', { s: 3.6, c: GR, w: 400, a: 'start' }) + verso(y + 65, '«Cerrada la puerta, ora a tu Padre.» Mateo 6:6')),
    s60b: bk('2', '¿De quién es?', 'Une cada música con quien la escribió.', 1, (op, y) => unirCols(y, [iPal('El Himno', 8), iPal('El minueto K. 1', 8), iPal('Kyrie', 8)], [iPal('Bach', 8), iPal('Beethoven', 8), iPal('Mozart', 8)])),
    s60c: bk('3', 'El tema del concierto', 'Dibuja DO DO RE MI MI: la frase 2 del Himno.', 1, (op, y) => ren(y + 24, fx(HIM2.slice(0, 5), 'x', { a: 56, b: 186 })).svg),
    d60a: bk('1', 'La portada', 'Colorea la portada.', 0, (op, y) => caja(46, y + 8, 118, 50) + corona(105, y + 11, 22) + estrella(105, y + 31, 9, { punteado: 1, g: .9 }) + textoColor(105, y + 53, 'S.D.G.', 13) + verso(y + 65, '«Cerrada la puerta, ora a tu Padre.» Mateo 6:6')),
    d60b: bk('2', 'Dibujo y notas', 'Une dibujo y notas.', 1, (op, y) => { const R = [y + 22, y + 37, y + 52]; return portadaCartas(R, (x, yy) => barca(x, yy - 7, 12, 0), (x, yy) => estrella(x, yy, 5.5, { punteado: 1 }), (x, yy) => campana(x, yy - 5, 9)) + miniMel(150, R[0] - 3, [0, 1, 2, 2, 1]) + miniMel(150, R[1] - 3, [2, 2, 3, 4, 4, 3, 2]) + miniMel(150, R[2] - 3, [2, 3, 4, 2]); }),
    d60c: bk('3', 'El Himno', 'Rodea el DO.', 1, (op, y) => ren(y + 18, fx(HIM2.slice(0, 5), 'k', { a: 54, b: 170 }), { s: 6 }).svg),
  };
  // la miniatura de un pentagrama con su clave (para unir cada mano con su clave)
  function miniClave(x, yy, k) { const s = 2.6, y0 = yy - 2 * s; let g = ''; for (let i = 0; i < 5; i++) g += L(x - 20, y0 + i * s, x + 20, y0 + i * s, .35); return g + (k === 'f' ? claveFa(x - 16, y0, s) : '<g transform="translate(' + (x - 12) + ' ' + (y0 + 2.9 * s) + ')" fill="none" stroke="' + TINTA + '" stroke-width=".4" stroke-linecap="round" stroke-linejoin="round"><path d="M.2 6.5L.2-6.9C.2-11 3.9-11 3.5-7.3C3.1-3.8-3.9-2.8-3.5 1.6C-3.1 4.7 1.9 4.8 2.4 1.2C3-2.5-1.2-3.3-1.4.4M.2 6.5C.2 9 -2.4 9.4-2.4 7.2"/></g>'); }
  Object.assign(B2, BM);
  Object.assign(B2, BN);
  Object.assign(B2, BD, BR);
  const GUIAS = {
    'sarah-l1': { nino: 'Sarah', leccion: 'Lección 1', tab: 'S1', cara: 'sarah', bloques: ['u1', 'u2', 'u3'] },
    'david-preludio': { nino: 'David', leccion: 'Preludio', tab: 'Pre', cara: 'david', bloques: ['estrellas', 'doRe', 'palmas'] },
    'sarah-l2': { nino: 'Sarah', leccion: 'Lección 2', tab: 'S2', cara: 'sarah', bloques: ['figuras', 'cincoDedos', 'blanca'] },
    'sarah-l3': { nino: 'Sarah', leccion: 'Lección 3', tab: 'S3', cara: 'sarah', bloques: ['l3a', 'rTanTaan', 'l3c'] },
    'sarah-l4': { nino: 'Sarah', leccion: 'Lección 4', tab: 'S4', cara: 'sarah', bloques: ['l4a', 'rCalcaMiMi', 'l4c'] },
    'sarah-l5': { nino: 'Sarah', leccion: 'Lección 5', tab: 'S5', cara: 'sarah', bloques: ['l5a', 'rPunosS', 'l5c'] },
    'sarah-l6': { nino: 'Sarah', leccion: 'Lección 6', tab: 'S6', cara: 'sarah', bloques: ['l6a', 'rDedosTema', 'l6c'] },
    'sarah-l7': { nino: 'Sarah', leccion: 'Lección 7', tab: 'S7', cara: 'sarah', bloques: ['l7a', 'rRodeaDO', 'l7c'] },
    'sarah-l8': { nino: 'Sarah', leccion: 'Lección 8', tab: 'S8', cara: 'sarah', bloques: ['l8a', 'l8b', 'rFraseA'] },
    'sarah-l9': { nino: 'Sarah', leccion: 'Lección 9', tab: 'S9', cara: 'sarah', bloques: ['l9a', 'l9b', 'rDedosA'] },
    'sarah-l10': { nino: 'Sarah', leccion: 'Lección 10', tab: 'S10', cara: 'sarah', bloques: ['l10a', 'rFraseB', 'l10c'] },
    'sarah-l11': { nino: 'Sarah', leccion: 'Lección 11', tab: 'S11', cara: 'sarah', bloques: ['l11a', 'l11b', 'l11c'] },
    'sarah-l12': { nino: 'Sarah', leccion: 'Lección 12', tab: 'S12', cara: 'sarah', bloques: ['l12a', 'l12b', 'l12c'] },
    'david-pre1': { nino: 'David', leccion: 'Preludio 1', tab: 'Pre 1', cara: 'david', bloques: ['pc1a', 'pc1b', 'pc1c'] },
    'david-preludio-2': { nino: 'David', leccion: 'Preludio 2', tab: 'Pre 2', cara: 'david', bloques: ['p2a', 'rpEstrellas', 'p2c'] },
    'david-preludio-3': { nino: 'David', leccion: 'Preludio 3', tab: 'Pre 3', cara: 'david', bloques: ['p3a', 'rpTresTeclas', 'p3c'] },
    'david-preludio-4': { nino: 'David', leccion: 'Preludio 4', tab: 'Pre 4', cara: 'david', bloques: ['p4a', 'rpCortoLargo', 'p4c'] },
    'david-preludio-5': { nino: 'David', leccion: 'Preludio 5', tab: 'Pre 5', cara: 'david', bloques: ['p5a', 'rpGraves', 'p5c'] },
    'david-preludio-6': { nino: 'David', leccion: 'Preludio 6', tab: 'Pre 6', cara: 'david', bloques: ['p6a', 'rpPunos', 'p6c'] },
    'david-preludio-7': { nino: 'David', leccion: 'Preludio 7', tab: 'Pre 7', cara: 'david', bloques: ['p7a', 'rpCincoTeclas', 'p7c'] },
    'david-preludio-8': { nino: 'David', leccion: 'Preludio 8', tab: 'Pre 8', cara: 'david', bloques: ['p8a', 'rpPasito', 'p8c'] },
    'david-l1': { nino: 'David', leccion: 'Lección 1', tab: 'D1', cara: 'david', bloques: ['u1', 'u2', 'u3'] },
    'david-l2': { nino: 'David', leccion: 'Lección 2', tab: 'D2', cara: 'david', bloques: ['d2a', 'rdDoReMi', 'd2c'] },
    'david-l3': { nino: 'David', leccion: 'Lección 3', tab: 'D3', cara: 'david', bloques: ['d3a', 'rdCortoLargo', 'd3c'] },
    'david-l4': { nino: 'David', leccion: 'Lección 4', tab: 'D4', cara: 'david', bloques: ['d4a', 'rdPunos', 'd4c'] },
    'david-l5': { nino: 'David', leccion: 'Lección 5', tab: 'D5', cara: 'david', bloques: ['d5a', 'rdTema', 'd5c'] },
    'david-l6': { nino: 'David', leccion: 'Lección 6', tab: 'D6', cara: 'david', bloques: ['d6a', 'rdGraveAgudo', 'd6c'] },
    'david-l7': { nino: 'David', leccion: 'Lección 7', tab: 'D7', cara: 'david', bloques: ['d7a', 'rdSalto', 'd7c'] },
    'david-l8': { nino: 'David', leccion: 'Lección 8', tab: 'D8', cara: 'david', bloques: ['d8a', 'd8b', 'rdFraseA'] },
    'david-l9': { nino: 'David', leccion: 'Lección 9', tab: 'D9', cara: 'david', bloques: ['d9a', 'rdOrdenar', 'd9c'] },
    'david-l10': { nino: 'David', leccion: 'Lección 10', tab: 'D10', cara: 'david', bloques: ['d10a', 'rdIguales', 'd10c'] },
    'david-l11': { nino: 'David', leccion: 'Lección 11', tab: 'D11', cara: 'david', bloques: ['d11a', 'd11b', 'd11c'] },
    'david-l12': { nino: 'David', leccion: 'Lección 12', tab: 'D12', cara: 'david', bloques: ['d12a', 'd12b', 'd12c'] },
  };
  // lecciones 13 a 30: tres bloques por hoja (nuevo · repaso · pentagrama, según el guion de cada clase)
  for (let n = 13; n <= 30; n++) {
    GUIAS['sarah-l' + n] = { nino: 'Sarah', leccion: 'Lección ' + n, tab: 'S' + n, cara: 'sarah', bloques: n === 19 ? ['manos', 's19b', 's19c'] : ['a', 'b', 'c'].map(k => 's' + n + k) };
    GUIAS['david-l' + n] = { nino: 'David', leccion: 'Lección ' + n, tab: 'D' + n, cara: 'david', bloques: ['a', 'b', 'c'].map(k => 'd' + n + k) };
  }
  // lecciones 31 a 60: tres bloques por hoja (nuevo · repaso · pentagrama)
  for (let n = 31; n <= 60; n++) {
    GUIAS['sarah-l' + n] = { nino: 'Sarah', leccion: 'Lección ' + n, tab: 'S' + n, cara: 'sarah', bloques: ['a', 'b', 'c'].map(k => 's' + n + k) };
    GUIAS['david-l' + n] = { nino: 'David', leccion: 'Lección ' + n, tab: 'D' + n, cara: 'david', bloques: ['a', 'b', 'c'].map(k => 'd' + n + k) };
  }
  const ORDEN = [].concat(Array.from({ length: 60 }, (_, k) => 'sarah-l' + (k + 1)), ['david-preludio', 'david-pre1'], [2, 3, 4, 5, 6, 7, 8].map(k => 'david-preludio-' + k), Array.from({ length: 60 }, (_, k) => 'david-l' + (k + 1)));
  const CARAS = { sarah: [634, 653], david: [517, 649] }; // px de clase/arte/cara-<id>-color.png
  const BLOQUES = { manos: (op, y) => bloqueManos(op, y), negra: (op, y) => bloqueNegra(y), teclado: (op, y) => bloqueTeclado(y, op.nino), estrellas: (op, y) => bloqueEstrellas(y), doRe: (op, y) => bloqueDoRe(y), palmas: (op, y) => bloquePalmas(y), figuras: (op, y) => bloqueFiguras(y), cincoDedos: (op, y) => { BASE = op.base; return bloqueCincoDedos(y); }, blanca: (op, y) => bloqueBlanca(y) };
  Object.assign(BLOQUES, B2);
  [0, 1, 2].forEach(i => { BLOQUES['u' + (i + 1)] = (op, y) => H11.BL[i]({ a: op.base }, y - 9); });
  const MARCOS = [[44, 78], [128, 76], [210, 72]]; // [arriba, alto] de cada bloque (mm); 6 mm entre ellos
  // la hoja entera (210 × 297 mm)
  const hoja = (id, op) => {
    const G = GUIAS[id]; op = Object.assign({ base: 'arte/', nino: G.nino }, op || {});
    let g = '<rect x="0" y="0" width="210" height="297" fill="#fff"/>';
    // encabezado: sello a color, nombre grande, su cara en línea
    g += sello(id, 24, 23, 10.5) + TX(40, 22, 'Guía de ' + G.nino, { s: 15, fam: SER, i: 1, a: 'start' }) + TX(40, 32, G.leccion + ' · Mi Piano · El cuaderno de Bach', { s: 4.6, a: 'start', c: GRIS, w: 400 });
    const [cw, ch] = CARAS[G.cara], hh = 34, ww = cw / ch * hh; g += '<image href="' + op.base + 'cara-' + G.cara + '-color.png" x="' + (196 - ww).toFixed(2) + '" y="5" width="' + ww.toFixed(2) + '" height="' + hh + '" preserveAspectRatio="none"/>';
    g += L(14, 41, 196, 41, .8, ORO);
    G.bloques.forEach((b, i) => { const [t, a] = MARCOS[i]; g += '<rect x="10" y="' + t + '" width="190" height="' + a + '" rx="4" fill="none" stroke="' + TINTA + '" stroke-width=".6"/>' + BLOQUES[b](op, t + 9); });
    if (op.activo != null) G.bloques.forEach((b, i) => { const [t, a] = MARCOS[i]; g += i === op.activo ? '<rect x="8.5" y="' + (t - 1.5) + '" width="193" height="' + (a + 3) + '" rx="5" fill="none" stroke="' + ORO + '" stroke-width="1.6"/>' : '<rect x="9" y="' + (t - 1) + '" width="192" height="' + (a + 2) + '" rx="4" fill="#fff" fill-opacity=".62"/>'; });
    g += TX(14, 289.5, 'Para papá y mamá', { s: 4.6, fam: SER, i: 1, a: 'start', c: GRIS }); [0, 1, 2].forEach(i => { g += estrella(64 + i * 11, 287.6, 4.6, { c: ORO, g: .6 }); });
    g += TX(196, 289.5, 'Panel de papá y mamá: mantén 3 s el sello JSB de la app', { s: 3.4, a: 'end', c: GRIS, w: 400 });
    return g;
  };
  return {
    GUIAS, ORDEN, NOM, MARCOS,
    titulo: id => 'Guía de ' + GUIAS[id].nino + ' · ' + GUIAS[id].leccion,
    // la hoja de la guía de este niño y esta lección: 'sarah-l1' | 'david-preludio' | 'david-l1'
    idDe: (nino, tipo) => nino + '-' + (tipo === 'preludio' ? 'preludio' : tipo === 'l1' ? 'l1' : tipo[0] === 'p' ? 'pre' + tipo.slice(1) : 'l' + tipo.slice(1)),
    svg(id, op) { return '<svg viewBox="' + ((op && op.vb) || '0 0 210 297') + '" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:100%">' + hoja(id, op) + '</svg>'; },
  };
})();
