'use strict';
// =====================================================================
//  LAS CLASES: Lección 1 (§2) y Preludio (§3) del guion, momento por momento
// =====================================================================
const NOMBRES = { sarah: 'Sarah', david: 'David' };
// escribir a pluma: el texto se revela de izquierda a derecha durante dur segundos (virtuales)
function plumaEn(e, texto, dur) { e.textContent = texto; e.classList.remove('esc'); e.style.setProperty('--dur', Math.max(.2, dur / T.vel) + 's'); void e.offsetWidth; e.classList.add('esc'); A.pluma(); }
const durVoz = id => Voz.dur[id] || 3;
// el niño que toca, de cuerpo entero, a la izquierda y con los pies sobre el borde del teclado (o en el suelo si no hay teclado)
const ninoPie = (alto) => { const n = S_(); alto = alto || 430; const bot = V.kbVisible ? V.H - V.kbTop() - 6 : 8; if (V.persona(n, 'de-pie', 170, alto, bot, 7)) return; const w = alto * SP[n].pie.w / SP[n].pie.h; V.sp('nino', SP[n].pie, 90, 0, w, { bottom: bot + 22, z: 7 }); };
// la lista de DO del piano que cuentan (sin las teclas de control)
const DOs = () => { const r = []; for (let n = G.d.calib.lo; n <= G.d.calib.hi; n++) if (n % 12 === 0 && !Ctl.esControl(n)) r.push(n); return r; };
const PART_POS = { top: 66, h: 392, w: 1190, escala: 1.35 }; // grande y limpia: casi todo el ancho; en esta escena solo se ve al niño que toca (abajo a la izquierda)
const PART_DUO = { top: 66, h: 392, w: 830, x: 220, escala: 1.1 }; // dúo con Mozart: el niño a la izquierda y Mozart a la derecha, de cuerpo grande, a los lados de la partitura
const PART_CHICA = { top: 62, h: 296, w: 620 }; // la partitura estrecha de las escenas con Bach y Tic a la derecha (canto en la práctica del Preludio)
const POS_TIC = [690, 270, .6]; // a la derecha de las hojas y la partitura (≤ x 700) y a la izquierda de Bach (≥ x 870)

// ---------- 1 · Bienvenida y postura (los dos) ----------
// «cuadro al lado»: Bach hace el gesto (su dibujo) y, al lado, el niño de la clase (solo él, nunca el hermano) en la misma pose
const POSTURA_NINO = { sarah: { banco: 'sentada', pies: 'pies', espalda: 'espalda', mano: 'mano' }, david: { banco: 'sentado', pies: 'pies', espalda: 'espalda', mano: 'mano' } };
function posturaVista(g, n) {
  let c = document.getElementById('postura-vista'); if (!c) { c = el('div', '', V.E); c.id = 'postura-vista'; c.style.cssText = 'position:absolute;inset:0;z-index:7;pointer-events:none;transition:opacity .4s'; }
  const bi = IMG['postura-bach-' + { banco: 'sentarse', pies: 'pies', espalda: 'espalda', mano: 'mano' }[g]], nk = POSTURA_NINO[n][g], ni = nk && IMG['postura-' + n + '-' + nk];
  const alto = V.H - 150, w = im => im ? im.naturalWidth * Math.min(alto, 470) / im.naturalHeight : 0;
  c.innerHTML = (bi ? '<img src="' + bi.src + '" style="position:absolute;right:70px;bottom:' + (V.kbVisible ? 20 : 30) + 'px;height:' + Math.min(alto, 470) + 'px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))">' : '')
    + '<div style="position:absolute;left:70px;top:150px;width:300px;height:360px;border:6px solid #c9971a;border-radius:18px;background:#f8efd6;box-shadow:0 8px 18px rgba(0,0,0,.4);overflow:hidden;text-align:center">'
    + (ni ? '<img src="' + ni.src + '" style="height:92%;margin-top:14px">' : '<img src="personajes/' + n + '/de-pie-cerrada.webp" style="height:94%;margin-top:10px">') + '</div>';
  c.style.opacity = 1; return c;
}
const quitaPostura = () => { const c = document.getElementById('postura-vista'); if (c) c.style.opacity = 0; };
// ¿hacemos los 4 gestos completos? las 3 primeras lecciones de cada niño y tras una semana sin clase (si no, solo b-gen-011)
function posturaCompleta(n, tipo) {
  const k = G.d.ninos[n], ss = k.sesiones || [], u = ss.length ? ss[ss.length - 1].fecha : null; if (ss.length < 3 || C.clase.repetida) return true;
  const d = u ? (Date.parse(Dia.hoy()) - Date.parse(u)) / 864e5 : 99; return !(d < 7);
}
// «Respira conmigo»: un círculo dorado que crece al inhalar y se encoge al exhalar (3,5 s cada uno), para que el niño lo siga con el cuerpo
async function respira(ciclos) {
  { const x = document.getElementById('respira'); if (x) x.remove(); }
  const c = document.createElement('div'); c.id = 'respira';
  c.style.cssText = 'position:absolute;left:250px;top:190px;width:240px;height:240px;border-radius:50%;background:radial-gradient(circle,#fff6d6 0%,#f3d77a 62%,#c9971a 100%);box-shadow:0 0 44px rgba(201,151,26,.65);opacity:0;transform:scale(.5);transition:transform 3.5s ease-in-out,opacity .6s;z-index:30;pointer-events:none;display:flex;align-items:center;justify-content:center;font:700 38px Andika,sans-serif;color:#5a3a0a';
  V.E.appendChild(c); void c.offsetWidth; c.style.opacity = 1; await dormir(.6);
  for (let i = 0; i < ciclos; i++) { c.textContent = 'inhala'; c.style.transform = 'scale(1)'; A.soplo('in', 3.4); await dormir(3.5); c.textContent = 'exhala'; c.style.transform = 'scale(.5)'; A.soplo('out', 3.4); await dormir(3.5); }
  c.style.opacity = 0; await dormir(.6); c.remove();
}
// el recuerdo de Friedemann entra desde negro, con una musiquita misteriosa corta (solo ambiente: notas largas, suaves)
function entraDesdeNegro(seg) {
  const x = document.createElement('div'); x.id = 'negro'; x.style.cssText = 'position:absolute;inset:0;background:#000;z-index:60;pointer-events:none;opacity:1;transition:opacity ' + seg + 's ease-in'; V.E.appendChild(x); void x.offsetWidth; x.style.opacity = 0; setTimeout(() => x.remove(), seg * 1000 + 300);
  [[38, 0, 7], [45, .9, 6.5], [53, 2, 5.5], [52, 3.2, 4.5], [81, 1.6, 3], [76, 4, 3]].forEach(([n, t, d]) => T.enAudio(T.vt + .1 + t, at => A.piano(n, n > 70 ? 22 : 30, at, d)));
}
async function mBienvenida() {
  const n = S_(), tipo = C.clase.tipo, k = G.d.ninos[n], nuevo = !k.conoce.cuaderno, rep = C.clase.repetida;
  const libro = !rep && ((tipo === 'preludio') || (n === 'sarah' && nuevo)), idA = tipo === 'preludio' ? 'b-c1-050' : 'b-c1-001', idB = tipo === 'preludio' ? 'b-c1-051' : 'b-c1-002';
  // en los planos de cine Bach es el personaje animado (boca con la voz) sobre el estudio, no un dibujo fijo
  ES({ fondo: 'estudio-dia', tira: 1, kb: false, bach: ['libro', 'g', 'der'] }); if (!libro) ninoPie(430);
  if (rep) { await bach('b-gen-035-' + sfx()); await bach('b-gen-038'); }
  else if (libro) { // planos de cine: 1 el estudio (zoom lento) · 2 primer plano del maestro
    V.zoomFondo(1.08, durVoz(idA) * .5); const p = bach(idA);
    T.en(durVoz(idA) * .55, () => { V.limpiarPj(); V.fondo('estudio-dia'); V.zoomFondo(1.12, durVoz(idA) * .5); V.persona('bach', 'de-pie', 640, 1900, -1153, 7); }); await p; // plano 2: primer plano del maestro (el mismo Bach, grande)
    ES({ fondo: 'estudio-dia', tira: 1, kb: false, bach: ['libro', 'g', 'der'] }); ninoPie(430);
  } else if (tipo === 'l1' || tipo === 'preludio') await bach('b-c1-094'); else if (/^p\d+$/.test(tipo)) await bach(tipo === 'p1' ? 'b-c1-050' : 'b-c1-094'); // las clases de la fábrica no repiten «hoy conocerás a MI»: cada una dice lo suyo en su propio guion
  await control({ pre: 'b-gen-021', aviso: '¿Se oye a Bach? Sube el volumen de la tablet.' }); await bach('b-gen-022');
  if (libro) { // 3 el recuerdo de 1720 con Friedemann (sepia, vela) · 4 la pluma · 5 el cuaderno nuevo con su nombre a pluma
    V.bach(null); V.limpiarPj(); V.fondo('libro-3'); entraDesdeNegro(2.6); await dormir(1.8); V.zoomFondo(1.08, durVoz(idB) * .4); const d = durVoz(idB);
    T.en(d * .4, () => { V.fondo('libro-4'); V.zoomFondo(1.06, d * .3); Sfx.suena('pluma'); }); T.en(d * .68, () => { V.fondo('libro-5'); });
    const pb = bach(idB); await dormir(d * .72);
    V.hoja('<div style="text-align:center;padding-top:70px"><div style="font:italic 700 34px \'Cormorant Garamond\',serif;color:#7a4a0e">Cuaderno de</div><div class="lin" id="nomEsc" style="font:700 italic 110px \'Cormorant Garamond\',serif;color:#2c1a0c;min-height:130px"></div></div>', { w: 560, h: 340, top: 120, left: '41%' });
    plumaEn($('#nomEsc'), NOMBRES[n], d * .26); await pb; A.selloPagina(); await dormir(1.4); V.hoja(null); k.conoce.cuaderno = true; G.guardar();
    ES({ fondo: 'estudio-dia', tira: 1, kb: false, bach: null }); ninoPie(430);
  } else if (tipo === 'l1' && n === 'david') await dormir(.5);
  A.padOn(3.5); // un pad muy suave apoya la preparación y la respiración
  // postura: cuatro gestos; Bach lo hace y lo dice, al lado el niño de la clase hace lo mismo, «Ahora tú.» y 3 s de silencio
  const parte = [['banco', 'banco', 'b-gen-p01'], ['pies', 'pies', n === 'david' ? 'b-gen-p02b' : 'b-gen-p02'], ['espalda', 'espalda', 'b-gen-p03'], ['mano', 'mano', 'b-gen-p04']];
  if (posturaCompleta(n, tipo)) {
    V.bach(null); V.limpiarPj();
    for (let i = 0; i < parte.length; i++) { posturaVista(parte[i][0], n); V.chips(parte.map(p => [p[0], p[1]]), i); V.palabras(parte[i][1], null); await bach(parte[i][2]); await dormir(i === 0 ? 3 : 2.1); } // «Ahora tú.» solo en el primer gesto; en los demás basta la instrucción
    quitaPostura(); V.bach('libro', 'g', 'der'); ninoPie(430);
  } else { V.bach('libro', 'g', 'der'); await bach('b-gen-011'); }
  V.chips(null); const pb5 = bach('b-gen-p05'); await respira(2); await pb5;
  await control({ pre: 'b-gen-p06-' + sfx() }); V.chips(null); A.padOff(3);
}

