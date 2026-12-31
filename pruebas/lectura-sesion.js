// Lectura continua de punta a punta con un piano simulado: diez hojas seguidas sin tocar el computador,
// pausa desde el piano, pausa sola si no llega nada, y lo que queda guardado.
// Uso: node build.js && node pruebas/lectura-sesion.js [CARPETA_CAPTURAS]
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const WEB = path.join(__dirname, '..', 'web'), OUT = process.argv[2] || '/tmp/lectura';
fs.mkdirSync(OUT, { recursive: true });
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const servidor = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(WEB, p);
  if (!f.startsWith(WEB) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const espera = ms => new Promise(r => setTimeout(r, ms));
const STUB = () => {
  const entrada = { id: 'sim', name: 'Piano simulado', state: 'connected', onmidimessage: null };
  navigator.requestMIDIAccess = () => Promise.resolve({ inputs: new Map([['sim', entrada]]), onstatechange: null });
  const manda = d => entrada.onmidimessage && entrada.onmidimessage({ data: d, timeStamp: performance.now() });
  window.__pulsa = m => { manda([0x90, m, 80]); manda([0x80, m, 0]); };
  window.__aTempo = (lista, mala) => lista.forEach((e, i) => setTimeout(() => window.__pulsa(i === mala ? e.midi + 1 : e.midi), Math.max(0, e.t - performance.now() + 15)));
};

(async () => {
  await new Promise(r => servidor.listen(0, '127.0.0.1', r));
  const BASE = `http://127.0.0.1:${servidor.address().port}/conservatorio/`;
  const nav = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const pg = await (await nav.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
  await pg.addInitScript(STUB);
  // SIN_RELOJ=1: como cuando otro programa (ECOSET) tiene tomada la salida de audio y el reloj de sonido no avanza
  if (process.env.SIN_RELOJ) await pg.addInitScript(() => Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get: () => 0 }));
  const errores = [];
  pg.on('pageerror', e => errores.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
  const foto = n => pg.screenshot({ path: `${OUT}/${n}.png` });
  const fase = f => pg.waitForFunction(x => document.querySelector('.atril') && document.querySelector('.atril').dataset.fase === x, f, { timeout: 60000 });
  const intentos = () => pg.evaluate(() => CONS.bd.todos('intentos'));
  // waitForFunction no espera promesas: se pregunta hasta que estén guardados
  const hasta = async n => { for (let t = 0; (await intentos()).length < n; t++) { assert(t < 600, 'no llegaron ' + n + ' hojas'); await espera(100); } };

  await pg.goto(BASE); await pg.waitForFunction(() => window.CONS && CONS.listo);
  await pg.evaluate(() => CONS.bd.ponerAjuste('lectura', { segundos: 1, tempo: 92, voz: false, extremos: null, manos: '', dedos: 'comienzo' }));
  await pg.goto(BASE + '#lectura'); await pg.waitForSelector('#sentarme-leer'); await foto('1-inicio');
  await pg.click('#sentarme-leer');
  await fase('aprender'); await pg.evaluate(() => { __pulsa(21); __pulsa(108); });

  const N = Number(process.env.HOJAS || 12), vistas = new Set(), manos = [], largos = [];
  let previa = -1;
  for (let k = 0; k < N; k++) {
    await pg.waitForFunction(s => CONS._lectura && CONS._lectura.ejercicio.semilla !== s && document.querySelector('.atril').dataset.fase === 'mirar', previa, { timeout: 60000 });
    const x = await pg.evaluate(() => ({ s: CONS._lectura.ejercicio.semilla, m: CONS._lectura.pedido.manos, x: CONS.lc.huella(CONS._lectura.ejercicio).exacta }));
    previa = x.s; assert(!vistas.has(x.x), 'hoja repetida'); vistas.add(x.x); manos.push(x.m);
    if (k === 0 || k === N - 1) await foto(`2-mirar-${k}`);
    await pg.waitForFunction(() => CONS._tarea, null, { timeout: 30000 });
    await pg.evaluate(mala => __aTempo(CONS._tarea.esperadas(), mala), k % 4 === 3 ? 2 : -1);
    if (k === 1) { await fase('tocar'); await foto('3-tocando'); }
    // sin parada: apenas termina, ya está la siguiente para mirar
    await hasta(k + 1);
    await pg.waitForFunction(s => CONS._lectura.ejercicio.semilla !== s && document.querySelector('.atril').dataset.fase === 'mirar', x.s, { timeout: 30000 });
    assert(await pg.evaluate(() => /Anterior/.test(document.querySelector('.at-puntas em').textContent)), 'falta la línea de la anterior');
    largos.push(await pg.evaluate(() => CONS._lectura.ejercicio.compases));
  }
  let v = await intentos();
  assert.strictEqual(v.length, N);
  assert(new Set(v.map(i => i.sentada)).size === 1 && v.every((i, k) => i.bien > 0 && (k % 4 === 3 ? i.mal > 0 : i.mal === 0) && i.lc && i.ejercicio && i.midi.length), JSON.stringify(v.map(i => [i.bien, i.mal])));
  console.log('manos:', manos.join(' '), '\ncompases:', largos.join(' '));
  // la tecla más grave pausa mientras mira; DO sigue
  await fase('mirar'); await pg.evaluate(() => __pulsa(21));
  await pg.waitForSelector('.at-pausa'); await foto('5-pausa');
  // el tamaño se gradúa con + y -, y se recuerda
  const ancho = () => pg.evaluate(() => { const l = [...document.querySelectorAll('.at-hoja g.staff')][0].querySelectorAll(':scope>path'); return l[4].getBoundingClientRect().top - l[0].getBoundingClientRect().top; });
  await espera(400); const a0 = await ancho();
  await pg.keyboard.press('-'); await pg.keyboard.press('-'); await espera(1500); const a1 = await ancho(); await foto('2b-pequena');
  assert(a1 < a0 * .9, 'no se achicó ' + a0 + ' ' + a1);
  assert.strictEqual((await pg.evaluate(() => CONS.bd.ajuste('lectura', {}))).tamano, 0);
  await pg.keyboard.press('+'); await pg.keyboard.press('+'); await espera(1500);
  console.log('comentarios:', [...new Set(v.map(i => i.frase))].join(' | '));

  await pg.evaluate(() => __pulsa(60)); await pg.waitForSelector('.at-pausa', { state: 'hidden' });
  // no toca nada: se pausa sola y esa hoja no queda
  await pg.waitForSelector('.at-pausa', { timeout: 60000 }); await foto('6-silencio');
  v = await intentos(); const antes = v.length;
  await pg.evaluate(() => __pulsa(71)); // SI: terminar
  await pg.waitForFunction(() => document.querySelector('.atril[data-fase=leccion], .reporte'), null, { timeout: 30000 });
  if (await pg.locator('.atril[data-fase=leccion]').count()) await pg.evaluate(() => __pulsa(108));
  await pg.waitForSelector('.reporte'); await espera(3800); await foto('6b-cierre');
  await pg.evaluate(() => __pulsa(64)); await espera(1500); // MI: oye la mejor hoja y no cierra
  assert.strictEqual(await pg.locator('.reporte').count(), 1); // el cierre espera: SI, listo por hoy
  await pg.evaluate(() => __pulsa(71));
  await pg.waitForFunction(() => !document.querySelector('.atril'), null, { timeout: 30000 });
  await pg.waitForSelector('#sentarme-leer');
  assert.strictEqual((await intentos()).length, antes);
  assert.strictEqual(await pg.locator('.atril').count(), 0);

  // con historial que lo respalde, al terminar llega una pequeña lección (nunca entre hojas)
  await pg.evaluate(async () => {
    const t = Date.now() - 86400000;
    await CONS.bd.ponerAjuste('lectura', Object.assign(await CONS.bd.ajuste('lectura', {}), { lecciones: [] }));
    for (const i of await CONS.bd.todos('intentos')) await CONS.bd.borrar('intentos', i.id);
    for (let k = 0; k < 20; k++) await CONS.bd.guardar('intentos', { id: 'h' + k, fecha: new Date(t + k * 60000).toISOString(), modo: 'vista', lc: { semilla: k + 1, params: { manos: 'd' }, porHabilidad: { 'int.2@sol': { bien: k < 8 ? 6 : 10, total: 10, tarde: 0 } }, resumen: { notas: 10, aciertos: 10, ritmo: 10, extras: 0, paradas: 0, completo: true, tocado: true } } });
  });
  await pg.goto(BASE + '#lectura'); await pg.reload(); await pg.click('#sentarme-leer');
  await pg.waitForFunction(() => CONS._tarea, null, { timeout: 30000 });
  await pg.evaluate(() => __aTempo(CONS._tarea.esperadas()));
  await pg.waitForFunction(() => document.querySelector('.atril').dataset.fase === 'mirar' && CONS._atril, null, { timeout: 60000 });
  await hasta(21);
  await pg.waitForFunction(() => document.querySelector('.atril').dataset.fase === 'mirar', null, { timeout: 30000 });
  await pg.evaluate(() => __pulsa(21)); await pg.waitForSelector('.at-pausa', { timeout: 30000 }); await pg.evaluate(() => __pulsa(71));
  await pg.waitForFunction(() => !!document.querySelector('.atril[data-fase=leccion]'), null, { timeout: 60000 });
  await espera(700); await foto('8-leccion');
  await pg.evaluate(() => __pulsa(108)); // la más aguda: seguir
  await pg.waitForSelector('.reporte'); await espera(3800); await foto('9-cierre'); await pg.evaluate(() => __pulsa(71));
  await pg.waitForFunction(() => !document.querySelector('.atril'), null, { timeout: 30000 });
  assert.strictEqual((await pg.evaluate(() => CONS.bd.ajuste('lectura', {}))).lecciones.length, 1);
  const fin = await pg.evaluate(async () => CONS.lc.resumen(await CONS.bd.todos('intentos'))); assert(fin.hojas >= 1 && /^Hoy, /.test(fin.texto), JSON.stringify(fin));

  await pg.goto(BASE + '#horizontes'); 
  for (let i = 0; i < 7; i++) { // el camino: un momento a la vez
    await pg.click(`#horizontes .camino li:nth-child(${i + 1}) button`);
    await pg.waitForFunction(n => location.hash === '#horizontes/' + n && document.querySelectorAll('#horizontes .papel').length === CONS.lc.HORIZONTES[n].ejercicios.length && [...document.querySelectorAll('#horizontes .papel')].every(p => p.querySelector('svg')), i, { timeout: 30000 });
  }
  await foto('7-horizontes');
  assert.deepStrictEqual(errores, []);
  console.log('BIEN:', N, 'hojas seguidas sin tocar el computador');
  await nav.close(); servidor.close();
})().catch(e => { console.error(e); process.exit(1); });
