// Ronda 3 · ayudante A: personajes de cuerpo entero, barra de avance, dúo con partitura grande, mano de niño, sonidos y música reales.
// Uso: node pruebas/clase-r3a.js [CARPETA_CAPTURAS]   (sirve web/ con context.route; no necesita servidor)
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs'), { instalar } = require('./_servir-web.js');
const OUT = process.argv[2] || '/tmp/clase-capturas/r3a', BASE = 'http://localhost:8765/clase/'; fs.mkdirSync(OUT, { recursive: true });
const R = {}, fallos = [];
const ok = (n, c, d) => { R[n] = c ? 'ok' : 'FALLA'; if (!c) fallos.push(n + ' ' + (d || '')); console.log((c ? 'ok    ' : 'FALLA ') + n + (d ? ' · ' + d : '')); };
async function abrir(b, q) {
  const cx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' }); await instalar(cx, BASE, {});
  const pg = await cx.newPage(), errs = []; pg.on('pageerror', e => errs.push('pageerror ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(BASE + (q || '')); await pg.waitForFunction(() => window.__clase && window.__clase.listo); return { cx, pg, errs };
}
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const { pg, errs } = await abrir(b, '?pantalla=1');
  // ---- música y sonidos reales (logo → portada) ----
  await pg.waitForFunction(() => C.log.some(x => x.tipo === 'logo-sello')); await pg.waitForTimeout(600); await pg.screenshot({ path: OUT + '/01-logo-sello.png' });
  await pg.waitForFunction(() => C.pantalla === 'portada'); await pg.waitForTimeout(2500); await pg.screenshot({ path: OUT + '/02-portada.png' });
  const m0 = await pg.evaluate(() => ({ vol: Portada.a.volume, play: !Portada.a.paused, sfx: C.log.filter(x => /^sfx/.test(x.tipo)).map(x => x.tipo + ':' + x.id), cargados: Object.keys(Sfx.buf) }));
  ok('música: la grabación suena en la portada a ~0,35', m0.play && m0.vol > .3 && m0.vol < .4, JSON.stringify(m0));
  ok('sonidos: el sello del logo sale del archivo real (no del respaldo)', m0.sfx.includes('sfx:sello') && !m0.sfx.includes('sfx-respaldo:sello'), m0.sfx.join(','));
  await pg.evaluate(() => { Voz.decir('bach', 'b-gen-033'); }); await pg.waitForTimeout(900);
  const v1 = await pg.evaluate(() => Portada.a.volume); ok('música: baja a ~0,15 mientras habla Bach', v1 > .1 && v1 < .22, 'vol ' + v1.toFixed(3));
  await pg.evaluate(() => { Voz.parar(); Portada.duck(false); });
  await pg.evaluate(() => { Entrada.bytes([0x90, 60, 80], performance.now(), 'midi', 'simulado'); Entrada.bytes([0x80, 60, 0], performance.now(), 'midi', 'simulado'); }); await pg.waitForTimeout(1500);
  const m1 = await pg.evaluate(() => ({ vol: Portada.a.volume, pausado: Portada.a.paused, sfx: C.log.filter(x => x.tipo === 'sfx').map(x => x.id) }));
  ok('música: se apaga suave al tocar DO y suena el arpa real de sección', (m1.pausado || m1.vol < .02) && m1.sfx.includes('arpa-seccion'), JSON.stringify(m1));
  // visibilitychange: la música se detiene al salir de la app
  await pg.evaluate(() => { Portada.tocar(); }); await pg.waitForTimeout(600);
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await pg.waitForTimeout(1200);
  ok('música: se detiene al salir de la app', await pg.evaluate(() => Portada.a.paused || Portada.a.volume < .02));
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); });
  await pg.waitForFunction(() => !!Esc.libre || C.pantalla === 'quien'); await pg.evaluate(() => { Esc.libre = null; M.cancelar(); Portada.parar(); ['logo', 'portada', 'quien'].forEach(x => V.pantalla(x, false)); C.pantalla = 'clase'; });
  // ---- escenas con personajes de cuerpo entero ----
  async function esc(nombre, fn, ms, esperados) {
    await pg.evaluate(fn); await pg.waitForTimeout(ms || 1500); await pg.screenshot({ path: OUT + '/' + nombre + '.png' }); const ch = await pg.evaluate(() => __clase.choques());
    ok('0 choques · ' + nombre, ch.length === 0, JSON.stringify(ch)); return ch;
  }
  const pies = async (id, nombre) => { const r = await pg.evaluate(([id]) => { const e = V.pj[id], r = e.getBoundingClientRect(), er = V.E.getBoundingClientRect(), k = er.width / 1280, P = Pers.inst[id], c = P.D.cuadros[P.act], bottom = (r.top - er.top) / k + P.D.pie[1] * P.k, kb = V.kbVisible ? V.kbTop() : null; return { pie: Math.round(bottom), kbTop: kb, H: V.H, w: P.D.cuadros.length }; }, [id]); return r; };
  await esc('10-bach-sarah-sin-teclado', () => { C.clase = { nino: 'sarah', tipo: 'l1', reg: { medido: [] }, idx: 1, enMomento: true, tMom: T.vt, ej0: 0 }; ES({ fondo: 'estudio-dia', tira: 1, kb: false, bach: ['libro', 'g', 'der'] }); ninoPie(430); });
  let pb = await pies('bach'), pn = await pies('sarah'); ok('Bach y Sarah de cuerpo entero con los pies sobre el suelo, dentro de la pantalla', pb.pie <= pb.H && pb.pie >= pb.H - 20 && pn.pie <= pn.H && pn.pie >= pn.H - 20, JSON.stringify([pb, pn]));
  await esc('11-bach-david-teclado', () => { C.clase.nino = 'david'; ES({ fondo: 'sala-dia', tira: 3, kb: { grande: true, lo: 48, hi: 84 }, bach: ['libro', 'm', 'der'] }); ninoPie(430); });
  pb = await pies('bach'); pn = await pies('david'); ok('con teclado espejo los pies quedan apoyados en su borde (no los tapa ni flotan)', Math.abs(pb.pie - (pb.kbTop + 6)) <= 3 && Math.abs(pn.pie - (pn.kbTop + 6)) <= 3, JSON.stringify([pb, pn]));
  await esc('12-tic-bach-sarah', () => { C.clase.nino = 'sarah'; ES({ fondo: 'sala-dia', tira: 3, kb: { lo: 48, hi: 84 }, bach: ['libro', 'g', 'der'], tic: ['posado', 690, 270, .6] }); ninoPie(430); V.pulso.act = true; V.pulso.t0 = T.vt; V.pulso.b = 1; });
  await esc('13-tic-vuela', () => { V.tic('vuela', 520, 232, .66); }, 2500);
  // boca y parpadeo de cada personaje con texto (Mozart/Tic) y voz (Bach)
  for (const id of ['mozart', 'tic', 'sarah', 'david', 'bach']) {
    const r = await pg.evaluate(async id => { const P = Pers.crear(id); P.libre = true; window.__t = []; P.alCambiar = c => __t.push([c.boca, c.ojos]); await new Promise(r => setTimeout(r, 3000)); P.libre = false; P.calla(); const t = __t.slice(); P.alCambiar = null; return { bocas: new Set(t.map(x => x[0])).size, cierra: t.some(x => x[1] === 'cerrados'), cuadros: P.D.cuadros.length, alto: P.D.altoVisible }; }, id);
    ok(id + ': cuadros completos; ' + (id === 'tic' ? 'parpadea' : 'mueve la boca'), id === 'tic' ? r.cuadros >= 3 : r.bocas >= 2, JSON.stringify(r));
  }
  await esc('14-aplauso', () => { C.clase.nino = 'sarah'; ES({ fondo: 'sala-velas', tira: 7, kb: false, bach: null }); const AP = { bach: [190, 430, 10], tic: [640, 230, 24], mozart: [1090, 430, 10] }; [['apB', 'bach'], ['apT', 'tic'], ['apM', 'mozart']].forEach(([k, id]) => { const h = AP[id]; V.pj[k] = V.persona(id, 'aplaude', h[0], h[1], h[2], 30); }); V.est.cartelaArriba = true; V.cartela('mozart', '¡Bravo!'); });
  // ---- la mano ----
  await esc('15-mano', () => { ES({ fondo: 'rincon-dia', tira: 4, kb: false, bach: ['escribe', 'm', 'der'] }); V.hoja('<div style="padding:10px 30px;text-align:center"><div style="font:italic 700 26px Cormorant Garamond,serif;color:#7a4a0e">«Applicatio»</div><div style="width:300px;height:290px;margin:2px auto">' + SVG.manoHoja([1, 5]) + '</div></div>', { w: 560, h: 380, top: 110, left: '32%' }); });
  const mano = await pg.evaluate(() => { const d = [...document.querySelectorAll('.mano .dedo')]; return { n: d.length, on: d.filter(x => x.classList.contains('on')).length, img: !!document.querySelector('.mano img[src="arte/mano-nino.webp"]'), cargada: document.querySelector('.mano img').naturalWidth }; });
  ok('mano: foto de niño con 5 círculos numerados y solo los dedos pedidos resaltados', mano.n === 5 && mano.on === 2 && mano.img && mano.cargada === 1024, JSON.stringify(mano));
  ok('mano: ya no queda el dibujo SVG feo en la app', await pg.evaluate(() => !/M60 214C30 170/.test(SVG.manoHoja.toString()) && !/M12 44c0-16/.test(SVG.mano)));
  // ---- la guía en papel: UNA hoja A4 única (la del niño y su lección), centrada y grande ----
  for (const [n, tipo, id] of [['sarah', 'l1', 'sarah-l1'], ['david', 'preludio', 'david-preludio'], ['david', 'l1', 'david-l1']]) {
    await esc('15b-guia-' + id, `(() => { C.clase = { nino: '${n}', tipo: '${tipo}' }; ES({ fondo: 'rincon-dia', tira: 4, kb: false, bach: ['escribe', 'm', 'der'] }); hojaGuia(Hojas.idDe('${n}', '${tipo}')); })()`, 1500);
    const h = await pg.evaluate(() => { const e = document.querySelector('.hoja.a4'), r = e.getBoundingClientRect(), st = __clase.estado(); return { w: r.width, h: r.height, cx: r.left + r.width / 2, op: +getComputedStyle(e).opacity, hojas: document.querySelectorAll('.hoja').length, svg: e.querySelectorAll('svg').length, imgs: [...e.querySelectorAll('image')].map(i => i.getAttribute('href')), txt: e.textContent, num: /\d\s*\/\s*\d/.test(e.textContent), W: innerWidth }; });
    ok('guía en la clase (' + id + '): una sola hoja A4 centrada, sin «1/3»', h.hojas === 1 && h.svg === 1 && Math.abs(h.h / h.w - 297 / 210) < .03 && Math.abs(h.cx - h.W / 2) < 4 && h.op > .9 && !h.num && h.h > 560, JSON.stringify({ w: h.w, h: h.h, cx: h.cx }));
    ok('guía en la clase (' + id + '): el nombre del niño y sus dibujos en línea', new RegExp('Guía de ' + (n === 'sarah' ? 'Sarah' : 'David')).test(h.txt) && !new RegExp(n === 'sarah' ? 'David' : 'Sarah').test(h.txt) && h.imgs.some(x => x.includes('cara-' + n + '-linea')), JSON.stringify(h.imgs));
  }
  await esc('16-chips-mano', () => { ES({ fondo: 'estudio-dia', tira: 1, kb: false, bach: ['libro', 'g', 'der'] }); ninoPie(430); V.chips([['banco', 'banco'], ['pies', 'pies'], ['espalda', 'espalda'], ['mano', 'mano']], 3); V.palabras('mano', null); });
  // ---- dúo con Mozart: partitura grande y limpia ----
  for (const n of ['sarah', 'david']) {
    await pg.evaluate(n => { C.clase = { nino: n, tipo: 'l1', reg: { medido: [] }, idx: 6, enMomento: true, tMom: T.vt, ej0: 0 }; const K = MUSICA.k265; escenaDuo(n, true); V.partitura({ medidas: K.rh, desde: 0, cuantos: 8, titulo: 'Mozart · 12 variaciones K. 265 · tema', yIni: 46, sep: 118 }, PART_POS); Part.dor = new Set(['5:0', '5:1', '6:0', '6:1', '7:0']); Part.comp = 5; Part.dibujar(); V.kb.pista([64], true); V.cartela('mozart', '¡Qué bonito terminaste mi canción!'); }, n);
    await pg.waitForTimeout(1800); await pg.screenshot({ path: OUT + '/2' + (n === 'sarah' ? '0-duo-sarah' : '1-duo-david') + '.png' });
    const d = await pg.evaluate(() => { const cv = Part.cv.getBoundingClientRect(), er = V.E.getBoundingClientRect(), k = er.width / 1280; return { ancho: Math.round(cv.width / k), alto: Math.round(cv.height / k), fondo: V.est.fondo, visibles: ['bach', 'mozart', 'tic'].filter(q => V.pj[q] && +getComputedStyle(V.pj[q]).opacity > .3), ch: __clase.choques() }; });
    ok('dúo de ' + n + ': partitura de ~1190 px, fondo sin gente, solo se ve al niño y 0 choques', d.ancho >= 1180 && d.fondo === 'sala-tarde' && d.visibles.length === 0 && d.ch.length === 0, JSON.stringify(d));
  }
  // ---- barra de avance ----
  await pg.evaluate(() => { C.clase = { nino: 'sarah', tipo: 'l1', reg: { medido: [] }, idx: 0, enMomento: true, tMom: T.vt, ej0: 0 }; C.pantalla = 'clase'; ES({ fondo: 'sala-dia', tira: 1, kb: false, bach: ['libro', 'g', 'der'] }); }); await pg.waitForTimeout(1500);
  const pos = []; for (const idx of [0, 3, 6, 7]) { await pg.evaluate(i => { C.clase.idx = i; C.clase.tMom = T.vt - 40; }, idx); await pg.waitForTimeout(1900); pos.push(await pg.evaluate(() => ({ vis: +getComputedStyle(V.rutaE).opacity, x: Math.round(parseFloat(getComputedStyle(V.rutaE.querySelector('.tic')).left)), txt: V.rutaE.innerText }))); if (idx === 3) await pg.screenshot({ path: OUT + '/30-barra-avance.png' }); }
  ok('barra de avance: visible, sin texto, y el Tic avanza con el progreso real', pos.every(p => p.vis > .9 && p.txt === '') && pos[0].x < pos[1].x && pos[1].x < pos[2].x && pos[2].x < pos[3].x, JSON.stringify(pos));
  await pg.evaluate(() => { C.pantalla = 'portada'; }); await pg.waitForTimeout(1200); ok('barra de avance: oculta fuera de la clase', await pg.evaluate(() => +getComputedStyle(V.rutaE).opacity < .05));
  ok('sin errores de consola', errs.length === 0, errs.join(' | '));
  // audio bloqueado por el navegador: aviso para el adulto y el primer toque arranca la música
  { const b2 = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] }); const { pg: p2 } = await abrir(b2, ''); await p2.waitForFunction(() => C.pantalla === 'logo' || C.pantalla === 'portada'); await p2.waitForTimeout(1800);
    const a = await p2.evaluate(() => ({ ok: A772.ok, pausado: Portada.a.paused, aviso: getComputedStyle($('#toque-sonido')).display }));
    ok('audio bloqueado: la música espera y aparece «Toca la pantalla una vez para encender el sonido»', !a.ok && a.pausado && a.aviso === 'block', JSON.stringify(a));
    await p2.mouse.click(640, 400); await p2.waitForTimeout(1800);
    const c = await p2.evaluate(() => ({ ok: A772.ok, pausado: Portada.a.paused, vol: +Portada.a.volume.toFixed(2), aviso: getComputedStyle($('#toque-sonido')).display }));
    ok('audio bloqueado: el primer toque arranca la grabación y quita el aviso', c.ok && !c.pausado && c.vol > .2 && c.aviso === 'none', JSON.stringify(c)); await b2.close(); }
  await b.close();
  fs.writeFileSync(OUT + '/resumen-r3a.json', JSON.stringify(R, null, 1)); console.log('RESUMEN ' + JSON.stringify({ ok: Object.values(R).filter(x => x === 'ok').length, fallas: fallos }));
})().catch(e => { console.error(e); process.exit(1); });