// ---------- 2 · Repaso ----------
async function mRepaso() {
  const n = S_(), R = G.d.ninos[n].reto = { fecha: Dia.hoy() };
  ES({ fondo: 'sala-dia', tira: 2, kb: { grande: true, lo: 48, hi: 84 }, bach: ['rodillas', 'm', 'der'] });
  if (n === 'sarah') {
    await bach('b-c1-003'); await bach('b-c1-004'); V.tic('posado', POS_TIC[0], POS_TIC[1], POS_TIC[2]);
    const r1 = await ej({ tag: 'reto DO×4 a tempo', notas: [60, 60, 60, 60], modo: 'tempo', bpm: 66, diag: true, pal: 'DO' }); C.clase.atajo = r1.ok; R.do4 = r1.aciertos + ' de 4 a tiempo';
    V.tic(null); V.palabras(null);
    // todos los DO del piano, de grave a agudo
    V.kb.mostrar(true, { grande: true, lo: G.d.calib.lo, hi: G.d.calib.hi }); await bach('b-c1-006'); V.kb.marcaDO(false);
    const lista = DOs(), hallados = new Set(); C.arr.esperando = lista.slice(); C.arr.paso = 'todos los DO'; C.arr.modo = 'diag-do'; C.arr.diag = true; C.arr.idx = 0; C.arr.serial = (C.arr.serial || 0) + 1;
    const fin = T.vt + 25; Quieto.parar();
    while (T.vt < fin && hallados.size < lista.length) { const ev = await Esc.sig(fin - T.vt); if (!ev) break; if (aporreando(ev)) { await aporreo(); continue; } if (ev.n % 12 === 0 && lista.includes(ev.n) && !hallados.has(ev.n)) { hallados.add(ev.n); V.kb.dorar(ev.n); C.arr.idx = hallados.size; } }
    R.doTodos = hallados.size + ' de ' + lista.length; await dormir(.8);
    V.kb.mostrar(true, { grande: true, lo: 48, hi: 84 }); V.kb.limpiar();
    await bach('b-c1-007'); let eco = 0;
    // «quiero oírte»: más ecos (≈ 1 min más). Primero DO RE MI y al revés; luego sube a FA y SOL (todo en la posición de cinco dedos)
    const ECOS = [[60, 62, 64], [64, 62, 60], [60, 62, 64], [64, 65, 67], [67, 65, 64], [62, 64, 65], [65, 64, 62], [60, 62, 64, 65]];
    for (const patron of ECOS) { if (patron === ECOS[3]) await bachOTexto('b-eco-001'); await clave(patron, { bpm: 72 }); const r = await ej({ tag: 'eco ' + patron.map(nom).join('-'), notas: patron, diag: true, espMax: 6 }); if (r.aciertos === patron.length) eco++; await dormir(.6); }
    R.ecos = eco + ' de ' + ECOS.length;
  } else {
    await bach('b-c1-003');
    const pasos = [['b-c1-095', 'DO del medio', 60], ['b-c1-058', 'DO grave', { pc: 0, lo: 24, hi: 59, hint: 48 }], ['b-c1-059', 'DO agudo', { pc: 0, lo: 61, hi: 108, hint: 72 }], ['b-c1-096', 'RE del medio', 62]]; let todos = true; R.partes = {};
    V.kb.mostrar(true, { grande: true, lo: 36, hi: 96 });
    for (const [id, nombre, spec] of pasos) { await bach(id); const r = await ej({ tag: 'repaso ' + nombre, notas: [spec], diag: true, espMax: 8 }); R.partes[nombre] = r.aciertos === 1; if (r.aciertos !== 1) todos = false; await dormir(.5); }
    // ecos cortos con DO y RE (lo que David ya sabe): él escucha y repite
    await bach('b-c1-007'); const ECOS_D = [[60, 62], [62, 60], [60, 60, 62], [62, 62, 60], [60, 62, 60]]; let ecoD = 0;
    for (const patron of ECOS_D) { await clave(patron, { bpm: 72 }); const r = await ej({ tag: 'eco ' + patron.map(nom).join('-'), notas: patron, diag: true, espMax: 7 }); if (r.aciertos === patron.length) ecoD++; await dormir(.6); }
    R.ecos = ecoD + ' de ' + ECOS_D.length;
    C.clase.atajo = todos;
  }
  V.bach('escribe', 'm', 'der'); await bach('b-c1-008'); A.pluma(); await dormir(.8);
}

