// Prueba del MODO PADRES (barra de padres) con el niño simulado.
// Uso: (cd web && python3 -m http.server 8802) y luego: CLASE_URL=http://localhost:8802/clase/ node pruebas/modo-padres.js
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const { instalar } = require('./_servir-web.js');
const BASE = (process.env.CLASE_URL || 'http://localhost:8802/clase/').replace(/\?.*$/, '') + '?sim=1';
const espera = ms => new Promise(r => setTimeout(r, ms));
let fallos = 0;
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'FALLA') + ' ' + m + (x !== undefined ? ' · ' + JSON.stringify(x) : '')); if (!c) fallos++; };
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const cx = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: false, serviceWorkers: 'block' }); await instalar(cx, BASE); const pg = await cx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await pg.goto(BASE); await pg.waitForFunction(() => window.__clase && window.__clase.listo, null, { timeout: 60000 });
  await pg.evaluate(() => { __clase.fecha('2027-02-02'); __clase.vel(8); __clase.nino('bueno', 'sarah'); });
  const est = () => pg.evaluate(() => __clase.estado());
  const frasesN = id => pg.evaluate(i => __clase.estado(true).log.filter(x => x.tipo === 'frase' && x.id === i).length, id);
  await pg.waitForFunction(() => { const s = __clase.estado(); return s.pantalla === 'clase' && s.momentoIdx >= 2 && s.paso; }, null, { timeout: 240000 });
  // 1. abrir la barra: mantener 3 s el sello
  const sb = await pg.locator('#sello').boundingBox(); await pg.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await pg.mouse.down(); await espera(1200);
  ok((await est()).pausa === null, 'a 1,2 s del sello todavía no se abre'); await espera(2100); await pg.mouse.up(); await espera(500);
  let s = await est(); ok(s.pausa === 'padres', 'la barra abre la pausa de padres', s.pausa); ok(await pg.locator('#padres.on').count() === 1, 'la barra está visible');
  ok(await pg.locator('#p-panel.on, #p-pausa.on').count() === 0, 'no se abrió el panel ni la pantalla de pausa');
  await pg.screenshot({ path: '/tmp/padres-barra.png' });
  // 2. pausa de 30 s sin que arranque sola, ni con tecla aguda
  const vt0 = s.vt, paso0 = s.paso, mom0 = s.momentoIdx, bien0 = await frasesN('b-gen-031') + await frasesN('b-gen-009');
  await espera(15000);
  await pg.evaluate(() => { Entrada.bytes([0x90, G.d.calib.hi, 90], performance.now(), 'midi', 'simulado'); Entrada.bytes([0x80, G.d.calib.hi, 0], performance.now(), 'midi', 'simulado'); });
  await pg.keyboard.press('Enter'); await pg.keyboard.press('KeyL'); await espera(15500);
  s = await est(); ok(s.pausa === 'padres', 'a los 30 s sigue en pausa (tecla aguda no la reanuda)', s.pausa); ok(Math.abs(s.vt - vt0) < .05, 'el reloj no avanzó', [vt0, s.vt]);
  ok(await pg.locator('#padres-cinta.on').count() === 1 || await pg.locator('#padres.on').count() === 1, 'hay aviso visible de la pausa (cinta o barra)');
  // 3. Seguir: mismo paso, sin repetir la bienvenida
  await pg.evaluate(() => V.padres.mostrar(true)); await pg.locator('#padres [data-a=seguir]').click(); await espera(2500); s = await est();
  ok(s.pausa === null, 'Seguir reanuda'); ok(s.momentoIdx === mom0, 'sigue en el mismo momento', [mom0, s.momentoIdx]);
  ok(s.vt > vt0 + 1, 'el reloj corre otra vez', s.vt - vt0);
  ok((await frasesN('b-gen-031') + await frasesN('b-gen-009')) === bien0, 'no repitió «ya volvimos» / «aquí íbamos»');
  const momLog = await pg.evaluate(([v]) => __clase.estado(true).log.filter(x => x.tipo === 'momento' && x.t >= v).length, [vt0]); ok(momLog === 0, 'no reinició el momento (ningún «momento» nuevo en el log)', momLog);
  // 4. saltar momento (atajo P y botón)
  await pg.keyboard.press('KeyP'); await espera(400); s = await est(); ok(s.pausa === 'padres', 'atajo P abre la barra con ?sim=1'); const idx1 = s.momentoIdx;
  await pg.locator('#padres [data-a=saltar]').click(); await espera(900); s = await est();
  ok(s.momentoIdx === idx1 + 1, 'Saltar momento pasa al siguiente', [idx1, s.momentoIdx]); ok(s.pausa === 'padres', 'después de saltar sigue en pausa de padres');
  let sal = await pg.evaluate(() => (C.clase.reg.saltados || []).map(x => x.momento)); ok(sal.length === 1, 'el momento saltado queda anotado «por papá»', sal);
  // 5. Ir a… (a un momento más adelante) y momento anterior
  await pg.locator('#padres [data-a=ir]').click(); await espera(300); ok(await pg.locator('#padres-ir.on').count() === 1, 'se abre la lista Ir a…');
  await pg.screenshot({ path: '/tmp/padres-ir.png' });
  await pg.locator('#padres-ir button[data-k="5"]').click(); await espera(900); s = await est(); ok(s.momentoIdx === 5, 'Ir a… salta al momento 6', s.momentoIdx);
  sal = await pg.evaluate(() => (C.clase.reg.saltados || []).map(x => x.idx)); ok([idx1, idx1 + 1, 3, 4].filter(i => i < 5).every(i => sal.includes(i) || i < idx1), 'los momentos intermedios quedan saltados', sal);
  await pg.locator('#padres [data-a=anterior]').click(); await espera(900); s = await est(); ok(s.momentoIdx === 4, 'Momento anterior vuelve al 5', s.momentoIdx);
  sal = await pg.evaluate(() => (C.clase.reg.saltados || []).map(x => x.idx)); ok(!sal.includes(4), 'el momento al que se vuelve deja de estar saltado', sal);
  // 6. saltar frase y Seguir en el momento nuevo
  await pg.locator('#padres [data-a=seguir]').click(); await espera(1500); s = await est(); ok(s.pausa === null && s.momentoIdx === 4, 'Seguir en el momento nuevo');
  // 7. panel desde la barra y volver sin reiniciar
  await pg.keyboard.press('KeyP'); await espera(300); const m7 = (await est()).momentoIdx, n7 = await pg.evaluate(() => __clase.estado(true).log.filter(x => x.tipo === 'momento').length);
  await pg.locator('#padres [data-a=panel]').click(); await espera(600); ok(await pg.evaluate(() => !!C.panel), 'Panel se abre desde la barra');
  await pg.evaluate(() => Panel.cerrar()); await espera(500); s = await est(); ok(s.pausa === 'padres' && await pg.locator('#padres.on').count() === 1, 'al cerrar el panel vuelve la barra, en pausa');
  ok(await pg.evaluate(() => __clase.estado(true).log.filter(x => x.tipo === 'momento').length) === n7 && s.momentoIdx === m7, 'no reinició el momento');
  // 8. Terminar por hoy: pide mantener 1,5 s
  const fb = await pg.locator('#padres [data-a=terminar]').boundingBox(); await pg.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2); await pg.mouse.down(); await espera(700); await pg.mouse.up(); await espera(800);
  ok((await est()).pausa === 'padres', 'un toque corto en Terminar por hoy no termina');
  await pg.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2); await pg.mouse.down(); await espera(1900); await pg.mouse.up(); await espera(1500); s = await est();
  ok(s.ultimaClase && s.ultimaClase.fin === 'terminada', 'mantener 1,5 s termina la clase como incompleta', s.ultimaClase);
  const g = await pg.evaluate(() => __clase.guardado().ninos.sarah); const ses = g.sesiones[g.sesiones.length - 1];
  ok(ses && ses.fin === 'terminada' && Array.isArray(ses.saltados) && ses.saltados.length > 0, 'la sesión guarda «saltados» y queda terminada', ses && ses.saltados); ok(!g.hechas.some(h => h.id === 'l1'), 'la lección no cuenta como hecha');
  ok(errs.length === 0, '0 errores en consola', errs.slice(0, 3));
  await b.close(); console.log(fallos ? 'FALLAS: ' + fallos : 'TODO BIEN'); process.exit(fallos ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
