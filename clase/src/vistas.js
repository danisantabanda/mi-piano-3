'use strict';
// =====================================================================
//  VISTAS: fondos, personajes recortados por código, teclado espejo, palabras, cartelas, iconos
// =====================================================================
const ARTE = (/*@arte*/'libro-1 libro-2 libro-3 libro-4 libro-5 postura-bach-sentarse postura-bach-pies postura-bach-espalda postura-bach-mano postura-sarah-sentada postura-sarah-espalda postura-sarah-pies postura-sarah-mano postura-david-sentado postura-david-pies postura-david-espalda postura-david-mano retrato-sarah retrato-david retrato-bach retrato-mozart retrato-tic portada-fondo portada-ninos portada-bach estudio-dia sala-dia sala-tarde sala-velas rincon-dia pausa-cuaderno mano-nino retratos-ninos ninos-venia bach-poses tic-posado aplauso logo-m-capital-1k cartela').split(' ');
const IMG = {};
// rectángulos medidos sobre las láminas de 1376×768
const REC = {
  bach: { libro: [112, 36, 472, 388], escribe: [538, 40, 884, 388], escribe2: [122, 392, 472, 732], canta: [544, 392, 888, 732], rodillas: [948, 222, 1296, 724] },
  sarah: { pie: [44, 88, 356, 702], venia: [358, 158, 714, 702] },
  david: { pie: [758, 140, 994, 702], venia: [1044, 162, 1334, 702] },
  tic: { cuerpo: [100, 140, 456, 532], vuela: [514, 224, 936, 670], duerme: [956, 140, 1312, 532] },
  // varilla del péndulo pintada en la lámina (el péndulo se dibuja por código): se borra de las poses con cuerpo
  ticBorra: { cuerpo: [244, 506, 270, 540], duerme: [1100, 506, 1126, 540] },
  ap: { bach: [88, 100, 526, 700], tic: [554, 148, 938, 634], mozart: [938, 130, 1304, 700] },
};
const RET = { sarah: [126, 126, 640, 640], david: [750, 132, 1246, 630], bach: [150, 56, 342, 232], mozart: [1030, 150, 1262, 400] };
const SP = { bach: {}, sarah: {}, david: {}, tic: {}, ap: {}, ret: {} };
function cargarImg(nombre) { return new Promise(res => { const i = new Image(); i.onload = () => { IMG[nombre] = i; res(i); }; i.onerror = () => res(null); i.src = 'arte/' + nombre + '.webp'; }); }
// recorte con el papel quitado: se inunda desde el borde lo que se parece al color del papel
function recorte(img, r, sinFondo, borra) {
  const w = r[2] - r[0], h = r[3] - r[1], cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, r[0], r[1], w, h, 0, 0, w, h);
  if (sinFondo) {
    const id = cx.getImageData(0, 0, w, h), d = id.data, N = w * h;
    // color del papel: promedio de las esquinas
    let br = 0, bg = 0, bb = 0, k = 0; [[2, 2], [w - 8, 2], [2, h - 8], [w - 8, h - 8]].forEach(([x, y]) => { for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const o = ((y + j) * w + x + i) * 4; br += d[o]; bg += d[o + 1]; bb += d[o + 2]; k++; } }); br /= k; bg /= k; bb /= k;
    // el papel es amarillento (R−B grande); la peluca blanca y las alas son grises/blancas (R−B pequeño): se exige las dos cosas
    const dist = o => Math.hypot(d[o] - br, d[o + 1] - bg, d[o + 2] - bb), cro0 = br - bb, croma = o => Math.abs((d[o] - d[o + 2]) - cro0);
    const fondo = new Uint8Array(N), pila = []; const TH = 40;
    const intenta = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (fondo[i]) return; if (dist(i * 4) < TH && croma(i * 4) < cro0 * .42) { fondo[i] = 1; pila.push(i); } };
    for (let x = 0; x < w; x++) { intenta(x, 0); intenta(x, h - 1); } for (let y = 0; y < h; y++) { intenta(0, y); intenta(w - 1, y); }
    while (pila.length) { const i = pila.pop(), x = i % w, y = (i / w) | 0; intenta(x + 1, y); intenta(x - 1, y); intenta(x, y + 1); intenta(x, y - 1); }
    // halo: dos pasadas quitan el borde amarillento que queda entre el papel y el dibujo (solo lo muy parecido al papel, para no morder la peluca)
    for (let pasada = 0; pasada < 2; pasada++) { const nuevos = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (fondo[i]) continue; if (fondo[i - 1] || fondo[i + 1] || fondo[i - w] || fondo[i + w]) { const o = i * 4; if (dist(o) < TH * 1.7 && croma(o) < cro0 * .6) nuevos.push(i); } } nuevos.forEach(i => { fondo[i] = 1; }); }
    // borde suave: un píxel de transición alrededor
    const a = new Uint8Array(N); for (let i = 0; i < N; i++) a[i] = fondo[i] ? 0 : 255;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!fondo[i]) { let n = 0; for (let j = -1; j <= 1; j++) for (let l = -1; l <= 1; l++) if (fondo[i + j * w + l]) n++; if (n) a[i] = 255 - n * 22; } }
    for (let i = 0; i < N; i++) d[i * 4 + 3] = a[i];
    if (borra) { const bx0 = Math.max(0, borra[0] - r[0]), by0 = Math.max(0, borra[1] - r[1]), bx1 = Math.min(w, borra[2] - r[0]), by1 = Math.min(h, borra[3] - r[1]); for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) d[(y * w + x) * 4 + 3] = 0; }
    cx.putImageData(id, 0, 0);
  }
  return { url: cv.toDataURL('image/png'), w, h };
}
function prepararSprites() {
  const L = IMG['bach-poses'], N = IMG['ninos-venia'], T_ = IMG['tic-posado'], P = IMG.aplauso, R = IMG['retratos-ninos'];
  Object.keys(REC.bach).forEach(k => SP.bach[k] = recorte(L, REC.bach[k], true));
  Object.keys(REC.sarah).forEach(k => SP.sarah[k] = recorte(N, REC.sarah[k], true));
  Object.keys(REC.david).forEach(k => SP.david[k] = recorte(N, REC.david[k], true));
  Object.keys(REC.tic).forEach(k => SP.tic[k] = recorte(T_, REC.tic[k], true, REC.ticBorra[k]));
  Object.keys(REC.ap).forEach(k => SP.ap[k] = recorte(P, REC.ap[k], true));
  ['sarah', 'david', 'bach', 'mozart', 'tic'].forEach(k => { const im = IMG['retrato-' + k]; SP.ret[k] = im ? { url: im.src, w: im.naturalWidth, h: im.naturalHeight } : null; }); // retratos de los personajes finales (cara de cada hoja)
}