// ---------- 3 · Lo nuevo: el pulso y la negra «tan» ----------
async function ticEntra(presentar) {
  const n = S_(); V.tic('vuela', -330, 200, .66); const d = V.pj.tic; d.style.transition = 'left 2.2s ease-out, top 2.2s ease-out, opacity .6s'; V.pj.ticp.style.opacity = 0;
  await dormir(.2); V.tic('vuela', 520, 232, .66); ticHola(); await dormir(2.2); V.tic('posado', POS_TIC[0], POS_TIC[1], POS_TIC[2]); d.style.transition = ''; G.d.ninos[n].conoce.tic = true; G.guardar();
}
async function mLoNuevo() {
  const n = S_(), tipo = C.clase.tipo, k = G.d.ninos[n], pres = !k.conoce.tic;
  ES({ fondo: 'sala-dia', tira: 3, kb: { grande: false, lo: 48, hi: 84 }, bach: ['libro', 'g', 'der'] });
  if (tipo === 'l1') {
    if (pres) { await bach('b-c1-009'); V.bach('canta', 'g', 'der'); const p = bach('b-c1-010'); await ticEntra(true); await p; } else { fondo(ticEntra(false)); await dormir(.3); }
    // Pedagogía: «palmas con los dedos» en vez de las palmas automáticas: toca cualquier tecla en cada tic, ocho veces
    V.bach('rodillas', 'm', 'der'); await bach('b-mp-001'); await dormir(.5);
    await ej({ tag: 'cualquier tecla ×8 con Tic', notas: new Array(8).fill(Object.assign(() => true, { hint: 60 })), modo: 'ritmo', pista: 'ninguna', parejo: .25, pistaFn: () => [] }); await dormir(.8);
    await bach('b-c1-014'); V.bach('canta', 'm', 'der'); for (let v = 0; v < 3; v++) await canto('c-01', [[48, 1], [48, 1], [48, 1], [48, 1]], { tic: true, alNota: i => V.palabras(['tan', 'tan', 'tan', 'tan'], i), pos: [300, 250] });
    V.palabras(null); V.bach('libro', 'm', 'der'); await bach('b-c1-015'); V.kb.pista([60], true); await clave([60, 60, 60, 60], { bpm: 66, dejar: false, brillo: true, tic: true }); V.kb.pista([]);
    V.bach('rodillas', 'm', 'der');
    let r;
    if (!C.clase.atajo) { await bach('b-c1-016'); r = await ej({ tag: 'DO×4 espera', notas: [60, 60, 60, 60], modo: 'espera', pista: 'sigue', pal: 'DO' }); }
    await bach('b-c1-017'); r = await ej({ tag: 'DO×4 a tu ritmo', notas: [60, 60, 60, 60], modo: 'ritmo', pista: 'tenue', pal: 'DO', parejo: .2 });
    await bach('b-c1-018'); r = await ej({ tag: 'DO×4 a tempo', notas: [60, 60, 60, 60], modo: 'tempo', bpm: 66, pal: 'DO' });
    // sobre cada DO que tocó aparece una negra, en el ritmo en que la tocó
    V.bach('libro', 'm', 'der'); const ts = (r.tiempos && r.tiempos.length ? r.tiempos : [0, 1, 2, 3]); const t0 = ts[0], esc = ts.length > 1 ? 440 / Math.max(.5, ts[ts.length - 1] - t0) : 140;
    V.hoja('<div id="negras" style="position:relative;height:100%"></div>', { w: 560, h: 220, top: 150, left: '32%' }); V.palabras('tan', null);
    const bachP = bach('b-c1-019'); for (let i = 0; i < ts.length; i++) { const e = el('div', '', $('#negras'), SVG.negra); e.style.cssText = 'position:absolute;width:44px;height:110px;left:' + (60 + (ts[i] - t0) * esc) + 'px;top:50px;opacity:0;transition:opacity .6s'; setTimeout(() => e.style.opacity = 1, 30 * i); await dormir(.5); }
    await bachP; await dormir(.8); V.hoja(null); V.palabras(null);
  } else { // Preludio: cuerpo (§3.2)
    ES({ fondo: 'sala-dia', tira: 2, kb: { lo: 48, hi: 84 }, bach: ['libro', 'g', 'der'] });
    await bach('b-c1-009'); V.bach('canta', 'g', 'der'); const p = bach('b-c1-010'); await ticEntra(true); await p; V.bach('rodillas', 'm', 'der');
    await bach('b-c1-011'); await pulso(66, 12); await bach('b-c1-012'); await pulso(48, 8); await bach('b-c1-013'); await pulso(76, 12);
    V.bach('rodillas', 'm', 'der'); await bach('b-mp-008'); await dormir(1);
    await ej({ tag: 'cualquier tecla ×8 con Tic', notas: new Array(8).fill(Object.assign(() => true, { hint: 60 })), modo: 'ritmo', pista: 'ninguna', parejo: .25, pistaFn: () => [] });
    await bach('b-c1-063'); await dormir(.5);
  }
}
async function mVecinas() { // 2.3b
  const n = S_(); ES({ fondo: 'sala-dia', tira: 3, kb: { lo: 48, hi: 84 }, bach: ['libro', 'g', 'der'], tic: ['posado', POS_TIC[0], POS_TIC[1], POS_TIC[2]] });
  const seq = bach('b-c1-079'); for (let i = 0; i < 3; i++) { V.kb.pista([60 + [0, 2, 4][i]], true); V.palabras(['DO', 'RE', 'MI'], i); await dormir(.9); } await seq; V.kb.pista([]); V.palabras(['DO', 'RE', 'MI']);
  V.bach('canta', 'm', 'der'); await canto('c-04', [[48, 1], [50, 1], [52, 1], [50, 1], [48, 1]], { alNota: (i, nn) => { V.kb.pista([nn + 12], true); V.palabras(['DO', 'RE', 'MI'], [0, 1, 2, 1, 0][i]); }, pos: [300, 230] }); V.kb.pista([]);
  V.bach('libro', 'm', 'der'); await bach('b-c1-080'); V.kb.dedos({ 60: 1, 62: 2, 64: 3 }); V.hoja('<div style="width:200px;height:200px;margin:6px auto">' + SVG.manoHoja([1, 2, 3]) + '</div>', { w: 260, h: 260, top: 120, left: '30%' });
  await dormir(1.6); V.hoja(null);
  V.bach('rodillas', 'm', 'der'); let r = await ej({ tag: 'DO RE MI espera', notas: [60, 62, 64], pal: ['DO', 'RE', 'MI'], pista: 'sigue' });
  await bach('b-c1-093'); await ej({ tag: 'DO RE MI RE DO a tu ritmo', notas: [60, 62, 64, 62, 60], modo: 'ritmo', pista: 'tenue', pal: ['DO', 'RE', 'MI', 'RE', 'DO'], parejo: .2 });
}

// ---------- 4 · La guía en papel: UNA hoja por niño y por lección (la misma de la guía imprimible), sobre el escritorio ----------
// La hoja se dibuja por código (guia/hojas.js): nombre del niño, las dos manos en línea con bolitas, figuras, teclado. Bach habla con sus voces;
// cualquier tecla = «terminé» (aviso suave a los 3 min, pausa a los 4); tras la espera, la clase sigue.
const HOJA_POS = { w: 452, h: 640, top: 146, left: '50%', clase: 'a4' };
// la guía por bloques: a la izquierda la hoja entera (el bloque activo con marco dorado, los demás atenuados); a su lado, ese bloque en grande
function guiaVista(id, i) {
  let g = document.getElementById('guia-vista'); if (!g) { g = document.createElement('div'); g.id = 'guia-vista'; V.E.appendChild(g); }
  const t = Hojas.MARCOS[i][0], a = Hojas.MARCOS[i][1], hP = Math.min(V.H - 150, 470), wP = hP * 210 / 297, wB = 600, hB = wB * (a + 6) / 210;
  g.style.cssText = 'position:absolute;left:0;top:0;width:1000px;height:' + V.H + 'px;z-index:12;pointer-events:none';
  g.innerHTML = '<div style="position:absolute;left:34px;top:120px;width:' + wP + 'px;height:' + hP + 'px;background:#fff;border:3px solid #c9971a;border-radius:6px;box-shadow:0 8px 18px rgba(0,0,0,.4)">' + Hojas.svg(id, { base: 'arte/', activo: i }) + '</div>'
    + '<div style="position:absolute;left:' + (wP + 70) + 'px;top:150px;width:' + wB + 'px;height:' + hB + 'px;background:#fff;border:3px solid #c9971a;border-radius:10px;box-shadow:0 8px 18px rgba(0,0,0,.4);overflow:hidden">' + Hojas.svg(id, { base: 'arte/', vb: '0 ' + (t - 3) + ' 210 ' + (a + 6) }) + '</div>';
  A.pagina();
}
const guiaQuita = () => { const g = document.getElementById('guia-vista'); if (g) g.remove(); };
// la frase del bloque: con su audio si existe; si no, el texto en pantalla (mientras llegan los audios nuevos)
const decirBloque = id => bachOTexto(id);
function hojaGuia(id) { V.hoja('<div class="hj">' + Hojas.svg(id, { base: 'arte/' }) + '</div>', HOJA_POS); A.pagina(); }
// la espera de la hoja: cualquier tecla = «terminé». Antes de 20 s: b-c1-024. Sin tecla: 3 min b-gen-029 (pregunta suave); 4 min: «quieto».
async function esperaHoja() {
  C.arr.idx = 0; C.arr.esperando = [60]; C.arr.modo = 'guia'; C.arr.paso = 'guia hoja'; C.arr.guiaMin = 22; C.arr.diag = false; C.arr.serial = (C.arr.serial || 0) + 1; const t0 = T.vt; Quieto.poner([[240, 3]]);
  const dicho29 = T.en(180, () => fondo(bach('b-gen-029'))); let antes = false;
  Esc.armado = true; await bach('b-c1-022');
  for (;;) { const ev = await Esc.sig(); if (!ev) continue; if (T.vt - t0 < 20 && !antes) { antes = true; await bach('b-c1-024'); continue; } break; }
  T.cancelar(dicho29); if (C.manos) C.manos.ult = null; Quieto.parar(); C.arr.guiaMin = 0; C.arr.modo = null; lg('hoja-lista', { i: 1 });
}
// reloj de piano: el tiempo de clase menos la Hora del lápiz (los 15 min son solo de piano)
const pianoT = () => T.vt - (reg().t0 != null ? reg().t0 : T.vt) - (reg().lapiz || 0);
async function mGuia() {
  const n = S_(), tipo = C.clase.tipo, id = Hojas.idDe(n, tipo), tLapiz0 = T.vt; if (C.manos) C.manos.ult = null;
  ES({ fondo: 'rincon-dia', tira: 4, kb: false, bach: ['escribe', 'm', 'der'] });
  if (tipo === 'l1') {
    await bach('b-c1-103'); // Hora del lápiz: tres hojitas, una por una: Bach explica, el niño lo hace y toca una tecla
    for (let i = 0; i < 3; i++) { guiaVista(id, i); if (i === 0) await bach('b-c1-104-' + sfx()); else await decirBloque(i === 1 ? (n === 'david' ? 'b-gui-004' : 'b-gui-003') : 'b-gui-005'); await esperaHoja(); }
    reg().lapiz = (reg().lapiz || 0) + (T.vt - tLapiz0);
    guiaQuita(); V.hoja(null);
    V.bach('libro', 'm', 'der'); await bach('b-c1-081'); V.hoja('<div style="width:240px;height:230px;margin:10px auto">' + SVG.manoHoja([1, 2, 3]) + '</div>', { w: 300, h: 270, top: 110, left: '32%' }); V.kb.mostrar(true, { lo: 48, hi: 84 }); V.kb.dedos({ 60: 1, 62: 2, 64: 3 }); await ej({ tag: 'DO RE MI con los dedos 1-2-3', notas: [60, 62, 64], pal: ['DO', 'RE', 'MI'], pista: 'sigue', quieto: [[20, 1], [60, 2], [180, 3]] }); V.hoja(null);
  } else {
    await bach('b-mp-004'); // la hoja de David, bloque por bloque: estrellas en los DO · rodear DO y RE · pintar las palmas
    const bl = ['b-mp-005', 'b-gui-001', 'b-gui-002'];
    for (let i = 0; i < 3; i++) { guiaVista(id, i); await decirBloque(bl[i]); await esperaHoja(); }
    reg().lapiz = (reg().lapiz || 0) + (T.vt - tLapiz0);
    guiaQuita(); V.hoja(null);
  }
}

