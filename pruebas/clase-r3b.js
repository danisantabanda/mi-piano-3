// Ronda 3 · B: panel de papá con gráficas (?demo=1 solo en memoria), historial de sesiones y guía imprimible.
// Uso: node pruebas/clase-r3b.js [CARPETA_CAPTURAS]   (sirve web/ con context.route; si hay un servidor en CLASE_URL, lo usa)
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs');
const { instalar } = require('./_servir-web.js');
const OUT = process.argv[2] || '/tmp/clase-capturas/r3b', BASE = process.env.CLASE_URL || 'http://localhost:8765/clase/';
fs.mkdirSync(OUT, { recursive: true });
const R = {}; let fallos = 0; const ok = (n, c, d) => { R[n] = c ? 'ok' : 'FALLA ' + (d || ''); if (!c) fallos++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : '  → ' + (d || ''))); };
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const abrir = async (url, vp) => { const cx = await b.newContext({ viewport: vp || { width: 1280, height: 800 }, serviceWorkers: 'block' }); await instalar(cx, BASE); const pg = await cx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text())); await pg.goto(url); return { cx, pg, errs }; };
  const listo = pg => pg.waitForFunction(() => window.__clase && window.__clase.listo, null, { timeout: 60000 });
  // ---- 1 · panel con ?demo=1 ----
  for (const [w, h] of [[1280, 800], [1024, 768]]) {
    const { cx, pg, errs } = await abrir(BASE + '?demo=1', { width: w, height: h }); await listo(pg); await pg.waitForTimeout(500); await pg.evaluate(() => __clase.panel()); await pg.waitForTimeout(600);
    const q = await pg.evaluate(() => ({ nin: document.querySelectorAll('#p-panel .nino').length, graf: document.querySelectorAll('#p-panel .nino svg.gr').length, barras: document.querySelectorAll('#p-panel .nino svg.gr rect').length, oir: document.querySelectorAll('#p-panel .oir').length, sello: !!document.querySelector('#p-panel .sellojsb'), guia: (document.getElementById('pn-guia') || {}).getAttribute && document.getElementById('pn-guia').getAttribute('href'), cred: /Mutopia/.test(document.getElementById('p-panel').innerText) && /CC BY-SA 3.0/.test(document.getElementById('p-panel').innerText) && /ElevenLabs/.test(document.getElementById('p-panel').innerText), lado: (() => { const a = document.querySelector('.nino[data-n=sarah]').getBoundingClientRect(), c = document.querySelector('.nino[data-n=david]').getBoundingClientRect(); return Math.abs(a.top - c.top) < 4 && a.right <= c.left + 2; })() }));
    if (w === 1280) { ok('panel: dos tarjetas lado a lado, 4 gráficas por niño', q.nin === 2 && q.graf === 8 && q.lado, JSON.stringify(q)); ok('panel: «oír cómo lo tocó» solo donde hay grabación (David)', q.oir === 3, 'botones ▶ ' + q.oir); ok('panel: sello JSB, enlace «Ver la guía» y créditos', q.sello && q.guia === 'guia/' && q.cred, JSON.stringify(q)); }
    for (const [nom, y] of [['arriba', 0], ['medio', 620], ['abajo', 99999]]) { await pg.evaluate(y => { document.getElementById('p-panel').scrollTop = y; }, y); await pg.waitForTimeout(200); await pg.screenshot({ path: `${OUT}/panel-demo-${w}x${h}-${nom}.png` }); }
    const g = await pg.evaluate(() => localStorage.getItem(G.k)); ok(`panel ?demo=1 ${w}×${h}: no se guarda nada en el almacenamiento`, !g || !JSON.parse(g).ninos.sarah.sesiones.length, g && g.slice(0, 120));
    ok(`panel ${w}×${h}: sin errores de consola`, errs.length === 0, errs.join(' | ')); await cx.close();
  }
  // ---- 2 · historial: una sesión «terminar por hoy» y una completa se guardan (máx. 120) y lo viejo se migra ----
  { const { cx, pg, errs } = await abrir(BASE); await listo(pg);
    await pg.evaluate(() => { const d = G.d; delete d.ninos.sarah.sesiones; localStorage.setItem(G.k, JSON.stringify(d)); }); await pg.reload(); await listo(pg);
    ok('historial: lo guardado sin «sesiones» se migra a una lista vacía', await pg.evaluate(() => Array.isArray(G.d.ninos.sarah.sesiones) && G.d.ninos.david.sesiones.length === 0));
    const s = await pg.evaluate(() => { C.cnt = { aporreos: 2, demos: 1, tic: 1 }; const reg = { fecha: Dia.hoy(), t0: T.vt - 600, medido: [{ tag: 'DO×4', aciertos: 3, total: 4 }, { tag: 'DO RE MI', aciertos: 3, total: 3 }], pausas: [{}, {}] }; return Hist.registrar('sarah', 'l1', reg, 'terminada'); });
    ok('historial: fecha, minutos, lección, ejercicios, aporreos, ayudas y pausas', s && s.min === 10 && s.leccion === 'l1' && s.fin === 'terminada' && s.ejercicios.length === 2 && s.ejercicios[0].ok === 3 && s.ejercicios[0].total === 4 && s.aporreos === 2 && s.ayudas.demos === 1 && s.ayudas.tic === 1 && s.pausas === 2 && /^\d{4}-\d\d-\d\d$/.test(s.fecha), JSON.stringify(s));
    await pg.evaluate(() => { for (let i = 0; i < 130; i++) Hist.registrar('david', 'preludio', { fecha: Dia.hoy(), t0: T.vt, medido: [], pausas: [] }, 'completa'); });
    const n = await pg.evaluate(() => JSON.parse(localStorage.getItem(G.k)).ninos.david.sesiones.length); ok('historial: máximo 120 entradas', n === 120, n);
    ok('historial: sin errores de consola', errs.length === 0, errs.join(' | ')); await cx.close(); }
  // ---- 3 · guía imprimible: UNA hoja A4 por guía, una guía por lección ----
  { const { cx, pg, errs } = await abrir(BASE + 'guia/?g=todas', { width: 1000, height: 1100 }); await pg.waitForTimeout(1200);
    const q = await pg.evaluate(() => ({ pags: document.querySelectorAll('.pag').length, tabs: [...document.querySelectorAll('.barra button:not(.imp)')].map(x => x.textContent), titulos: [...document.querySelectorAll('.pag')].map(p => p.getAttribute('aria-label')), imgs: [...document.querySelectorAll('.pag image')].map(i => i.getAttribute('href')), imprimir: !!document.getElementById('imprimir'), volver: document.getElementById('volver').getAttribute('href'), textos: [...document.querySelectorAll('.pag')].map(p => p.textContent) }));
    ok('guía: pestañas «Sarah · Lección 1», «David · Preludio», «David · Lección 1» y «Todas»', JSON.stringify(q.tabs) === JSON.stringify(['Sarah · Lección 1', 'David · Preludio', 'David · Lección 1', 'Todas']), JSON.stringify(q.tabs));
    ok('guía: tres hojas, una por guía, con el nombre del niño', q.pags === 3 && q.titulos.join('|') === 'Guía de Sarah · Lección 1|Guía de David · Preludio|Guía de David · Lección 1', JSON.stringify(q.titulos));
    ok('guía: Sarah solo en la de Sarah y David solo en las de David', /Guía de Sarah/.test(q.textos[0]) && !/David/.test(q.textos[0]) && !/Sarah/.test(q.textos[1]) && !/Sarah/.test(q.textos[2]));
    ok('guía: las dos manos en línea, rotuladas, y la cara del niño', ['mano-izq-linea', 'mano-der-linea', 'cara-sarah-linea', 'cara-david-linea'].every(n => q.imgs.some(h => h.includes(n))) && /mano izquierda/.test(q.textos[0]) && /mano derecha/.test(q.textos[0]), JSON.stringify(q.imgs));
    ok('guía: hay botón Imprimir', q.imprimir, JSON.stringify(q));
    for (const f of ['mano-izq-linea.png', 'mano-der-linea.png', 'cara-sarah-linea.png', 'cara-david-linea.png']) { const st = await pg.evaluate(async f => (await fetch('../arte/' + f)).status, f); ok('guía: ' + f + ' existe en web/clase/arte', st === 200, st); }
    const dims = await pg.evaluate(() => { const p = document.querySelector('.pag'); const r = p.getBoundingClientRect(); return { w: r.width, h: r.height }; }); ok('guía: hoja A4 vertical', Math.abs(dims.h / dims.w - 297 / 210) < .02, JSON.stringify(dims));
    const blanco = await pg.evaluate(() => { const c = getComputedStyle(document.querySelector('.pag')); return c.backgroundColor + '|' + c.backgroundImage; }); ok('guía: papel blanco (sin pergamino)', blanco === 'rgb(255, 255, 255)|none', blanco);
    await pg.emulateMedia({ media: 'print' });
    for (const [g, nombre] of [['sarah-l1', 'guia-sarah-leccion-1'], ['david-preludio', 'guia-david-preludio'], ['david-l1', 'guia-david-leccion-1']]) {
      await pg.evaluate(g => document.getElementById('b-' + g).click(), g); await pg.pdf({ path: OUT + '/' + nombre + '.pdf', preferCSSPageSize: true, printBackground: true });
      const pags = (fs.readFileSync(OUT + '/' + nombre + '.pdf', 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; ok('guía: ' + nombre + '.pdf = exactamente 1 página A4', pags === 1, pags); }
    await pg.evaluate(() => document.getElementById('b-todas').click()); await pg.pdf({ path: OUT + '/guia-todas.pdf', preferCSSPageSize: true, printBackground: true });
    { const pags = (fs.readFileSync(OUT + '/guia-todas.pdf', 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; ok('guía: «Todas» = 3 páginas', pags === 3, pags); }
    ok('guía: sin errores de consola', errs.length === 0, errs.join(' | ')); await cx.close(); }
  // ---- 4 · el service worker lista la guía y la mano ----
  { const sw = fs.readFileSync(__dirname + '/../web/clase/sw.js', 'utf8'); ok('sw de la clase: guía y manos en línea en la lista', /guia\/index\.html/.test(sw) && /arte\/mano-izq-linea\.png/.test(sw) && /arte\/mano-der-linea\.png/.test(sw)); }
  await b.close(); fs.writeFileSync(OUT + '/resumen-r3b.json', JSON.stringify(R, null, 1)); console.log('RESUMEN ' + JSON.stringify({ ok: Object.values(R).filter(x => x === 'ok').length, fallas: fallos })); process.exit(fallos ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