// ---------- iconos dibujados ----------
const SVG = {
  pluma: '<svg viewBox="0 0 64 64"><path d="M52 6C34 8 20 22 16 44l-6 12 4 2 6-10C42 46 54 28 52 6z" fill="#f3ead0" stroke="#3b2412" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 46C26 34 36 24 48 12" stroke="#3b2412" stroke-width="2" fill="none"/></svg>',
  flecha: '<svg viewBox="0 0 64 64"><path d="M50 14v18H20" fill="none" stroke="#3b2412" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 20 18 32l12 12" fill="none" stroke="#3b2412" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  seguir: '<svg viewBox="0 0 64 64"><path d="M52 6C34 8 20 22 16 44l-6 12 4 2 6-10C42 46 54 28 52 6z" fill="#f3ead0" stroke="#3b2412" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 58h20" stroke="#c9971a" stroke-width="3"/></svg>',
  otra: '<svg viewBox="0 0 64 64"><path d="M46 20A20 20 0 1 0 50 36" fill="none" stroke="#3b2412" stroke-width="6" stroke-linecap="round"/><path d="M50 8v16H34" fill="none" stroke="#3b2412" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fin: '<svg viewBox="0 0 64 64"><path d="M40 10c-6 12 4 14-4 22-6 6-14 4-16 16 8 6 22 4 28-6 6-10 2-22-8-32z" fill="#f3ead0" stroke="#3b2412" stroke-width="3" stroke-linejoin="round"/><circle cx="46" cy="14" r="3" fill="#3b2412"/><path d="M12 56h40" stroke="#3b2412" stroke-width="3" stroke-linecap="round"/></svg>',
  cuaderno: '<svg viewBox="0 0 64 54"><path d="M4 14 32 8l28 6v34L32 42 4 48z" fill="#f6ecd0" stroke="#3b2412" stroke-width="3" stroke-linejoin="round"/><path d="M32 8v34" stroke="#3b2412" stroke-width="3"/><path d="M10 22l16-3M10 30l16-3M38 19l16 3M38 27l16 3" stroke="#a07c2a" stroke-width="2"/><path d="M52 4 30 30" stroke="#8a1414" stroke-width="3"/></svg>',
  banco: '<svg viewBox="0 0 64 64"><rect x="8" y="30" width="48" height="12" rx="4" fill="#f3ead0" stroke="#3b2412" stroke-width="3"/><path d="M14 42v14M50 42v14" stroke="#3b2412" stroke-width="4" stroke-linecap="round"/><path d="M26 30v-6M38 30v-6" stroke="#c9971a" stroke-width="4" stroke-linecap="round"/></svg>',
  pies: '<svg viewBox="0 0 64 64"><path d="M14 44c0-10 6-22 10-22s6 10 4 22z" fill="#f3ead0" stroke="#3b2412" stroke-width="3"/><path d="M34 44c0-10 6-22 10-22s6 10 4 22z" fill="#f3ead0" stroke="#3b2412" stroke-width="3"/><path d="M8 54h48" stroke="#3b2412" stroke-width="4" stroke-linecap="round"/></svg>',
  espalda: '<svg viewBox="0 0 64 64"><path d="M32 8v48" stroke="#3b2412" stroke-width="6" stroke-linecap="round"/><path d="M22 18l10-10 10 10" fill="none" stroke="#c9971a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="14" r="0" /></svg>',
  // icono de la postura de la mano: la mano de niño de verdad (arte/mano-nino.webp)
  mano: '<img class="manoic" src="arte/mano-nino.webp" alt="">',
  cable: '<svg viewBox="0 0 220 90"><path d="M10 45h60" stroke="#f3ead0" stroke-width="8" stroke-linecap="round"/><rect x="70" y="30" width="34" height="30" rx="4" fill="#cfcfcf" stroke="#3b2412" stroke-width="3"/><rect x="118" y="30" width="34" height="30" rx="4" fill="#cfcfcf" stroke="#3b2412" stroke-width="3"/><path d="M152 45h58" stroke="#f3ead0" stroke-width="8" stroke-linecap="round"/><path d="M106 20l6 50" stroke="#c23030" stroke-width="5" stroke-linecap="round"/></svg>',
  negra: '<svg viewBox="0 0 30 80"><ellipse cx="11" cy="62" rx="11" ry="8" transform="rotate(-20 11 62)" fill="#3b2412"/><path d="M21 59V8" stroke="#3b2412" stroke-width="3"/></svg>',
  // la mano de niño (arte/mano-nino.webp, 1024×1024) con círculos numerados 1-5 puestos por código sobre las puntas; marc = dedos resaltados en dorado (el resto, más tenues)
  manoHoja(marc) {
    const P = [[242, 470], [393, 230], [537, 190], [661, 240], [757, 363]]; // centros de los círculos, un poco por dentro de cada punta (px del original)
    let s = '<div class="mano" style="position:relative;height:100%;aspect-ratio:1/1;max-width:100%;margin:0 auto"><img src="arte/mano-nino.webp" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;mix-blend-mode:multiply;-webkit-mask-image:radial-gradient(ellipse 64% 62% at 50% 52%,#000 66%,transparent 100%);mask-image:radial-gradient(ellipse 64% 62% at 50% 52%,#000 66%,transparent 100%)" draggable="false">';
    P.forEach(([x, y], i) => { const on = !marc || marc.includes(i + 1);
      s += '<div class="dedo' + (on ? ' on' : '') + '" style="position:absolute;left:' + (x / 10.24).toFixed(2) + '%;top:' + (y / 10.24).toFixed(2) + '%;width:11.5%;height:11.5%;margin:-5.75% 0 0 -5.75%;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 ' + (on ? 1 : .8) + 'em Andika,sans-serif;color:' + (on ? '#fff' : 'rgba(255,246,220,.9)') + ';container-type:size;background:' + (on ? 'radial-gradient(circle at 35% 30%,#5b82e0,#1d3a8a 70%)' : 'rgba(150,120,70,.45)') + ';border:3px solid ' + (on ? '#fff' : 'rgba(90,60,20,.4)') + ';box-shadow:' + (on ? '0 0 0 4px rgba(70,110,220,.5),0 0 18px 6px rgba(70,110,230,.7)' : 'none') + ';opacity:' + (on ? 1 : .6) + '"><span style="font-size:60cqh;line-height:1;text-shadow:0 1px 2px rgba(80,40,0,.7)">' + (i + 1) + '</span></div>'; });
    return s + '</div>';
  },
};