// ---------- 5 · Práctica dirigida (L1) ----------
async function mPractica() {
  ES({ fondo: 'sala-tarde', tira: 5, kb: { lo: 48, hi: 84 }, bach: null, tic: ['posado', POS_TIC[0], POS_TIC[1], POS_TIC[2]] });
  const ini = T.vt, bachDijo = { v: false }; const r = [];
  const MI_MI_RE_RE = [[76, 1], [76, 1], [74, 1], [74, 1]];
  const rondas = [
    { id: 'b-c1-032', tag: 'r1 DO dedo 1', notas: [60, 60, 60, 60], modo: 'tempo', pal: 'DO', dedos: { 60: 1 } },
    { id: 'b-c1-082', tag: 'r2 RE dedo 2', notas: [62, 62, 62, 62], modo: 'tempo', pal: 'RE', dedos: { 62: 2 } },
    { id: 'b-c1-083', tag: 'r3 MI suave', notas: [64, 64, 64, 64], modo: 'tempo', pal: 'MI · p suave', dedos: { 64: 3 }, fuerza: { max: 55 } },
    { id: 'b-c1-084', tag: 'r4 DO RE MI RE', notas: [60, 62, 64, 62], modo: 'ritmo', pal: ['DO', 'RE', 'MI', 'RE'], pista: 'sigue' },
    { id: 'b-c1-085', tag: 'r5 MI MI RE RE (Mozart)', notas: [64, 64, 62, 62], modo: 'tempo', pal: ['MI', 'MI', 'RE', 'RE'], part: true },
    { id: 'b-c1-086', tag: 'r6 MI MI RE RE agudos', notas: [76, 76, 74, 74], modo: 'tempo', pal: ['MI', 'MI', 'RE', 'RE'], fuerza: { min: 80, max: 115 }, alto: true },
    { id: 'b-c1-035', tag: 'r7 DO RE MI RE a 72', notas: [60, 62, 64, 62], modo: 'tempo', bpm: 72, pal: ['DO', 'RE', 'MI', 'RE'], pista: 'sigue' },
  ];
  let mejor = null;
  for (let i = 0; i < rondas.length; i++) {
    const c = rondas[i]; if (i > 0 && i !== 4 && i < 5 && pianoT() >= 9.5 * 60) { lg('practica-corta', { ronda: i + 1 }); continue; } /* la ronda 5 (prepara el dúo) nunca se salta */ if (i === 5 && pianoT() >= 10 * 60) { lg('practica-corta', { ronda: 6 }); continue; } if (i === 6 && pianoT() >= 10.5 * 60) break;
    V.kb.dedos(c.dedos || null); V.kb.limpiar(['piz', 'ten']);
    V.palabras(null);
    if (c.part) V.partitura({ medidas: [[[76, 1], [76, 1]], [[74, 1], [74, 1]]], sinCompas: false, cuantos: 2, yIni: 70, titulo: 'Mozart, K. 265 (ejercicio)', desde: 0 }, { top: 150, h: 190, w: 620 }); else V.partitura(null);
    if (c.part) { Part.dor = new Set(['0:0', '0:1', '1:0', '1:1']); Part.dibujar(); }
    if (c.alto) V.kb.mostrar(true, { lo: 60, hi: 84 }); else V.kb.mostrar(true, { lo: 48, hi: 84 });
    await bach(c.id, { quedar: false });
    const res = await ej(Object.assign({ pista: 'tenue' }, c)); r.push(res);
    if (i === 2 && res.ok && !res.fuerzaMala && !bachDijo.v) { bachDijo.v = true; await bach('b-c1-061'); }
    if (i === 4 && res.ok && !bachDijo.v) { bachDijo.v = true; await bach('b-c1-062'); }
  }
  V.partitura(null); V.kb.dedos(null); V.kb.mostrar(true, { lo: 48, hi: 84 });
}

