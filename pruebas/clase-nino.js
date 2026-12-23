// Prueba con el niño simulado de «Mi Piano · El cuaderno de Bach» (web/clase/).
// Uso: (cd web && python3 -m http.server 8765) y luego: node pruebas/clase-nino.js [a,b,c,d,e,f] [VEL] [CARPETA_CAPTURAS]
//  a) Sarah · Lección 1 completa ('bueno')      b) David · Preludio completo      c) día siguiente: David · Lección 1
//  d) Sarah 'aporrea' unos minutos              e) 'quieto' hasta la pausa sola   f) 'duda'
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs');
const { instalar } = require('./_servir-web.js');
const A = process.argv.slice(2), ESC = (A[0] || 'a,b,c,d,e,f').split(','), VEL = +(A[1] || 15), OUT = A[2] || '/tmp/clase-capturas', BASE = process.env.CLASE_URL || 'http://localhost:8765/clase/';
fs.mkdirSync(OUT, { recursive: true });
const espera = ms => new Promise(r => setTimeout(r, ms));
const resumen = [];
async function abrir(b, tam) {
  const cx = await b.newContext({ viewport: tam || (process.env.VP ? { width: +process.env.VP.split('x')[0], height: +process.env.VP.split('x')[1] } : { width: 1280, height: 800 }), hasTouch: true, serviceWorkers: 'block' }); await instalar(cx, BASE); const pg = await cx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  return { cx, pg, errs };
}
async function listo(pg) {
  await pg.goto(BASE); await pg.waitForFunction(() => window.__clase && window.__clase.listo, null, { timeout: 60000 }); await vigilar(pg);
}
async function vigilar(pg) {
  // vigilante: mide choques() cada 120 ms dentro de la página; un choque cuenta si sale en 2 medidas seguidas
  await pg.evaluate(() => { window.__vig = { log: [], prev: new Set() }; setInterval(() => { const st = __clase.estado(), c = __clase.choques(), k = new Set(); c.forEach(x => { const id = (st.leccion || st.pantalla) + '|' + (st.momento || '') + '|' + x.quien + x.tipo + (x.por || '').replace(/\d+/g, ''); k.add(id); if (__vig.prev.has(id)) __vig.log.push(Object.assign({ momento: (st.leccion || st.pantalla) + '/' + (st.momento || '-'), paso: st.paso || null }, x)); }); __vig.prev = k; }, 120); });
}
// corre hasta que se cumpla `fin(estado)` o pase el tiempo real; guarda una captura por cada momento nuevo
async function correr(pg, tag, fin, maxSeg, extra) {
  const t0 = Date.now(); const momentos = [], pantallas = [], choques = []; let ap = false, ultEsp = '', nPost = 0, ultM = null, ultP = null, ultPaso = null, ncap = 0, st = null, ultCap = 0;
  let previas = new Set();
  // un choque cuenta solo si se ve en dos medidas seguidas (descarta el vuelo de entrada y los fundidos)
  const mide = async (st, donde) => { const c = await pg.evaluate(() => __clase.choques()).catch(() => []); const claves = new Set(c.map(x => (st.leccion || st.pantalla) + (st.momento || '') + x.quien + x.tipo + (x.por || '').replace(/\d+/g, ''))); const f = c.filter(x => previas.has((st.leccion || st.pantalla) + (st.momento || '') + x.quien + x.tipo + (x.por || '').replace(/\d+/g, ''))); previas = claves; if (f.length) f.forEach(x => choques.push(Object.assign({ momento: (st.leccion || st.pantalla) + '/' + (st.momento || '-'), paso: st.paso || null, cuando: donde }, x))); };
  while ((Date.now() - t0) / 1000 < maxSeg) {
    await espera(350); st = await pg.evaluate(() => __clase.estado());
    const m = st.pantalla + '|' + (st.leccion || '') + '|' + (st.momento || '');
    if (st.pantalla !== ultP) { ultP = st.pantalla; pantallas.push(st.pantalla); }
    if (m !== ultM) { ultM = m; if (st.momento) momentos.push(st.momento); await espera(900); ultPaso = st.paso; await pg.screenshot({ path: `${OUT}/${tag}-${String(ncap++).padStart(2, '0')}-${(st.momento || st.pantalla).replace(/[^\wáéíóúñ]+/gi, '_')}.png` }); ultCap = Date.now(); }
    else if (st.paso !== ultPaso) { ultPaso = st.paso; if (/^guia hoja/.test(st.paso || '')) { await espera(700); await pg.screenshot({ path: `${OUT}/${tag}-hoja.png` }); } } // la hoja de «La guía en papel»
    else if (await (async () => { const f = await pg.evaluate(() => (document.getElementById('postura-vista') && document.getElementById('postura-vista').style.opacity === '1' ? 'postura' : '') || (/^libro-/.test(V.est.fondo || '') ? V.est.fondo : '')).catch(() => ''); if (f && f !== ultEsp && !(f === 'postura' && ++nPost > 4)) { ultEsp = f; await espera(500); await pg.screenshot({ path: `${OUT}/${tag}-esp-${f}${f === 'postura' ? nPost : ''}.png` }); return true; } if (!f) ultEsp = ''; return false; })()) { } // escenas especiales: planos del libro y cuadros de postura
    else if (Date.now() - ultCap > 25000) { ultCap = Date.now(); await pg.screenshot({ path: `${OUT}/${tag}-${String(ncap++).padStart(2, '0')}-${(st.momento || st.pantalla).replace(/[^\wáéíóúñ]+/gi, '_')}-b.png` }); }
    
    if (!ap && await pg.evaluate(() => !!(V.pj.apB && V.pj.apB.style.opacity === '1' && getComputedStyle(V.pj.apB).opacity > .95)).catch(() => false)) { ap = true; await espera(500); await pg.screenshot({ path: `${OUT}/${tag}-aplauso.png` }); }
    if (fin(st)) break;
  }
  choques.push(...await pg.evaluate(() => { const l = __vig.log; __vig.log = []; return l; }));
  return { st, momentos, pantallas, choques, seg: (Date.now() - t0) / 1000, ncap };
}
async function datos(pg) { return pg.evaluate(() => { const e = __clase.estado(true); return { st: e, frases: __clase.frases(), guardado: __clase.guardado() }; }); }
const cerrada = (st, tipo) => st.ultimaClase && st.ultimaClase.fin === 'completa' && (!tipo || st.ultimaClase.tipo === tipo);
function informe(tag, nombre, r, d, errs, extra) {
  const log = d.st.log, vela = log.some(x => x.tipo === 'vela-apagada'), u = d.st.ultimaClase;
  const o = Object.assign({ escenario: tag, nombre, llegoAlCierre: !!(u && u.fin === 'completa'), velaApagada: vela, minutosSimulados: u ? +(u.dur / 60).toFixed(1) : +(d.st.vt / 60).toFixed(1), segundosReales: +r.seg.toFixed(0), momentos: r.momentos, hojasGuia: log.filter(x => x.tipo === 'hoja-lista').length, sesionesGuardadas: Object.values(d.guardado.ninos).map(k => (k.sesiones || []).length), pantallas: r.pantallas, choquesTotal: r.choques.length, choques: Object.values(r.choques.reduce((m, c) => { const k = c.momento + '|' + c.quien + '|' + c.tipo + '|' + (c.por || ''); (m[k] = m[k] || Object.assign({ n: 0, pasos: [], max: 0 }, c)); m[k].n++; m[k].max = Math.max(m[k].max, c.pct || 0); if (c.paso && !m[k].pasos.includes(c.paso)) m[k].pasos.push(c.paso); return m; }, {})).map(c => c.momento + ' · ' + c.quien + ' · ' + c.tipo + (c.por ? ' por ' + c.por + ' (máx ' + c.max + '%)' : ' ' + JSON.stringify(c.caja)) + ' · ×' + c.n + ' · pasos ' + c.pasos.slice(0, 4).join(',')), frasesDichas: d.frases.length, frasesUnicas: new Set(d.frases).size, erroresConsola: errs.length, errores: errs.slice(0, 5), cnt: d.st.cnt, pausas: log.filter(x => x.tipo === 'pausa').map(x => x.motivo), dbg: log.filter(x => x.tipo === 'dbg').slice(-12), ejercicios: log.filter(x => x.tipo === 'ej').map(x => x.tag + ' ' + (x.ok ? 'ok' : 'NO') + ' ' + x.aciertos + '/' + x.total + (x.intentos > 1 ? ' (' + x.intentos + ' intentos)' : '')), duo: Object.values(d.guardado.ninos).flatMap(k => Object.values(k.reg).map(r => (r.tipo || '') + ': ' + (r.duo || []).join(' · '))).filter(x => /\d/.test(x)) }, extra || {});
  resumen.push(o); console.log(JSON.stringify(o)); return o;
}
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const fecha = '2027-01-26';
  for (const escF of ESC.filter(x => /^[lp]\d+(@[a-z]+)?$/.test(x))) { // lecciones de la fábrica (clase/datos/*.json): el niño 'bueno' del primer niño al que va dirigida, o el que se nombre; uso: node pruebas/clase-nino.js l2  ·  l2@david
    const [tipoF, forzado] = escF.split('@');
    const { pg, errs } = await abrir(b); await listo(pg); const quien = forzado || await pg.evaluate(t => (Fabrica.DATOS[t] || { para: ['sarah'] }).para[0], tipoF);
    const previas = await pg.evaluate(([t, q]) => secuenciaDe(q).filter(x => x !== t && secuenciaDe(q).indexOf(x) < secuenciaDe(q).indexOf(t)), [tipoF, quien]);
    await pg.evaluate(([f, v, q, pv, t]) => { __clase.fecha(f); __clase.vel(v); __clase.hechas(q, pv); __clase.nino('bueno', q); }, [fecha, VEL, quien, previas, tipoF]);
    const r = await correr(pg, tipoF + '-' + quien, st => cerrada(st, tipoF), 1500); await espera(3500); const d = await datos(pg); informe(escF, quien + ' · ' + tipoF + ' (bueno, fábrica)', r, d, errs); await pg.screenshot({ path: OUT + '/' + tipoF + '-' + quien + '-zz-final.png' }); await pg.context().close();
  }
  if (ESC.includes('a')) { // a) Sarah, lección 1
    const { pg, errs } = await abrir(b); await listo(pg); await pg.evaluate(([f, v]) => { __clase.fecha(f); __clase.vel(v); __clase.nino('bueno', 'sarah'); }, [fecha, VEL]);
    const r = await correr(pg, 'a-sarah-l1', st => cerrada(st, 'l1') , 1500); await espera(3500); const d = await datos(pg); informe('a', 'Sarah · Lección 1 (bueno)', r, d, errs); await pg.screenshot({ path: OUT + '/a-sarah-l1-zz-final.png' }); await pg.context().close();
  }
  if (ESC.includes('b') || ESC.includes('c')) { // b) David, Preludio; c) al día siguiente, su Lección 1 (mismo almacenamiento)
    const { pg, errs } = await abrir(b); await listo(pg); await pg.evaluate(([f, v]) => { __clase.fecha(f); __clase.vel(v); __clase.nino('bueno', 'david'); if (typeof Fabrica !== 'undefined' && Fabrica.DATOS.p1) __clase.hechas('david', ['p1']); }, [fecha, VEL]); /* el Preludio 1 de la fábrica va antes: aquí se da por hecho */
    if (ESC.includes('b')) { const r = await correr(pg, 'b-david-preludio', st => cerrada(st, 'preludio'), 1500); await espera(3500); const d = await datos(pg); informe('b', 'David · Preludio (bueno)', r, d, errs); await pg.screenshot({ path: OUT + '/b-david-preludio-zz-final.png' }); }
    if (ESC.includes('c')) {
      await pg.evaluate(() => { __clase.fecha('2027-01-27'); }); await pg.reload(); await pg.waitForFunction(() => window.__clase && window.__clase.listo, null, { timeout: 60000 }); await vigilar(pg);
      await pg.evaluate(([f, v]) => { __clase.fecha(f); __clase.vel(v); __clase.nino('bueno', 'david'); }, ['2027-01-27', VEL]); const e0 = errs.length;
      const r = await correr(pg, 'c-david-l1', st => cerrada(st, 'l1'), 1500); await espera(3500); const d = await datos(pg); informe('c', 'David · Lección 1 (día siguiente)', r, d, errs.slice(e0)); await pg.screenshot({ path: OUT + '/c-david-l1-zz-final.png' });
    }
    await pg.context().close();
  }
  if (ESC.includes('d')) { // d) Sarah aporrea unos minutos (≈ 4 min simulados)
    const { pg, errs } = await abrir(b); await listo(pg); await pg.evaluate(([f, v]) => { __clase.fecha(f); __clase.vel(v); __clase.nino('aporrea', 'sarah'); }, [fecha, VEL]);
    const r = await correr(pg, 'd-aporrea', st => st.vt > 330 && st.cnt && st.cnt.aporreos >= 2, 400); const d = await datos(pg); informe('d', "Sarah 'aporrea'", r, d, errs, { aporreos: d.st.cnt.aporreos || 0, frasesAporreo: d.frases.filter(x => ['b-gen-016', 'b-gen-017', 'b-gen-018'].includes(x)).length }); await pg.context().close();
  }
  if (ESC.includes('e')) { // e) quieto hasta que la pausa se activa sola
    const { pg, errs } = await abrir(b); await listo(pg); await pg.evaluate(([f, v]) => { __clase.fecha(f); __clase.vel(v); __clase.nino('quieto', 'sarah'); }, [fecha, VEL]);
    const r = await correr(pg, 'e-quieto', st => st.pausa === 'sola', 400); await espera(2500); await pg.screenshot({ path: OUT + '/e-quieto-zz-pausa-sola.png' }); const d = await datos(pg); informe('e', "Sarah 'quieto'", r, d, errs, { pausaSola: d.st.pausa === 'sola', frasesQuieto: d.frases.filter(x => /b-gen-01[45]/.test(x)) }); await pg.context().close();
  }
  if (ESC.includes('g')) { // g) «elegir niño equivocado»: teclas al azar no entran; confirmar con la misma tecla; «No soy yo» no guarda nada
    const { pg, errs } = await abrir(b); await listo(pg); await pg.evaluate(([f, v]) => { __clase.fecha(f); __clase.vel(v); }, [fecha, VEL]);
    const nota = n => pg.evaluate(n => { Entrada._nota(n, 90, true, performance.now(), 'prueba'); setTimeout(() => Entrada._nota(n, 0, false, performance.now(), 'prueba'), 120); }, n);
    const est = () => pg.evaluate(() => __clase.estado(true));
    const hasta = async (f, ms) => { const t0 = Date.now(); for (;;) { const s = await est(); if (f(s)) return s; if (Date.now() - t0 > ms) return s; await espera(300); } };
    const res = []; const ok = (nombre, cond) => { res.push({ nombre, ok: !!cond }); };
    await pg.keyboard.press('Space').catch(() => { }); await pg.mouse.click(640, 400);
    let s = await hasta(x => x.pantalla === 'portada', 40000); await espera(3500); await nota(60);
    s = await hasta(x => x.pantalla === 'quien' && x.arr && true, 40000); await espera(3000);
    await nota(50); await espera(600); await nota(52); await espera(1200); s = await est(); ok('dos teclas distintas del mismo lado NO empiezan', s.pantalla === 'quien');
    await nota(52); await espera(800); s = await hasta(x => x.pantalla === 'clase', 45000); ok('la misma tecla confirma y entra David ' + JSON.stringify([s.pantalla, s.nino, s.leccion]), s.pantalla === 'clase' && s.nino === 'david');
    await hasta(x => x.momento, 20000); await espera(2500);
    await pg.evaluate(() => { Pausa.abrir('boton', { tecla: false }); }); await espera(800); await pg.screenshot({ path: OUT + '/g-pausa-no-soy-yo.png' });
    await pg.evaluate(() => { document.querySelector('#p-pausa button[data-a=otro]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
    s = await hasta(x => x.pantalla === 'quien', 25000); ok('«No soy yo» vuelve a elegir niño', s.pantalla === 'quien');
    const g = await pg.evaluate(() => JSON.stringify(__clase.guardado())); ok('nada guardado de David (sin parcial, sin historial)', !/"parcial":\{/.test(g) && !/"hist":\[\{/.test(g));
    await espera(3500); await nota(72); await espera(600); await nota(72); s = await hasta(x => x.pantalla === 'clase', 25000); ok('luego Sarah entra a su lección 1', s.pantalla === 'clase' && s.nino === 'sarah' && s.leccion === 'l1');
    console.log(JSON.stringify({ escenario: 'g', pruebas: res, erroresConsola: errs.length, errores: errs.slice(0, 5) })); resumen.push({ escenario: 'g', llegoAlCierre: res.every(x => x.ok), velaApagada: true, minutosSimulados: 0, erroresConsola: errs.length, choquesTotal: 0 }); await pg.context().close();
  }
  if (ESC.includes('f')) { // f) duda: tarda 5–9 s en cada nota (se observa 6 min simulados)
    const { pg, errs } = await abrir(b); await listo(pg); await pg.evaluate(([f, v]) => { __clase.fecha(f); __clase.vel(v); __clase.nino('duda', 'sarah'); }, [fecha, VEL]);
    const r = await correr(pg, 'f-duda', st => st.vt > 420, 400); const d = await datos(pg); informe('f', "Sarah 'duda'", r, d, errs, { dudas: d.st.log.filter(x => x.tipo === 'duda').length }); await pg.context().close();
  }
  fs.writeFileSync(OUT + '/resumen.json', JSON.stringify(resumen, null, 1)); console.log('RESUMEN ' + JSON.stringify(resumen.map(x => ({ e: x.escenario, cierre: x.llegoAlCierre, vela: x.velaApagada, min: x.minutosSimulados, errores: x.erroresConsola, choques: x.choquesTotal }))));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