// ---------- escena ----------
const V = { H: 800, est: {}, pj: {}, kbVisible: false };
V.iniciar = function () {
  const E = $('#esc');
  V.E = E;
  V.mundo = el('div', '', E); V.mundo.id = 'mundo'; V.mundo.style.cssText = 'position:absolute;inset:0;transform-origin:0 0;pointer-events:none'; // lo que la cámara mueve: fondo y personajes (nunca el teclado ni los botones)
  V.lejos = el('div', '', V.mundo); V.lejos.style.cssText = 'position:absolute;inset:0';
  V.bg = [el('div', 'bg', V.lejos), el('div', 'bg', V.lejos)]; V.bgI = 0; V.bgN = null;
  V.capaPj = el('div', 'cap', V.mundo); V.capaPj.style.pointerEvents = 'none';
  V.pal = el('div', '', E); V.pal.id = 'palabras';
  V.tiraE = el('div', '', E); V.tiraE.id = 'tira'; for (let i = 0; i < 7; i++) el('i', '', V.tiraE); V.tiraE.style.opacity = 0;
  V.rutaE = el('div', '', E, '<div class="lin"></div><div class="hec"></div><div class="mojones"></div><div class="tic"></div>'); V.rutaE.id = 'ruta'; // barra sutil «dónde vamos»: un Tic diminuto avanza por una línea dorada
  V.sello = el('div', '', E, 'JSB'); V.sello.id = 'sello';
  V.btnPausa = el('div', '', E, SVG.cuaderno); V.btnPausa.id = 'btn-pausa'; V.btnPausa.style.display = 'none';
  V.tecl = el('div', '', E); V.tecl.id = 'teclado'; V.kbE = el('div', '', V.tecl); V.kbE.id = 'kb'; V.tecl.style.opacity = 0; V.tecl.style.pointerEvents = 'none';
  V.avisoE = el('div', 'aviso', E); V.avisoE.style.opacity = 0;
  V.subE = null;
  V.ctlD = el('div', 'ctl', E, SVG.pluma); V.ctlD.style.right = '36px'; V.ctlD.style.opacity = 0;
  V.ctlI = el('div', 'ctl', E, SVG.flecha); V.ctlI.style.left = '36px'; V.ctlI.style.opacity = 0;
  V.toque = el('div', '', E, 'Toca la pantalla una vez para encender el sonido'); V.toque.id = 'toque-sonido';
  V.osc = el('div', '', E); V.osc.id = 'oscuro';
  V.pantallas = {};
  const bucle = () => { V.cuadro(); requestAnimationFrame(bucle); }; requestAnimationFrame(bucle);
  V.encajar(); addEventListener('resize', V.encajar);
  V.sello.addEventListener('contextmenu', e => e.preventDefault()); /* la pulsación larga no debe abrir menús ni cancelar el gesto */
  V.sello.addEventListener('pointerdown', e => { try { V.sello.setPointerCapture(e.pointerId); } catch (x) { } clearTimeout(V.selloT); V.sello.classList.add('cargando'); V.selloT = setTimeout(() => { V.sello.classList.remove('cargando'); if (Padres.enClase()) Padres.abrir(); else Panel.abrir(); }, 3000); });
  ['pointerup', 'pointercancel'].forEach(n => V.sello.addEventListener(n, () => { clearTimeout(V.selloT); V.sello.classList.remove('cargando'); }));
  V.btnPausa.addEventListener('pointerdown', () => { if (C.clase && !C.pausa) Pausa.abrir('boton', { tecla: false }); });
};
V.encajar = function () {
  const vw = innerWidth, vh = innerHeight, H = Math.max(720, Math.min(vh > vw ? 1100 : 800, 1280 * vh / vw)); V.H = Math.round(H);
  const e = $('#esc'); e.style.height = V.H + 'px'; e.style.transform = 'scale(' + Math.min(vw / 1280, vh / V.H) + ')';
  e.style.marginTop = '0'; document.documentElement.style.setProperty('--H', V.H + 'px'); document.body.classList.toggle('vert', vh > vw);
};
V.pantalla = (id, on) => { let p = V.pantallas[id]; if (!p) { p = V.pantallas[id] = el('div', 'pant', V.E); p.id = 'p-' + id; } p.classList.toggle('on', !!on); return p; };
// en vertical el escenario no llena la pantalla: el mismo fondo, a pantalla completa (cover), se pinta detrás del escenario
V.fondoMarco = function (nombre) {
  const m = V.mf || (V.mf = [document.getElementById('mf0'), document.getElementById('mf1')]); if (!m[0]) return; V.mfI = 1 - (V.mfI || 0); const n = m[V.mfI], v = m[1 - V.mfI];
  n.style.backgroundImage = nombre ? 'url(arte/' + nombre + '.webp)' : 'none'; n.classList.add('on'); v.classList.remove('on');
};
// ---- cámara: planos con nombre (los de la escena 1.1.5) o centro x,y (fracción del escenario) y acercamiento z ----
V.PLANOS = { general: [.5, .5, 1], primer: [.41, .41, 1.95], dos: [.475, .56, 1.22], hoja: [.6, .56, 1.2] };
V.plano = function (c, seg) {
  c = typeof c === 'string' ? { plano: c } : c || {}; const base = V.PLANOS[c.plano || 'general'] || V.PLANOS.general;
  const vert = document.body.classList.contains('vert'); /* en vertical el fondo no se mueve: la cámara se queda quieta */
  const x = c.x != null ? c.x : base[0], y = c.y != null ? c.y : base[1], z = vert ? 1 : Math.max(1, c.z || base[2]), s = seg != null ? seg : c.seg != null ? c.seg : 1.6;
  const W = 1280, H = V.H, tope = (v, min) => Math.min(0, Math.max(min, v)), tx = tope(W / 2 - x * W * z, W - W * z), ty = tope(H / 2 - y * H * z, H - H * z);
  const tr = s + 's cubic-bezier(.65,0,.35,1)'; V.mundo.style.transition = 'transform ' + tr; V.lejos.style.transition = 'filter ' + tr;
  V.mundo.style.transform = z === 1 ? '' : 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + z + ')';
  V.lejos.style.filter = z > 1.3 ? 'blur(' + Math.min(4, (z - 1.3) * 5).toFixed(1) + 'px)' : ''; // fondo desenfocado solo en los acercamientos
  V.est.plano = z === 1 ? null : { x, y, z };
};
V.fondo = function (nombre, ms) {
  if (V.bgN === nombre) return; if (V.est.plano) V.plano('general', 0); V.bgN = nombre; const n = V.bg[1 - V.bgI], v = V.bg[V.bgI];
  n.style.backgroundImage = nombre ? 'url(arte/' + nombre + '.webp)' : 'none'; n.style.backgroundPosition = 'center'; n.style.transition = 'none'; n.style.transform = ''; void n.offsetWidth; n.style.transition = '';
  n.classList.add('on'); v.classList.remove('on'); V.bgI = 1 - V.bgI; V.fondoMarco(nombre); V.est.fondo = nombre; if (ms === 0) { n.style.transition = v.style.transition = 'none'; requestAnimationFrame(() => { n.style.transition = v.style.transition = ''; }); }
};
// personajes: una capa de sprites por nombre
V.sp = function (id, sp, x, y, w, op) {
  op = op || {}; let d = V.pj[id];
  if (!d) { d = V.pj[id] = el('div', 'sp', V.capaPj); d.style.opacity = 0; }
  if (sp) { d.style.backgroundImage = 'url(' + sp.url + ')'; const h = w * sp.h / sp.w; d.style.width = w + 'px'; d.style.height = h + 'px'; d.style.left = x + 'px'; d.style.top = (op.bottom != null ? V.H - op.bottom - h : y) + 'px'; }
  d.style.opacity = op.op == null ? 1 : op.op; const mk = op.fade ? 'linear-gradient(#000 ' + Math.round(100 - op.fade) + '%,transparent)' : ''; d.style.webkitMaskImage = d.style.maskImage = mk;
  d.style.zIndex = op.z || 5; d.style.transform = op.tf || ''; d.classList.toggle('resp', op.resp !== false);
  return d;
};
// un personaje con cuadros completos en una pose, apoyado sobre el suelo en x (centro) y a «bottom» px del borde de abajo; null si no tiene hojas (se usa el recorte de siempre)
V.persona = function (id, pose, x, alto, bottom, z) { if (!Pers.tiene(id)) return null; const P = Pers.crear(id); P.pose(pose); P.el.classList.remove('resp'); return P.colocar({ alto, x, bottom, z: z || 7 }); };
// la venia: el personaje se inclina hacia adelante y vuelve (la respiración se pausa mientras tanto)
V.venia = function (id, grados) { const P = Pers.inst[id]; if (!P) return; const e = P.el; P.sinResp = true; e.classList.remove('respv'); e.style.transformOrigin = '50% 100%'; const ant = e.style.transition; e.style.transition = 'opacity .3s, transform .5s ease-in-out'; setTimeout(() => { e.style.transform = 'rotate(' + (grados || -7) + 'deg) translateY(6px)'; }, 450); setTimeout(() => { e.style.transform = ''; }, 1250); setTimeout(() => { P.sinResp = false; e.style.transition = ant; }, 1800); };
V.ocultar = id => { const d = V.pj[id]; if (d) d.style.opacity = 0; };
V.limpiarPj = () => { Object.keys(V.pj).forEach(k => { const s = V.pj[k].style; s.transition = 'none'; s.opacity = 0; void V.pj[k].offsetWidth; s.transition = ''; }); /* sin fundido: nadie se queda a medias sobre la escena que sigue */ V.cartelaOculta(); V.palabras(null); V.partitura && V.partitura(null); V.hoja(null); V.chips(null); V.est.bach = null; V.est.tic = null; V.est.cartelaArriba = false; };
const TAM = { g: 470, m: 430, p: 300 }; // alto de Bach (cuerpo entero): ~430 px junto a la acción
const POSE_HOJA = { libro: 'libro', escribe: 'escribe', escribe2: 'escribe', canta: 'canta', rodillas: 'sentado' };
V.bach = function (pose, tam, lado, op) {
  op = op || {}; if (!pose) { V.ocultar('bach'); V.est.bach = null; return; }
  if (Pers.tiene('bach')) { // cuadros completos (hojas): sin recortes ni disolvencias
    const P = Pers.crear('bach'), kb = V.kbVisible ? V.H - V.kbTop() - 6 : 8; V.est.bach = { pose, tam, lado, kbAntes: V.kbVisible }; // los pies quedan apoyados justo en el borde del teclado espejo
    P.pose(POSE_HOJA[pose] || pose); P.colocar({ alto: TAM[tam || 'm'], lado, bottom: op.bottom != null ? op.bottom : kb, z: 6 }); V.bachE = P.el; return P.el;
  }
  const sp = SP.bach[pose], h = TAM[tam || 'm'], w = h * sp.w / sp.h, kb = V.kbVisible ? 150 : 8;
  const x = lado === 'izq' ? 40 : lado === 'centro' ? (1280 - w) / 2 : 1280 - w - 36;
  V.est.bach = { pose, tam, lado, kbAntes: V.kbVisible }; const d = V.sp('bach', sp, x, 0, w, { bottom: op.bottom != null ? op.bottom : kb, resp: true, z: 6, fade: pose === 'rodillas' ? 0 : 15 });
  V.bachE = d; d.classList.toggle('habla', !!V.hablaOn); return d;
};
V.habla = function (si) { V.hablaOn = si; const d = V.pj.bach; if (Pers.inst.bach) { const P = Pers.inst.bach; P.libre = !!si; if (!si) P.calla(); return; } if (d) d.classList.toggle('habla', !!si && d.style.opacity != 0); };
V.sentarse = function (si) { if (si && V.est.bach) { V.est.bachGuard = Object.assign({}, V.est.bach); V.bach('rodillas', V.est.bach.tam, V.est.bach.lado); if (V.est.tic) V.tic('duerme'); } else if (!si && V.est.bachGuard) { const b = V.est.bachGuard; V.est.bachGuard = null; V.bach(b.pose, b.tam, b.lado); if (V.est.tic) V.tic('posado'); } };
// Tic: cuerpo (cuadro completo si hay hojas; si no, el recorte) + péndulo dibujado por código que se mueve con el pulso.
// El péndulo cuelga ENTERO y por delante de lo que tenga debajo (z 23, sobre el teclado espejo): Tic se sube lo justo para que no se meta en el teclado.
const Z_TIC = 9, Z_PEND = 23, R_PEND = 92, BOLA = 16;
V.kbTop = function () { return V.kbVisible ? V.H - (V.tecl.classList.contains('grande') ? 168 : 150) : V.H - 6; };
V.tic = function (estado, x, y, esc) {
  if (!estado) { V.ocultar('tic'); V.ocultar('ticp'); V.est.tic = null; return; }
  const st = V.est.tic || { x0: x != null ? x : 560, y0: y != null ? y : 300, esc: esc || .7 }; if (x != null) st.x0 = x; if (y != null) st.y0 = y; if (esc) st.esc = esc; st.estado = estado; V.est.tic = st;
  const clave = estado === 'vuela' ? 'vuela' : estado === 'duerme' ? 'duerme' : 'cuerpo', sp = SP.tic[clave], hojas = Pers.tiene('tic'), TD = hojas && Pers.datos.tic;
  // con hojas (cuadro completo, sin péndulo): el ancho lo da la escala y el alto sale del dibujo; sin hojas, el recorte de siempre
  const w = hojas ? 340 * st.esc / .7 : sp.w * st.esc * (clave === 'vuela' ? .82 : 1), h = hojas ? w * TD.altoVisible / TD.anchoVisible : w * sp.h / sp.w;
  const bajo = hojas ? h - 2 : clave === 'vuela' ? h * .8 : h - 2, R = R_PEND * st.esc / .7, total = bajo + R + BOLA;
  st.x = st.x0; st.y = st.y0; if (clave !== 'vuela') st.y = Math.min(st.y0, Math.max(40, V.kbTop() - 8 - total)); // el péndulo termina antes del teclado
  let d;
  if (hojas) { const P = Pers.crear('tic'); P.pose(estado === 'vuela' ? 'vuela' : estado === 'duerme' ? 'duerme' : 'posado'); d = P.colocar({ alto: h, x: st.x + w / 2, bottom: V.H - (st.y + h), z: Z_TIC }); }
  else d = V.sp('tic', sp, st.x, st.y, w, { z: Z_TIC, resp: false });
  d.dataset.estado = estado;
  let p = V.pj.ticp; if (!p) { p = V.pj.ticp = el('div', 'sp', V.capaPj); p.style.cssText += ';width:0;height:0;filter:none;transition:opacity .3s'; p.classList.add('flota'); p.style.animationDelay = Pers.fase(); p.innerHTML = '<div class="rod" style="position:absolute;left:-2px;top:0;width:5px;height:' + R_PEND + 'px;background:linear-gradient(#e8b93c,#a97a14);border-radius:3px;transform-origin:50% 0"><div class="bola" style="position:absolute;left:-11px;bottom:-14px;width:27px;height:27px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a0,#c9971a 60%,#7a5410)"></div></div>'; }
  p.style.left = (st.x + w * (hojas ? .5 : .43)) + 'px'; p.style.top = (st.y + bajo) + 'px'; p.style.zIndex = Z_PEND; p.style.opacity = estado === 'vuela' ? 0 : 1; V.rod = p.firstChild; V.rod.style.height = R + 'px';
};
// el péndulo sigue al pulso (tiempo virtual); sin pulso, cuelga quieto
V.pulso = { t0: 0, b: 1, act: false };
V.cuadro = function () {
  if (V.rod) { let a = 0; if (V.pulso.act) { a = 26 * Math.cos(Math.PI * (T.vt - V.pulso.t0) / V.pulso.b); } V.rod.style.transform = 'rotate(' + a.toFixed(1) + 'deg)'; }
  if (V.partitura && V.partIlum) V.partIlum();
  V.rutaCuadro(); Pers.cuadro();
};
// ---------- barra «ruta»: progreso real de la clase (momento + fracción dentro del momento; sin números ni texto) ----------
// La fracción dentro del momento crece con el tiempo y con los ejercicios hechos y nunca llega al final del momento (el siguiente momento la empuja).
V.ruta = { v: -1, n: 0, img: false, max: 0, clase: null };
V.rutaProgreso = function () {
  const c = C.clase; if (!c || c.libre || !LECCIONES[c.tipo]) return -1; const n = LECCIONES[c.tipo].momentos.length;
  if (c.velaApagada || c.fin === 'completa') return 1;
  const ejs = Math.max(0, ((c.reg && c.reg.medido) ? c.reg.medido.length : 0) - (c.ej0 || 0)), dt = Math.max(0, T.vt - (c.tMom != null ? c.tMom : T.vt)), f = Math.min(.85, .12 * ejs); /* solo avanza al terminar un ejercicio o un momento */
  return Math.min(1, ((c.idx || 0) + f) / n);
};
V.rutaCuadro = function () {
  const R = V.ruta, E = V.rutaE; if (!E) return; const on = C.pantalla === 'clase' && !!C.clase && !C.clase.libre;
  const vis = on && !C.panel; if (vis !== R.vis) { R.vis = vis; E.style.opacity = vis ? 1 : 0; }
  if (!on) { R.clase = null; R.max = 0; return; }
  const L = LECCIONES[C.clase.tipo]; if (!L) return;
  if (R.n !== L.momentos.length) { R.n = L.momentos.length; E.querySelector('.mojones').innerHTML = new Array(R.n + 1).fill('<i></i>').join(''); [...E.querySelectorAll('.mojones i')].forEach((m, i) => { m.style.left = (i / R.n * 100) + '%'; }); }
  if (!R.img) { E.querySelector('.tic').style.backgroundImage = 'url("data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M54 5C36 7 22 21 18 43l-6 13 4 2 6-10C44 45 56 27 54 5z" fill="#e8b93c" stroke="#7a4a0e" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 46C28 34 38 24 50 12" stroke="#7a4a0e" stroke-width="2" fill="none"/></svg>') + '")'; R.img = true; } // la pluma dorada de Bach (distinta de la pluma de las pausas)
  [...E.querySelectorAll('.mojones i')].forEach((m, i) => m.classList.toggle('ok', i > 0 && i <= (C.clase.idx || 0) + (C.clase.velaApagada ? 1 : 0))); // sello rojo por cada momento terminado
  if (R.clase !== C.clase) { R.clase = C.clase; R.max = 0; E.classList.add('sin'); void E.offsetWidth; requestAnimationFrame(() => E.classList.remove('sin')); } // clase nueva: el Tic vuelve al inicio sin recorrer la barra
  const p = Math.max(R.max, V.rutaProgreso()); R.max = p; const q = Math.round(p * 1000) / 10; if (q !== R.v) { R.v = q; E.querySelector('.hec').style.width = q + '%'; E.querySelector('.tic').style.left = q + '%'; }
};
V.palabras = function (txt, hl, peq) { V.pal.classList.toggle('sm', !!peq); V.pal.classList.toggle('duo', !!V.est.duo); /* con la partitura grande, las palabras van debajo de ella */ if (txt == null) { V.pal.style.opacity = 0; return; } const ws = Array.isArray(txt) ? txt : String(txt).split(' '); V.pal.innerHTML = ws.map((w, i) => '<span class="' + (hl === i || hl === 'todas' ? 'on' : '') + ((V.palMarcas && V.palMarcas.length === ws.length && V.palMarcas[i]) ? ' ' + V.palMarcas[i] : '') + '">' + w + '</span>').join(''); V.pal.style.opacity = 1; };
// retroalimentación por nota: la palabra de la nota queda en verde (bien) o en rojo suave (no era esa o fuera de tiempo)
V.marcas = n => { V.palMarcas = new Array(n).fill(null); };
V.marca = (j, estado) => { if (!V.palMarcas || j < 0 || j >= V.palMarcas.length) return; V.palMarcas[j] = estado; const sp = V.pal.children[j]; if (sp && V.pal.children.length === V.palMarcas.length) { sp.classList.remove('ok', 'mal'); sp.classList.add(estado); } };
V.tira = function (n) { V.tiraE.style.opacity = 0; /* la tira de 7 puntos se reemplazó por la barra «ruta» (más discreta) */ [...V.tiraE.children].forEach((i, k) => { i.className = n && k + 1 < n ? 'hecho' : n && k + 1 === n ? 'ahora' : ''; }); V.est.tira = n; };
V.aviso = function (txt, peq) { V.avisoE.style.opacity = txt ? 1 : 0; if (txt) { V.avisoE.textContent = txt; V.avisoE.classList.toggle('peq', !!peq); } };
V.subtitulo = function (txt) { if (!V.subE) V.subE = el('div', 'sub', V.E); V.subE.style.opacity = txt ? 1 : 0; if (txt) V.subE.textContent = txt; };
V.controles = function (o) { V.ctlD.style.opacity = o && o.pluma ? 1 : 0; V.ctlI.style.opacity = o && o.flecha ? 1 : 0; };
V.oscuro = si => { V.osc.classList.toggle('on', !!si); const m = document.getElementById('mfoscuro'); if (m) m.classList.toggle('on', !!si); };
// cartela de pergamino con borde dorado (Mozart, Tic y los cantos de Bach)
V.cartela = function (quien, texto, op) {
  op = op || {}; let c = V.cartelaE; if (!c) { c = V.cartelaE = el('div', 'cartela', V.E); c.style.zIndex = 26; c.innerHTML = '<div class="retrato"></div><div class="quien"></div><div class="tx"></div>'; }
  c.className = 'cartela' + (op.canto ? ' canto' : '') + (V.est.cartelaArriba ? ' arriba' : V.est.duo ? ' duo' : ''); c.style.opacity = 1;
  c.querySelector('.tx').textContent = (op.canto ? '♪ ' : '') + texto; c.querySelector('.quien').textContent = { mozart: 'Mozart', tic: 'Tic', bach: 'Bach' }[quien] || '';
  const r = c.querySelector('.retrato'); const sp = SP.ret[quien];
  if (Pers.tiene(quien) && Pers.datos[quien].cara) { const P = Pers.crear(quien); const pon = cn => { const css = Pers.caraCSS(quien, cn, 88); if (css) r.style.background = css; }; r.style.display = ''; pon(P.D.cuadros[P.act]); P.alCambiar = pon; }
  else if (sp) { r.style.backgroundImage = 'url(' + sp.url + ')'; r.style.display = ''; } else r.style.display = 'none';
};
V.cartelaOculta = function () { if (V.cartelaE) V.cartelaE.style.opacity = 0; ['mozart', 'tic'].forEach(k => { if (Pers.inst[k]) { Pers.inst[k].alCambiar = null; Pers.inst[k].calla(); } }); };