// ---------- escuchar a Mozart: el tema completo con su partitura, sin que el niño toque (salida del aporreo y «¿tocamos otra vez?») ----------
async function escucharMozart() {
  const K = MUSICA.k265; V.bach(null); V.tic(null); V.palabras(null); V.est.duo = true; Esc.limpiar(); A.silencio();
  V.partitura({ medidas: K.rh, desde: 0, cuantos: 8, titulo: 'Mozart · 12 variaciones K. 265 · tema', yIni: 46, sep: 118 }, PART_DUO);
  await Duo.tocarTodo(); V.partitura(null); V.est.duo = false;
}
// ---------- 6 · Música de verdad: el dúo con Mozart ----------
function frasaA(c0, c1) { const K = MUSICA.k265, r = []; for (let c = c0; c < c1; c++) K.rh[c].forEach(([n, d]) => r.push([n - 12, d])); return r; }
async function cantoFraseA(vol) {
  const K = MUSICA.k265, b = 60 / 72; V.partitura({ medidas: K.rh, desde: 0, cuantos: 8, titulo: 'la, la, la…', yIni: 46, sep: 118 }, V.est.duo ? PART_DUO : PART_CHICA); Part.set({ comp: 0 });
  Duo.trecho(0, 8, T.vt + .25, new Set(K.rh.slice(0, 8).flatMap((m, c) => m.map((_, i) => c + ':' + i))), c => Part.set({ comp: c }), { lh: 30 }); // Mozart acompaña muy suave (mano izquierda) y la melodía se oye clara
  await canto('c-03', frasaA(0, 8), { bpm: 72, vol: Math.min(1, (vol || .8) * 1.3), pos: [380, 320] });
  Part.set({ comp: -1 });
}
// la escena del dúo: fondo sin gente (sala-tarde), solo el niño que toca (pequeño, abajo a la izquierda, con su respiración) y las frases en cartela abajo a la derecha
function escenaDuo(n, conPartitura) {
  ES({ fondo: 'sala-tarde', tira: 6, kb: { lo: 48, hi: 84 }, bach: null }); V.est.duo = true; V.est.cartelaArriba = false;
  if (Part.cv) { Part.cv.style.transition = 'none'; Part.cv.style.opacity = 0; void Part.cv.offsetWidth; Part.cv.style.transition = ''; } // la partitura grande anterior no se desvanece detrás del niño, que aquí es grande
  const alto = conPartitura ? Math.round(V.H * .52) : 340, bot = V.H - V.kbTop() - 6; // el niño a la izquierda, a la misma escala que Mozart (52 % del alto)
  const e = V.persona(n, 'de-pie', conPartitura ? 118 : 118, alto, bot, 12); if (!e) V.sp('nino', SP[n].pie, 40, 0, conPartitura ? 190 : 160, { bottom: V.H - V.kbTop() - 2, z: 7 });
}
// Estrellita completa, guiada: la tecla que brilla es la que sigue; el niño toca la melodía entera (3 partes) aunque la perfeccione después y Mozart le va acompañando
const L1ish = t => t === 'l1' || !!(typeof LECCIONES !== 'undefined' && LECCIONES[t] && LECCIONES[t].l1like); /* la fábrica: las clases por datos siguen el camino de la lección 1 */
async function guiadaCompleta() { const l1 = L1ish(C.clase.tipo); try { V.tic('vuela', 585, 470, .28); if (V.est.tic) V.est.tic.cuenta = true; } catch (e) { } /* Bach dice «Tic cuenta»: Tic se ve en pantalla contando */ const r1 = await rondaCapa(l1 ? 3 : 2, l1 ? 'b-c1-120' : 'b-c1-123'); await bach('b-gen-040'); const r2 = await rondaCapa(3, null); try { V.tic(null); } catch (e) { } return [r1, r2]; } // Daniel: Estrellita una vez más al final, «otra vez, con calma»
// ---------- 2.2 · Estrellita completa en tres capas (guion 8-dic): luz → una luz por frase → de memoria ----------
const PRIMERAS = [0, 4, 8, 12, 16, 20];
async function rondaCapa(capa, id, hasta) {
  const K = MUSICA.k265, notas = []; for (let c = 0; c < (hasta || 24); c++) K.rh[c].forEach(([n, d], i) => { notas.push({ c, i, n, ini: PRIMERAS.includes(c) && i === 0 }); });
  const R = { aciertos: 0, ayuda: 0, tocadas: 0, total: notas.length }; Part.est = {};
  V.partitura({ medidas: K.rh, desde: 0, cuantos: 8, titulo: 'Estrellita · Mozart, K. 265', yIni: 46, sep: 118 }, V.est.duo ? PART_DUO : PART_POS); Part.dor = new Set(); Part.dibujar();
  if (id) await bachOTexto(id);
  C.arr.esperando = notas.map(d => d.n - 12); C.arr.paso = 'capa ' + capa; C.arr.modo = 'duo'; C.arr.diag = false; C.arr.serial = (C.arr.serial || 0) + 1;
  Quieto.poner([[20, 1], [60, 2], [180, 3]]); let i = 0, esp = 0; const ESPERA = (S_() === 'david' && capa > 1) ? 2 : 4; /* David (4 años): la ayuda llega a los 2 s, no a los 4 */ const fallo = new Set(); Esc.cola.length = 0; if (!id) { bach('b-luz-001'); V.aviso('Toca la tecla que brilla, una tras otra'); }
  const luz = () => { C.arr.idx = i; const d = notas[i]; /* luces (Daniel 15-dic): David las ve hasta el final; Sarah, una por compás en la capa 2 y dos por línea (compases 1.º y 3.º) en la capa 3 */ const dav = S_() === 'david'; /* David: capa 2 una de cada dos notas, capa 3 la primera de cada compás (nunca todas); si se detiene, la ayuda llega a los 2 s */ const ver = capa === 1 || (dav && capa === 2 && d && d.i % 2 === 0) || (dav && capa === 3 && d && d.i === 0) || (!dav && capa === 2 && d && d.i === 0) || (!dav && capa === 3 && d && d.i === 0 && d.c % 2 === 0) || esp >= ESPERA; V.kb.pista(d && ver ? [d.n - 12] : [], true); if (d) { const dd = d.c - (d.c % 8); Part.set({ desde: dd, comp: d.c }); } };
  luz();
  while (i < notas.length) {
    const ev = await Esc.sig(ESPERA);
    if (!ev) { esp += ESPERA; if (esp >= ESPERA && capa > 1) { luz(); R.ayuda += esp === ESPERA ? 1 : 0; } continue; }
    esp = 0;
    const d = notas[i]; R.tocadas++;
    if (ev.n >= 60 && ev.n <= 83 && ev.n % 12 === (d.n - 12) % 12) {
      if (!fallo.has(i)) R.aciertos++; Part.marca(d.c, d.i, fallo.has(i) ? 'mal' : 'ok'); const lh = K.lh[d.c][d.i]; if (lh) T.enAudio(T.vt + .02, at => A.piano(lh[0], 46, at, 1.2));
      i++; luz();
    } else { if (!fallo.has(i)) { fallo.add(i); if (capa > 1) R.ayuda++; } V.kb.mal(ev.n); await dormir(.5); V.kb.pista([d.n - 12], true); }
  }
  Quieto.parar(); V.kb.pista([]); V.aviso(null); await dormir(1.3);
  V.palabras(S_() === 'sarah' ? R.aciertos + ' de ' + R.total : '¡Muy bien!'); await dormir(1.8); V.palabras(null);
  return R;
}
async function ancla(id, nota, nombre) {
  await bachOTexto(id); Esc.cola.length = 0; V.aviso('Toca ' + nombre + ' una vez'); V.kb.pista([nota], true); C.arr.esperando = [nota]; C.arr.paso = 'ancla ' + nombre; C.arr.modo = 'diag'; C.arr.diag = true; C.arr.idx = 0; C.arr.serial = (C.arr.serial || 0) + 1;
  const fin = T.vt + 8; while (T.vt < fin) { const ev = await Esc.sig(fin - T.vt); if (!ev) break; if (ev.n >= 60 && ev.n <= 83) break; }
  V.kb.pista([]); V.aviso(null); V.palabras(nombre); await dormir(1.6); V.palabras(null);
}
async function mEstrellita() {
  const n = S_(); ES({ fondo: 'sala-dia', tira: 2, kb: { grande: false, lo: 48, hi: 84 }, bach: null });
  const reg_ = []; 
  reg_.push(await rondaCapa(1, 'b-c1-108')); await ancla('b-c1-112', 60, 'DO');
  reg_.push(await rondaCapa(2, 'b-c1-110')); await ancla('b-c1-113', 62, 'RE');
  reg_.push(await rondaCapa(3, 'b-c1-111')); await ancla('b-c1-114', 64, 'MI');
  V.partitura(null); (reg().capas = reg_.map(r => r.aciertos + '/' + r.total + (r.ayuda ? ' ayuda ' + r.ayuda : '')));
  if (reg_[2].ayuda === 0 && reg_[2].aciertos / reg_[2].total >= .8) reg().deMemoria = true;
}
async function mMozart() {
  const n = S_(), tipo = C.clase.tipo, k = G.d.ninos[n], conoce = k.conoce.mozart, K = MUSICA.k265, rep = C.clase.repetida;
  Grab.inicio(); escenaDuo(n, true);
  if (!conoce) await bach('b-c1-037');
  // Mozart entra GRANDE, como un invitado importante (cuerpo entero, a la derecha, con la boca animada) y se retira cuando sale la partitura
  const gm = V.persona('mozart', 'de-pie', 1162, Math.round(V.H * .52), V.H - V.kbTop() - 6, 14); if (gm) { gm.style.opacity = 0; gm.style.transform = 'translateX(60px)'; gm.style.transition = 'opacity .3s, transform .5s ease-out'; void gm.offsetWidth; gm.style.opacity = 1; gm.style.transform = ''; V.venia('mozart', -7); }
  if (!conoce) { await moz('m-c1-001-' + sfx(), { pausa: .3 }); await moz('m-c1-002'); } else await moz('m-gen-002');
    k.conoce.mozart = true; G.guardar();
  const L1 = L1ish(tipo);
  if (L1) V.partitura({ medidas: K.rh, desde: 0, cuantos: 8, titulo: 'Mozart · 12 variaciones K. 265 · tema', yIni: 46, sep: 118 }, PART_DUO), Part.dor = new Set(['5:0', '5:1', '6:0', '6:1', '7:0', '10:0', '10:1', '11:0', '11:1', '21:0', '21:1', '22:0', '22:1', '23:0']), Part.dibujar(); else { V.partitura({ medidas: K.rh, desde: 0, cuantos: 8, titulo: 'Mozart · 12 variaciones K. 265 · tema', yIni: 46, sep: 118 }, PART_DUO); Part.dor = new Set(['21:0', '21:1', '22:0']); Part.dibujar(); } // David también ve la partitura: en oro, su «RE RE DO» del final
  if (C.duoDatos) await Fabrica.duoAntes(C.duoDatos);
  await bach('b-mp-002'); await Duo.tocarTodo(8); // solo la primera frase (8 compases): menos escuchar, más tocar; el tema completo se oye al final de la clase
  const notasL1 = [{ c: 5, i: 0, n: 76 }, { c: 5, i: 1, n: 76 }, { c: 6, i: 0, n: 74 }, { c: 6, i: 1, n: 74 }, { c: 7, i: 0, n: 72 }];
  const notasD = [{ c: 6, i: 0, n: 74 }, { c: 6, i: 1, n: 74 }, { c: 7, i: 0, n: 72 }];
  let res = [];
  if (L1) {
    await bach('b-c1-039'); await cantoFraseA(.8);
    V.bach(null); // una sola indicación para la última vuelta (b-c1-120): lo demás ya se explicó en las capas
    res.push(...await guiadaCompleta()); const tercera = { entro: true };
    await moz('m-c1-003'); if (n === 'david' || tercera.entro) await bach('b-c1-101'); // si Sarah no entró a la tercera, Bach omite b-c1-101
    if (C.clase.atajo) { V.palabras(['un', 'dos', '·', 'un', 'dos']); await dormir(1.5); V.palabras(null); res.push(await Duo.entrada({ base: 0, c0: 5, notas: notasL1, id4: 'b-c1-041' })); await moz('m-c1-004'); }
  } else {
    res.push(...await guiadaCompleta()); await moz('m-c1-003'); await bach('b-c1-101');
  }
  k.grab = Grab.fin(); G.d.ninos[n].grab = k.grab.slice(0, 400); (reg().duo = res.map(r => r.aciertos + '/' + (r.tocadas || 0)));
  V.partitura(null); V.palabras(null); V.cartelaOculta(); G.guardar();
  if (gm) { V.venia('mozart', -7); await dormir(1.9); gm.style.transition = 'opacity .3s, transform .4s ease-in'; gm.style.transform = 'translateX(60px)'; gm.style.opacity = 0; await dormir(.4); } // Mozart saluda con la venia y sale
}