// ---------- teclado espejo ----------
V.kb = { lo: 48, hi: 84, teclas: {}, estados: {}, dedos: [] };
V.kb.construir = function (lo, hi) {
  const K = V.kb; if (K.lo === lo && K.hi === hi && K.hecho) return; K.lo = lo; K.hi = hi; K.hecho = true; V.kbE.innerHTML = ''; K.teclas = {}; K.dedosE = [];
  let nb = 0; for (let n = lo; n <= hi; n++) if (!esNegra(n)) nb++;
  const ancho = 1200 - 0, ww = ancho / nb; K.ww = ww; let i = 0; const pos = {};
  for (let n = lo; n <= hi; n++) { if (!esNegra(n)) { pos[n] = i * ww; i++; } }
  for (let n = lo; n <= hi; n++) if (!esNegra(n)) { const d = el('div', 'bl' + (n % 12 === 0 ? ' do' : ''), V.kbE); d.style.left = pos[n] + 'px'; d.style.width = (ww - 1) + 'px'; d.dataset.n = n; K.teclas[n] = d; }
  for (let n = lo; n <= hi; n++) if (esNegra(n)) { const d = el('div', 'ng', V.kbE); const w = ww * .6; d.style.width = w + 'px'; d.style.left = ((pos[n - 1] != null ? pos[n - 1] : pos[n + 1] - ww) + ww - w / 2 - 0.5) + 'px'; d.dataset.n = n; K.teclas[n] = d; }
  K.pos = pos;
  V.kbE.onpointerdown = e => { const t = e.target.closest('[data-n]'); if (!t || !(G.d.ajustes.teclado || Q.get('pantalla') === '1')) return; Entrada._nota(+t.dataset.n, 90, true, performance.now(), 'pantalla'); setTimeout(() => Entrada._nota(+t.dataset.n, 0, false, performance.now(), 'pantalla'), 120); };
};
V.kb.plegar = function (n) { const K = V.kb; while (n < K.lo) n += 12; while (n > K.hi) n -= 12; return n; };
V.kb.mostrar = function (si, op) {
  op = op || {}; V.kbVisible = !!si; if (si) V.kb.construir(op.lo != null ? op.lo : 48, op.hi != null ? op.hi : 84);
  if (V.est.bach && V.est.bach.kbAntes !== V.kbVisible) { const b = V.est.bach; V.bach(b.pose, b.tam, b.lado); } // Bach se reacomoda sobre el teclado (o baja si se va)
  V.tecl.style.opacity = si ? 1 : 0; V.tecl.style.transform = si ? 'none' : 'translateY(40px)'; V.tecl.classList.toggle('grande', !!op.grande);
  V.tecl.style.pointerEvents = si && (G.d.ajustes.teclado || Q.get('pantalla') === '1') ? 'auto' : 'none';
};
V.kb.clases = ['piz', 'ten', 'dor', 'bord', 'pre', 'mal', 'marca'];
V.kb.limpiar = function (clases) { const K = V.kb; (clases || ['piz', 'ten', 'dor', 'bord', 'mal', 'marca']).forEach(c => { Object.values(K.teclas).forEach(t => t.classList.remove(c)); }); K.dedosE.forEach(d => d.remove()); K.dedosE = []; };
V.kb.poner = function (notas, clase, borrarAntes) { const K = V.kb; if (borrarAntes !== false) Object.values(K.teclas).forEach(t => t.classList.remove(clase)); (notas || []).forEach(n => { const t = K.teclas[K.plegar(n)]; if (t) t.classList.add(clase); }); };
V.kb.pista = (notas, fuerte) => { V.kb.poner([], 'piz'); V.kb.poner([], 'ten'); V.kb.poner(notas, fuerte === false ? 'ten' : 'piz', false); C.arr.brillan = notas ? notas.slice() : []; };
V.kb.color = (n, color) => { const t = V.kb.teclas[V.kb.plegar(n)]; if (!t) return; t.classList.toggle('con-color', !!color); if (color) t.style.setProperty('--nota', color); }; // bolita con el color de la nota
V.kb.dorar = n => V.kb.poner([n], 'dor', false);
V.kb.bordes = function (si) { const K = V.kb; Object.values(K.teclas).forEach(t => t.classList.remove('bord')); if (!si) return; for (let n = K.lo; n <= K.hi; n++) { const pc = n % 12; if (pc === 1 || pc === 3) K.teclas[n] && K.teclas[n].classList.add('bord'); } };
V.kb.marcaDO = function (si) { Object.values(V.kb.teclas).forEach(t => t.classList.toggle('marca', !!si && t.classList.contains('do'))); };
V.kb.tocar = function (n) { const t = V.kb.teclas[V.kb.plegar(n)]; if (!t) return; t.classList.add('pre'); clearTimeout(t._pt); t._pt = setTimeout(() => t.classList.remove('pre'), 320); };
V.kb.mal = function (n) { const t = V.kb.teclas[V.kb.plegar(n)]; if (!t) return; t.classList.add('mal'); setTimeout(() => t.classList.remove('mal'), 600); };
V.kb.dedos = function (mapa) { const K = V.kb; K.dedosE.forEach(d => d.remove()); K.dedosE = []; Object.keys(mapa || {}).forEach(n => { const t = K.teclas[+n]; if (!t) return; const d = el('div', 'kdedo', V.kbE, mapa[n]); d.style.left = (parseFloat(t.style.left) + parseFloat(t.style.width) / 2) + 'px'; K.dedosE.push(d); }); };
V.hoja = function (html, op) { op = op || {}; let h = V.hojaE; if (!h) { h = V.hojaE = el('div', 'hoja', V.E); h.style.opacity = 0; } if (html == null) { h.style.opacity = 0; return; } h.className = 'hoja' + (op.clase ? ' ' + op.clase : ''); h.innerHTML = html; h.style.opacity = 1; h.style.left = op.left || '50%'; h.style.top = Math.max(146, op.top || 96) + 'px'; if (op.w) h.style.width = op.w + 'px'; if (op.h) h.style.height = op.h + 'px'; };
V.chips = function (lista, on) { let c = V.chipsE; if (!c) { c = V.chipsE = el('div', 'chips', V.E); } if (!lista) { c.style.opacity = 0; return; } c.style.opacity = 1; c.innerHTML = lista.map((x, i) => '<div class="chip ' + (on === i ? 'on' : '') + '">' + (SVG[x[0]] || '') + '</div>').join(''); };
V.pausaUI = function (si, op) {
  op = op || {}; const p = V.pantalla('pausa', false);
  if (!si) { p.classList.remove('on'); return; }
  if (op.padres) return; // el modo padres tiene su propia barra (V.padres)
  if (op.sola) { V.oscuro(true); V.vela(true, 590, 300); return; }
  p.innerHTML = '<div class="vel"></div><div class="tit">' + (op.cable ? 'Uy, ya no oigo tu piano' : 'Pausa') + '</div>' + (op.cable ? '<div class="cable">' + SVG.cable.replace('<svg', '<svg width="220"') + '<br>Se desconectó el piano. Revisa el cable.</div>' : '') +
    '<div class="op3" style="' + (op.cable ? 'display:none' : '') + '"><button data-a="seguir">' + SVG.seguir + 'Seguir</button><button data-a="otra">' + SVG.otra + 'Empezar este momento otra vez</button><button data-a="fin">' + SVG.fin + 'Terminar por hoy</button><button data-a="otro">' + SVG.otra + 'No soy yo · cambiar de niño</button></div>';
  p.querySelectorAll('button').forEach(b => b.onpointerdown = e => { e.stopPropagation(); const a = b.dataset.a; a === 'seguir' ? Pausa.seguir() : a === 'otra' ? Pausa.otra() : a === 'otro' ? Pausa.otro() : Pausa.terminar(); });
  p.classList.add('on');
};
V.vela = function (si, x, y) { let v = V.velaE; if (!v) { v = V.velaE = el('div', 'vela', V.E, '<div class="llama"></div><div class="cuerpo"></div>'); v.style.zIndex = 45; } if (x != null) { v.style.left = x + 'px'; v.style.top = y + 'px'; } v.style.opacity = si ? 1 : 0; v.classList.remove('apaga'); return v; };