// ---------- 7 · Cierre ----------
function paginaHTML(tipo, n) {
  const CD = C.cierreDatos; if (CD) { const dib = '<div class="dib" style="display:flex;gap:26px;align-items:center">' + (CD.dib === 'corazon' ? '<svg viewBox="0 0 60 56" style="height:70px"><path d="M30 52C6 34 2 18 12 8c8-7 15-2 18 6 3-8 10-13 18-6 10 10 6 26-18 44z" fill="#c9971a" stroke="#1b1626" stroke-width="3"/></svg>' : CD.dib === 'blanca' ? '<svg viewBox="0 0 60 80" style="height:76px"><ellipse cx="22" cy="62" rx="16" ry="11" fill="#fffdf3" stroke="#1b1626" stroke-width="4" transform="rotate(-20 22 62)"/><line x1="37" y1="58" x2="37" y2="8" stroke="#1b1626" stroke-width="4"/></svg><div style="font:700 34px Andika,sans-serif;color:#1d3a8a;border:3px solid #c9971a;border-radius:10px;padding:2px 12px">taaan</div>' : CD.dib === 'silencio' ? '<div style="height:76px;width:34px">' + SVGS.silencio + '</div><div style="font:700 34px Andika,sans-serif;color:#1d3a8a;border:3px solid #c9971a;border-radius:10px;padding:2px 12px">silencio</div>' : '') + '</div>'; return { titulo: CD.titulo, hoy: CD.textoHoy, prox: CD.textoProx, html: '<h2>' + CD.titulo + '</h2><div class="lin" id="l-hoy"></div>' + dib + '<div class="lin" id="l-prox"></div><div class="selloesp">aquí, el sello<br>del viernes</div>' }; }
  const l1 = tipo === 'l1', titulo = l1 ? 'Lección 1' : 'Preludio';
  const hoy = l1 ? (n === 'david' ? 'Hoy: MI y la negra, que dice tan.' : 'Hoy: el pulso, DO, RE y MI.') : 'Hoy: dónde vive DO y su vecina RE.';
  const prox = l1 ? 'Próxima lección: la nota larga.' : 'Próxima lección: MI, y una nota que se dice tan.';
  const dib = l1 ? '<div class="dib" style="display:flex;gap:26px;align-items:center"><div style="height:70px;width:30px">' + SVG.negra + '</div>' + ['DO', 'RE', 'MI'].map(x => '<div style="font:700 34px Andika,sans-serif;color:#1d3a8a;border:3px solid #c9971a;border-radius:10px;padding:2px 12px">' + x + '</div>').join('') + '</div>' :
    '<div class="dib"><svg viewBox="0 0 300 80" style="height:76px"><rect x="10" y="6" width="50" height="68" fill="#fffdf3" stroke="#3b2412" stroke-width="2"/><rect x="60" y="6" width="50" height="68" fill="#ffe48a" stroke="#3b2412" stroke-width="2"/><rect x="110" y="6" width="50" height="68" fill="#fffdf3" stroke="#3b2412" stroke-width="2"/><rect x="46" y="6" width="28" height="42" fill="#2a1a0a"/><rect x="96" y="6" width="28" height="42" fill="#2a1a0a"/><text x="35" y="66" font-family="Andika" font-weight="700" font-size="20" fill="#1d3a8a" text-anchor="middle">DO</text><text x="85" y="66" font-family="Andika" font-weight="700" font-size="20" fill="#1d3a8a" text-anchor="middle">RE</text></svg></div>';
  return { titulo, hoy, prox, html: '<h2>' + titulo + '</h2><div class="lin" id="l-hoy"></div>' + dib + '<div class="lin" id="l-prox"></div><div class="selloesp">aquí, el sello<br>del viernes</div>' };
}
const ESTRELLA = '<svg viewBox="0 0 50 48"><path d="M25 3l6.6 14.2 15.4 1.9-11.4 10.6 3 15.3L25 37.2 11.4 45l3-15.3L3 19.1l15.4-1.9z" fill="#e8b33c" stroke="#a97a14" stroke-width="2.4" stroke-linejoin="round"/><path d="M25 9l4.6 10 8.4 1" fill="none" stroke="#fff2b8" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>';
const fechaLarga = () => { try { const d = new Date(Dia.hoy() + 'T12:00:00'); return d.getDate() + ' de ' + ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getMonth()] + ' de ' + d.getFullYear(); } catch (e) { return ''; } };
// estrellas del día: 3 si todo quedó dominado, 2 si casi, 1 si practicó
const estrellasDe = r => { const n = (r.aporreos || []).length; return r.deMemoria || (!r.capas && n === 0) ? 3 : n <= 2 ? 2 : 1; };
// ---------- el premio final (~9 s; se salta con una tecla tras 3 s): sello JSB que cae, estrellas, aplauso de los personajes, la página del cuaderno con la cinta y la venia del niño ----------
async function premioFinal(P, n, card, cardTop) {
  const E = $('#premio'), top = cardTop, floor = Math.round(V.H * .88), vivo = { si: true }, red = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const en = (seg, f) => T.en(seg, () => { if (vivo.si) f(); });
  const sx = 657 + 589 - 98, sy = top + 560 - 86, estr = estrellasDe(C.clase.reg);
  // el sello JSB: cae desde arriba sobre la esquina de la tarjeta (1,6 → 1 con rebote, 350 ms), onda de lacre
  const lacre = el('div', 'lacre', E, 'JSB'); lacre.style.left = sx + 'px'; lacre.style.top = sy + 'px'; const onda = el('div', 'onda', E); onda.style.left = sx + 'px'; onda.style.top = sy + 'px';
  // estrellas: 7 salen del sello en abanico, giran 90° y se desvanecen en 1,4 s
  const sg = [];
  for (let i = 0; i < 7; i++) { const e = el('div', 'est7', E, ESTRELLA); const ang = (-90 + (i - 3) * 24) * Math.PI / 180, r = 150 + (i % 3) * 40; e.style.left = sx + 'px'; e.style.top = sy + 'px'; const sz = 18 + (i * 5) % 11; e.style.width = e.style.height = sz + 'px'; e.style.margin = (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px'; e.style.setProperty('--dx', (Math.cos(ang) * r).toFixed(0) + 'px'); e.style.setProperty('--dy', (Math.sin(ang) * r).toFixed(0) + 'px'); sg.push(e); }
  // los personajes: la tarima, la sombra de contacto y los tres aplaudiendo (láminas de «aplaude»)
  const tar = el('div', '', E); tar.style.cssText = 'position:absolute;left:-20px;top:' + floor + 'px;width:690px;height:' + (V.H - floor + 40) + 'px;border-radius:0 26px 0 0;background:linear-gradient(#a9743a,#6a4220 14%,#3f2711);border-top:5px solid #e0b25a;box-shadow:0 -6px 16px rgba(0,0,0,.4);opacity:0;transition:opacity .4s';
  const gente = []; const pon = (sp, x, alto, alza, cls) => { const w = alto * sp.w / sp.h, d = el('div', 'pj ' + cls, E); d.style.cssText += ';left:' + x + 'px;top:' + (floor - alto + 8 - alza) + 'px;width:' + w + 'px;height:' + alto + 'px;opacity:0'; d.innerHTML = '<div class="im" style="background-image:url(' + sp.url + ')"></div>'; const sh = el('div', 'sombrap', E); sh.style.cssText += ';left:' + (x + w * .12) + 'px;top:' + (floor - 12) + 'px;width:' + (w * .76 * (alza ? .55 : 1)) + 'px;opacity:0;transition:opacity .4s'; gente.push([d, sh]); return d; };
  const h = V.H; const hb = Math.round(h * .5), hm = Math.round(h * .46), ht = Math.round(h * .26);
  const dB = pon(SP.ap.bach, 18, hb, 0, 'bach'), dT = pon(SP.ap.tic, 300, ht, 70, 'tic'), dM = pon(SP.ap.mozart, 420, hm, 0, 'mozart');
  dM.style.zIndex = 2; dB.style.zIndex = 1;
  // la página del cuaderno de hoy, en miniatura, con la pluma que escribe el nombre y la fecha, y la cinta dorada
  const mini = el('div', 'mini', card, '<div class="nom">' + NOMBRES[n] + '</div><div class="fecha">' + fechaLarga() + '</div><svg class="pluma" viewBox="0 0 64 64"><path d="M52 6C34 8 20 22 16 44l-6 12 4 2 6-10C42 46 54 28 52 6z" fill="#f3ead0" stroke="#3b2412" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 46C26 34 36 24 48 12" stroke="#3b2412" stroke-width="2" fill="none"/></svg>');
  const cinta = el('div', 'cinta', card, '<svg viewBox="0 0 150 130" width="150" height="130"><path d="M75 72C48 38 18 22 14 48c-3 20 40 24 61 24zM75 72c27-34 57-50 61-24 3 20-40 24-61 24z"/><path d="M75 72c-8 22-14 38-22 52M75 72c8 22 14 38 24 52"/></svg>'); cinta.style.bottom = '168px'; cinta.style.right = '24px';
  const nom = mini.querySelector('.nom'), fec = mini.querySelector('.fecha'), plu = mini.querySelector('.pluma');
  const cuadros = [...card.querySelectorAll('.estr svg')];
  // t=0,6 s: cae el sello (sonido de sello de página)
  en(.6, () => { lacre.classList.add('cae'); A.selloPagina(); en(.3, () => { onda.classList.add('va'); }); lg('premio-sello', {}); });
  // t=1,0: estrellas en abanico; t=1,2: las 3 estrellas quietas bajo el título (las que no ganó, apagadas)
  en(1, () => { sg.forEach(e => e.classList.add('va')); A.feliz(); });
  en(1.3, () => { cuadros.forEach((c, i) => { c.classList.toggle('vacia', i >= estr); c.classList.add('on'); }); });
  // t=1,4: aplauso de los personajes (alternan «manos juntas» y «manos abiertas» cada 220 ms) durante 2,4 s
  en(1.4, () => { tar.style.opacity = 1; gente.forEach(([d, sh]) => { d.style.opacity = 1; d.classList.add('entra'); sh.style.opacity = 1; }); en(.35, () => { if (!red) gente.forEach(([d]) => d.classList.add('aplaude')); A.aplauso(); lg('premio-aplauso', {}); }); fondo(bach('b-gen-037')); fondo(moz('m-gen-001', { quedar: false })); });
  en(3.9, () => { gente.forEach(([d]) => d.classList.remove('aplaude')); });
  // t=3,8: la página del cuaderno de hoy (pluma que escribe) y la cinta que se anuda
  en(3.8, () => { mini.classList.add('ver'); en(.5, () => { plu.style.opacity = 1; plu.style.transition = red ? 'none' : 'transform 1.4s linear, opacity .3s'; plu.style.transform = 'translateX(' + (nom.scrollWidth * .9 + 40) + 'px) rotate(-8deg)'; nom.classList.add('esc'); A.pluma(); en(1.4, () => { plu.style.transition = 'transform 1.2s linear'; plu.style.transform = 'translate(' + 240 + 'px,56px) rotate(-8deg)'; fec.classList.add('esc'); en(1.3, () => { plu.style.opacity = 0; }); }); }); en(1.3, () => { cinta.classList.add('ver'); }); });
  // t=6: el niño de la clase entra por la derecha y hace la venia con un guiño
  let nino = null; en(6, () => {
    nino = V.persona(n, 'saluda', 380, Math.round(V.H * .5), V.H - floor, 31); if (!nino) return; const P0 = Pers.inst[n]; P0.sinResp = true; nino.classList.remove('respv'); nino.style.transition = 'transform 1s ease-out, opacity .3s'; nino.style.opacity = 0; nino.style.transform = 'translateX(700px)'; void nino.offsetWidth; nino.style.opacity = 1; nino.style.transform = 'translateX(0)';
    en(1.1, () => V.venia(n, n === 'david' ? 8 : -8)); en(1.7, () => { P0.parp = true; P0.finParp = performance.now() + 450; P0.refrescar(); });
  });
  // sin música de fondo que tape: espera 3 s, luego cualquier tecla salta; si no, ~9 s
  Esc.cola.length = 0; await dormir(3); Esc.cola.length = 0; await Esc.sig(6); vivo.si = false;
  gente.forEach(([d, sh]) => { d.classList.remove('aplaude'); d.style.transition = 'opacity .3s'; sh.style.opacity = 0; d.style.opacity = 0; }); tar.style.opacity = 0; if (nino) { nino.style.transition = 'opacity .3s'; nino.style.opacity = 0; }
  Voz.parar(); await dormir(.4); const pn = Pers.inst[n]; if (pn) pn.sinResp = false; [lacre, onda, ...sg, tar, ...gente.flat()].forEach(x => x.remove());
}
async function mCierre() {
  const n = S_(), tipo = C.clase.tipo, l1 = tipo === 'l1', CD = C.cierreDatos, P = paginaHTML(tipo, n);
  ES({ fondo: 'sala-velas', tira: 7, kb: false, bach: ['escribe', 'p', 'izq'] }); V.vela(false);
  const prem = el('div', '', V.E); prem.id = 'premio'; const cardTop = Math.max(60, Math.round((V.H - 560) / 2) - 20);
  const card = el('div', 'tarj', prem, P.html.replace('</h2>', '</h2><div class="estr">' + [0, 1, 2].map(() => ESTRELLA).join('') + '</div>')); card.style.top = cardTop + 'px'; card.querySelector('.selloesp').remove(); void card.offsetWidth; card.classList.add('ver'); A.pagina();
  await dormir(1.2);
  const idHoy = CD ? CD.hoy + '-' + (n === 'david' ? 'd' : 's') : l1 ? (n === 'david' ? 'b-mp-013' : 'b-mp-012') : 'b-c1-076'; plumaEn($('#l-hoy'), P.hoy, durVoz(idHoy)); await bach(idHoy); await dormir(.8);
  { const idP = CD ? CD.prox : l1 ? 'b-c1-043' : 'b-mp-014'; const nota = l1 && n !== 'david'; /* David aún no tiene la lección 2: no se le anuncia «la nota larga» */ plumaEn($('#l-prox'), P.prox, durVoz(idP) + (nota ? durVoz('b-c1-087') : 0)); await bach(idP); if (nota) await bach('b-c1-087'); } await dormir(.6);
  const idc = (l1 || CD) ? 'b-c1-044' : 'b-c1-078'; await bach(idc);
  // el premio: Bach pasa a la fila de los que aplauden (láminas), así que su dibujo de escribir se retira
  V.ocultar('bach'); V.est.bach = null; C.arr.idx = 0; C.arr.esperando = []; C.arr.modo = null; Quieto.parar(); await premioFinal(P, n, card, cardTop);
  V.bach('escribe', 'p', 'izq'); await dormir(.5);
  // adiós: tecla aguda cierra el cuaderno con el acorde final (DO mayor)
  const r = await control({ pre: 'b-gen-023-' + sfx(), quieto: [[180, 3]] });
  prem.style.transition = 'opacity .5s'; prem.style.opacity = 0; if (!Sfx.juega('arpa-cierre', .9)) [36, 48, 55, 60, 64, 67, 72].forEach((x, i) => T.enAudio(T.vt + .05 + i * .02, at => A.piano(x, 66, at, 3))); await dormir(1.2); prem.remove(); // arpa real de cierre; sin archivo, el acorde de DO mayor
  await bach('b-gen-026');
  // Bach sopla la vela
  V.vela(true, 1160, 340).classList.add('ll'); const v = V.vela(true); v.classList.add('apaga'); V.oscuro(true); A.velaSoplo(); await dormir(2.5); lg('vela-apagada', {}); C.clase.velaApagada = true;
}

// ---------- el guion de cada clase ----------
const LECCIONES = {
  l1: { nombre: 'Lección 1', momentos: [['Bienvenida y postura', mBienvenida], ['Repaso', mRepaso], ['Estrellita en tres capas', mEstrellita], ['Lo nuevo: el pulso y la negra «tan»', mLoNuevo], ['Las vecinas de DO: RE y MI', mVecinas], ['La guía en papel', mGuia], ['Práctica dirigida', mPractica], ['Música de verdad: dúo con Mozart', mMozart], ['Cierre', mCierre]] },
};
// ---------- Preludio (§3), solo David ----------
async function mP_LoNuevo() { // 3.3
  ES({ fondo: 'sala-dia', tira: 3, kb: { lo: 36, hi: 84 }, bach: ['libro', 'g', 'der'], tic: ['posado', POS_TIC[0], POS_TIC[1], POS_TIC[2]] });
  V.kb.bordes(true); await bach('b-c1-054');
  V.bach('canta', 'm', 'der'); await bach('b-c1-055'); V.kb.pista([61, 63], true); await clave([61, 63], { bpm: 80, dejar: true, paso: .5 }); V.kb.pista([61, 63], true);
  const par = n => n % 12 === 1 || n % 12 === 3, p1 = Object.assign(n => par(n), { hint: 61 }), p2 = Object.assign(n => par(n), { hint: 63 });
  await ej({ tag: 'dos negras vecinas', notas: [p1, p2], pista: 'sigue', pistaFn: () => [61, 63], pal: ['tan', 'tan'] });
  V.bach('libro', 'm', 'der'); V.kb.pista([60], true); await bach('b-c1-056'); V.kb.dorar(60); A.clave(60, 0); await dormir(.6); V.kb.pista([]);
  V.bach('rodillas', 'm', 'der'); await bach('b-mp-009'); await ej({ tag: 'DO del medio', notas: [60], pal: 'DO', pista: 'sigue' });
  V.bach('canta', 'm', 'der'); await bach('b-c1-058'); V.kb.pista([48], true); T.enAudio(T.vt + .2, at => A.clave(36, at, 1, .9)); await dormir(1.2); { const rg = await ej({ tag: 'DO grave', notas: [{ pc: 0, lo: 24, hi: 59, hint: 48 }], pista: 'sigue', pistaFn: () => [48], pal: 'DO grave' }); if (rg.ok) await bach('b-c1-060'); }
  await bach('b-c1-059'); V.kb.pista([72], true); T.enAudio(T.vt + .2, at => A.clave(84, at, 1, .9)); await dormir(1.2); await ej({ tag: 'DO agudo', notas: [{ pc: 0, lo: 61, hi: 108, hint: 72 }], pista: 'sigue', pistaFn: () => [72], pal: 'DO agudo' });
  V.bach('rodillas', 'm', 'der'); await bach('b-c1-064'); await pulso(60, 16);
  await bach('b-mp-010'); V.kb.pista([]);
  await ej({ tag: 'encuentra un DO sin ayuda ×2', notas: [{ pc: 0, hint: 60 }, { pc: 0, hint: 60 }], pista: 'ninguna', dorar: true, pal: 'DO', ayuda4: () => [61, 63], ayuda8: () => [60], umbral: .5 });
  V.bach('canta', 'm', 'der'); await bach('b-c1-088'); V.kb.pista([61, 63, 62], true); T.enAudio(T.vt + .2, at => A.clave(62, at, .9, .9)); await dormir(1.4);
  await bach('b-c1-089'); V.kb.pista([]); await ej({ tag: 'RE entre las dos negras', notas: [62], pista: 'sigue', pistaFn: () => [61, 63], pal: 'RE' });
  await bach('b-c1-090'); await ej({ tag: 'DO RE DO RE', notas: [60, 62, 60, 62], pista: 'sigue', pal: ['DO', 'RE', 'DO', 'RE'] });
  V.kb.bordes(false); V.bach('libro', 'm', 'der'); await bach('b-c1-066'); await dormir(.5);
}
const RONDAS_P = [['b-c1-070', 'r1 DO ×4', [60, 60, 60, 60], 'DO'], ['b-c1-071', 'r2 DO grave', [0, 1, 2, 3].map(() => ({ pc: 0, lo: 24, hi: 59, hint: 48 })), 'DO grave'], ['b-c1-090', 'r3 DO RE DO RE uno por uno', [60, 62, 60, 62], ['DO', 'RE', 'DO', 'RE']], ['b-c1-074', 'r4 RE RE DO (Mozart)', [62, 62, 60], ['RE', 'RE', 'DO']], ['b-c1-091', 'r5 DO RE DO RE suave', [60, 62, 60, 62], ['DO', 'RE', 'DO', 'RE']], ['b-c1-075', 'r6 RE RE DO suave', [62, 62, 60], ['RE', 'RE', 'DO']]]; // menos «DO, DO, DO»: desde la 3.ª ronda ya son melodías, y las dos últimas son el final de la canción de Mozart
async function rondasPreludio(a, b) {
  for (let i = a; i < b; i++) {
    const [id, tag, notas, pal] = RONDAS_P[i]; await bach(id); const c = { tag, notas, modo: 'ritmo', pista: 'sigue', pal, parejo: .25, pistaFn: i === 1 ? () => [48] : null };
    if (i === 4 || i === 5) c.fuerza = { max: 60 }; const r = await ej(c);
    if (!r.ok && !r.noEntra) { await bach('b-c1-052'); await pulso(60, 12); }
  }
}
// prueba de Daniel: la guía llegaba con muy poco piano → las 3 primeras rondas (DO, DO grave, RE) van ANTES de la guía; el resto (canto y rondas 4–6) después
async function mP_Practica1() {
  ES({ fondo: 'sala-tarde', tira: 4, kb: { lo: 36, hi: 84 }, bach: null, tic: ['posado', POS_TIC[0], POS_TIC[1], POS_TIC[2]] });
  await rondasPreludio(0, 3);
}
async function mP_Practica() { // 3.6 + 3.5 cuerpo y canto (rondas 4–6)
  ES({ fondo: 'sala-dia', tira: 5, kb: { lo: 36, hi: 84 }, bach: ['rodillas', 'm', 'der'], tic: ['posado', POS_TIC[0], POS_TIC[1], POS_TIC[2]] });
  await bach('b-c1-064'); await pulso(60, 16);
  V.bach('canta', 'm', 'der'); await bach('b-c1-069'); await cantoFraseA(.8); await cantoFraseA(.45);
  ES({ fondo: 'sala-tarde', tira: 5, kb: { lo: 36, hi: 84 }, bach: null, tic: ['posado', POS_TIC[0], POS_TIC[1], POS_TIC[2]] });
  await rondasPreludio(3, 6);
  await juegosPreludio();
}
// 3.5 · tres juegos de 2–3 notas: al revés, eco de Bach (y quién toca), y la primera frase de Estrellita en dúo
async function juegosPreludio() {
  ES({ fondo: 'sala-dia', tira: 5, kb: { lo: 36, hi: 84 }, bach: ['rodillas', 'm', 'der'], tic: ['posado', POS_TIC[0], POS_TIC[1], POS_TIC[2]] });
  await bach('b-c1-121'); V.palabras(['RE', 'DO']); await ej({ tag: 'juego 1 al revés RE DO', notas: [62, 60], modo: 'ritmo', pista: 'sigue', pal: ['RE', 'DO'], parejo: .3 }); V.palabras(null);
  await bach('b-c1-117'); V.palabras('ECO'); await clave([62, 60], { bpm: 72 }); await ej({ tag: 'juego 2 eco RE DO', notas: [62, 60], diag: true, espMax: 8 }); V.palabras(null);
  await bach('b-mp-011'); V.palabras('TÚ'); const lib = Object.assign(() => true, { hint: 60 });
  const r = await ej({ tag: 'juego 2 tú tocas', notas: [lib, lib, lib], modo: 'ritmo', pista: 'ninguna', parejo: .6, pistaFn: () => [], diag: true, espMax: 10 }); V.palabras(null);
  await dormir(1.6); await clave([60, 62, 60], { bpm: 72 });
  await bach('b-c1-122'); V.bach(null); V.tic(null); await rondaCapa(2, null, 4);
  const K = MUSICA.k265; Duo.trecho(4, 8, T.vt + .3, null, c => Part.set({ comp: c }), {}); await dormir(2 * 4 * Duo.b + .8); V.partitura(null);
}
async function mP_Guia() { return mGuia(); }
async function mP_Cuerpo() { /* incluido en mLoNuevo (3.2) */ }
LECCIONES.preludio = { nombre: 'Preludio', momentos: [['Bienvenida y postura', mBienvenida], ['Estrellita en tres capas', mEstrellita], ['Cuerpo: el pulso', mLoNuevo], ['Lo nuevo: dónde vive DO y su vecina RE', mP_LoNuevo], ['Práctica con Tic', mP_Practica1], ['La guía en papel', mGuia], ['Cuerpo, canto y práctica', mP_Practica], ['Música de verdad: dúo con Mozart', mMozart], ['Cierre', mCierre]] };