// zoom lento del fondo actual (planos de cine del cuaderno): de 100 % a «a» en «seg» segundos
V.zoomFondo = function (a, seg) { const n = V.bg[V.bgI]; n.style.transition = 'opacity .6s, transform ' + seg + 's ease-out'; n.style.transform = 'scale(' + a + ')'; };

// ---------- barra de padres (modo padres): franja baja de pergamino con botones grandes; se esconde sola a los 20 s y la clase sigue en pausa ----------
V.padres = {
  ico: {
    seguir: '<svg viewBox="0 0 32 32"><path d="M9 5l17 11L9 27z" fill="currentColor"/></svg>',
    frase: '<svg viewBox="0 0 32 32"><path d="M5 7l11 9L5 25zM17 7l11 9-11 9z" fill="currentColor"/></svg>',
    saltar: '<svg viewBox="0 0 32 32"><path d="M4 7l10 9L4 25zM15 7l10 9-10 9z" fill="currentColor"/><rect x="26" y="7" width="3.5" height="18" rx="1" fill="currentColor"/></svg>',
    anterior: '<svg viewBox="0 0 32 32"><rect x="2.5" y="7" width="3.5" height="18" rx="1" fill="currentColor"/><path d="M28 7L18 16l10 9zM17 7L7 16l10 9z" fill="currentColor"/></svg>',
    ir: '<svg viewBox="0 0 32 32"><path d="M5 8h22M5 16h22M5 24h22" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
    panel: '<svg viewBox="0 0 32 32"><rect x="5" y="19" width="5" height="8" fill="currentColor"/><rect x="13.5" y="12" width="5" height="15" fill="currentColor"/><rect x="22" y="5" width="5" height="22" fill="currentColor"/></svg>',
    pausa: '<svg viewBox="0 0 32 32"><rect x="7" y="5" width="6" height="22" rx="1.5" fill="currentColor"/><rect x="19" y="5" width="6" height="22" rx="1.5" fill="currentColor"/></svg>',
    fin: '<svg viewBox="0 0 32 32"><path d="M6 4v24" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M9 6h17l-4 6 4 6H9z" fill="currentColor"/></svg>',
  },
  montar() {
    if (V.padres.e) return; const I = V.padres.ico, E = V.E;
    const b = (a, ic, tx, cl) => '<button class="pd-b ' + (cl || '') + '" data-a="' + a + '"><i>' + I[ic] + '</i><span>' + tx + '</span></button>';
    V.padres.e = el('div', '', E, '<div class="pd-cab"><div class="pd-sel">JSB</div><div class="pd-tit"><span class="pd-ic">' + I.pausa + '</span><b>Pausa de apuntes</b><em>la clase espera: no arranca sola</em></div><div class="pd-mom"></div></div>' +
      '<div class="pd-fila">' + b('seguir', 'seguir', 'Seguir', 'pd-seguir') + b('frase', 'frase', 'Saltar frase') + b('anterior', 'anterior', 'Momento anterior') + b('saltar', 'saltar', 'Saltar momento') + b('ir', 'ir', 'Ir a…') + b('panel', 'panel', 'Panel') + '<button class="pd-b pd-fin" data-a="terminar"><u></u><i>' + I.fin + '</i><span>Terminar por hoy</span><small>mantén 1,5 s</small></button></div>');
    V.padres.e.id = 'padres'; V.padres.menu = el('div', '', E); V.padres.menu.id = 'padres-ir'; V.padres.cintaE = el('div', '', E, 'Pausa de padres · mantén el sello 3 s'); V.padres.cintaE.id = 'padres-cinta';
    const reinicia = () => { clearTimeout(V.padres.t); V.padres.t = setTimeout(() => { if (Padres.activa() && !V.padres.menuAbierto) V.padres.mostrar(false); }, 20000); };
    V.padres.reinicia = reinicia;
    const acc = { seguir: () => Padres.seguir(), frase: () => Padres.frase(), anterior: () => Padres.anterior(), saltar: () => Padres.saltar(), panel: () => Padres.panel(), ir: () => V.padres.ir(!V.padres.menuAbierto) };
    V.padres.e.querySelectorAll('button').forEach(bt => {
      const a = bt.dataset.a; bt.addEventListener('contextmenu', e => e.preventDefault());
      if (a === 'terminar') { // botón destructivo: pide mantener 1,5 s (anillo que se llena)
        let tm = null; const par = () => { clearTimeout(tm); tm = null; bt.classList.remove('cargando'); };
        bt.addEventListener('pointerdown', e => { e.stopPropagation(); reinicia(); par(); void bt.offsetWidth; bt.classList.add('cargando'); tm = setTimeout(() => { par(); Padres.terminar(); }, 1500); });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => bt.addEventListener(n, par)); return;
      }
      bt.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); reinicia(); if (a !== 'ir') V.padres.ir(false); acc[a](); V.padres.refrescar(); });
    });
    [V.padres.e, V.padres.menu].forEach(x => x.addEventListener('pointerdown', e => { e.stopPropagation(); reinicia(); }));
  },
  mostrar(si) {
    V.padres.montar(); const e = V.padres.e; if (!si) { clearTimeout(V.padres.t); V.padres.ir(false); e.classList.remove('on'); if (Padres.activa()) V.padres.cinta(!C.panel); return; }
    V.padres.cinta(false); V.padres.refrescar(); e.classList.add('on'); V.padres.reinicia();
  },
  cinta(si) { V.padres.montar(); V.padres.cintaE.classList.toggle('on', !!si); },
  refrescar() {
    if (!V.padres.e || !C.clase) return; const L = LECCIONES[C.clase.tipo], N = L.momentos.length, i = C.clase.idx || 0;
    V.padres.e.querySelector('.pd-mom').innerHTML = 'Momento <b>' + (i + 1) + '</b> de ' + N + ' · ' + L.momentos[i][0];
    V.padres.e.querySelector('[data-a=saltar]').disabled = i >= N - 1;
    if (V.padres.menuAbierto) V.padres.ir(true);
  },
  ir(si) {
    const m = V.padres.menu; V.padres.menuAbierto = !!si; if (!si) { m.classList.remove('on'); return; } const L = LECCIONES[C.clase.tipo], i = C.clase.idx || 0, sal = new Set(((C.clase.reg && C.clase.reg.saltados) || []).map(x => x.idx));
    m.innerHTML = '<h4>Ir a…</h4><div class="pd-lista">' + L.momentos.map((x, k) => '<button data-k="' + k + '" class="' + (k === i ? 'ahora' : '') + (sal.has(k) ? ' salt' : '') + '"><b>' + (k + 1) + '</b><span>' + x[0] + '</span>' + (sal.has(k) ? '<small>saltado</small>' : '') + '</button>').join('') + '</div>';
    m.querySelectorAll('button').forEach(bt => bt.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); V.padres.reinicia(); V.padres.ir(false); Padres.ir(+bt.dataset.k); V.padres.refrescar(); }));
    m.classList.add('on');
  },
};
