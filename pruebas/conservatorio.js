// Prueba de «El Conservatorio» con un teclado MIDI simulado.
// Uso: node build.js && node pruebas/conservatorio.js [CARPETA_CAPTURAS]   (MI_MUSICA=carpeta opcional con .musicxml privados)
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const WEB = path.join(__dirname, '..', 'web'), OUT = process.argv[2] || '/tmp/cons';
fs.mkdirSync(OUT, { recursive: true });
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const servidor = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(WEB, p);
  if (!f.startsWith(WEB) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const espera = ms => new Promise(r => setTimeout(r, ms));

// ---- partitura de prueba (ejercicio propio): dos manos, repetición, ligadura, acorde y silencio ----
const n = (p, o, d, s, ex = {}) => '<note>' + (ex.acorde ? '<chord/>' : '') + (p ? `<pitch><step>${p}</step><octave>${o}</octave></pitch>` : '<rest/>') + `<duration>${d}</duration>` + (ex.liga ? `<tie type="${ex.liga}"/>` : '') + `<voice>${s}</voice><type>${{ 1: 'quarter', 2: 'half', 4: 'whole' }[d]}</type><staff>${s}</staff>` + (ex.liga ? `<notations><tied type="${ex.liga}"/></notations>` : '') + '</note>';
const atras = '<backup><duration>4</duration></backup>';
const compases = [
  [n('C', 5, 1, 1) + n('D', 5, 1, 1) + n('E', 5, 2, 1), n('C', 3, 4, 2) + n('G', 3, 4, 2, { acorde: true })],
  [n('F', 5, 2, 1) + n('G', 5, 2, 1, { liga: 'start' }), n('D', 3, 2, 2) + n('E', 3, 2, 2)],
  [n('G', 5, 2, 1, { liga: 'stop' }) + n(null, 0, 2, 1), n('C', 3, 4, 2)],
  [n('E', 5, 1, 1) + n('D', 5, 1, 1) + n('C', 5, 2, 1), n('C', 3, 4, 2)]
];
const XML = '<?xml version="1.0" encoding="UTF-8"?><score-partwise version="3.1"><work><work-title>Prueba de dos manos</work-title></work><identification><creator type="composer">Ejercicio de prueba</creator></identification><part-list><score-part id="P1"><part-name print-object="no">Piano</part-name></score-part></part-list><part id="P1">' +
  compases.map(([d, i], k) => `<measure number="${k + 1}">` + (k === 0 ? '<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef></attributes><barline location="left"><repeat direction="forward"/></barline>' : '') + d + atras + i + (k === 1 ? '<barline location="right"><repeat direction="backward"/></barline>' : '') + '</measure>').join('') + '</part></score-partwise>';

// zip sin compresión, para probar .mxl
function zip(entradas) {
  const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; };
  const locales = [], centro = []; let pos = 0;
  for (const [nombre, texto] of entradas) {
    const d = Buffer.from(texto), nm = Buffer.from(nombre), l = Buffer.alloc(30), c = Buffer.alloc(46);
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(20, 4); l.writeUInt32LE(crc(d), 14); l.writeUInt32LE(d.length, 18); l.writeUInt32LE(d.length, 22); l.writeUInt16LE(nm.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt32LE(crc(d), 16); c.writeUInt32LE(d.length, 20); c.writeUInt32LE(d.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(pos, 42);
    locales.push(l, nm, d); centro.push(c, nm); pos += 30 + nm.length + d.length;
  }
  const cd = Buffer.concat(centro), fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0); fin.writeUInt16LE(entradas.length, 8); fin.writeUInt16LE(entradas.length, 10); fin.writeUInt32LE(cd.length, 12); fin.writeUInt32LE(pos, 16);
  return Buffer.concat([...locales, cd, fin]);
}

const STUB = () => {
  const entrada = { id: 'sim', name: 'Piano simulado', state: 'connected', onmidimessage: null };
  navigator.requestMIDIAccess = () => Promise.resolve({ inputs: new Map([['sim', entrada]]), onstatechange: null });
  const manda = d => entrada.onmidimessage && entrada.onmidimessage({ data: d, timeStamp: performance.now() });
  window.__midi = {
    on: m => manda([0x90, m, 80]), off: m => manda([0x80, m, 0]),
    pulsa(m) { this.on(m); this.off(m); },
    /* toca a tempo lo esperado; salta = índices que no toca; extra = índices donde además mete una nota mala */
    aTempo(lista, salta = [], extra = []) {
      lista.forEach((e, i) => { if (salta.includes(i)) return; setTimeout(() => { this.pulsa(e.midi); if (extra.includes(i)) this.pulsa(e.midi + 1); }, Math.max(0, e.t - performance.now() + 15)); });
    }
  };
};

(async () => {
  await new Promise(r => servidor.listen(0, '127.0.0.1', r));
  const BASE = `http://127.0.0.1:${servidor.address().port}/conservatorio/`;
  const nav = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const cx = await nav.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, acceptDownloads: true });
  await cx.addInitScript(STUB);
  const pg = await cx.newPage(), errores = [], avisos = [];
  const vigilar = p => { p.on('pageerror', e => errores.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error') errores.push('console: ' + m.text()); else if (m.type() === 'warning') avisos.push(m.text()); }); };
  vigilar(pg);
  const foto = async nombre => { await espera(350); await pg.screenshot({ path: `${OUT}/${nombre}.png` }); };
  const bd = (tienda) => pg.evaluate(t => CONS.bd.todos(t), tienda);
  const ir = async h => { await pg.evaluate(x => { location.hash = x; }, h); await espera(250); await pg.evaluate(() => CONS.app && 0); };

  await pg.goto(BASE); await pg.waitForFunction(() => window.CONS && CONS.listo);
  await pg.waitForSelector('#sentarme'); await foto('01-esta-noche');
  assert.strictEqual(await pg.evaluate(() => CONS.audio.cargarPiano()), 'salamander');
  assert.strictEqual(await pg.locator('#midi-aviso').isVisible(), false);

  // ---- biblioteca: musicxml, mxl y pdf ----
  await pg.goto(BASE + '#biblioteca'); await pg.waitForSelector('#traer', { state: 'attached' });
  const otra = await cx.newPage(); vigilar(otra);
  await otra.setContent([1, 2, 3].map(k => `<div style="height:96vh;page-break-after:always;font:28px serif;text-align:center"><h1>Página de prueba ${k}</h1>` + '<div style="border-top:1px solid #000;margin:40px;height:14px"></div>'.repeat(18) + '</div>').join(''));
  const pdf = await otra.pdf({ format: 'A4' }); await otra.close();
  const mxl = zip([['META-INF/container.xml', '<?xml version="1.0"?><container><rootfiles><rootfile full-path="p.xml"/></rootfiles></container>'], ['p.xml', XML.replace('Prueba de dos manos', 'Comprimida')]]);
  await pg.setInputFiles('#traer', [
    { name: 'prueba.musicxml', mimeType: 'application/xml', buffer: Buffer.from(XML) },
    { name: 'comprimida.mxl', mimeType: 'application/zip', buffer: mxl },
    { name: 'libro de prueba.pdf', mimeType: 'application/pdf', buffer: pdf }
  ]);
  await pg.waitForFunction(() => document.querySelectorAll('.lomo').length === 3); await foto('02-biblioteca');

  // ---- estudio, a mi paso ----
  await pg.click('.lomo[data-nombre="Prueba de dos manos"] .abrir');
  await pg.waitForSelector('#hoja g.measure');
  assert.strictEqual(await pg.locator('#hoja g.measure').count(), 4);
  await pg.click('#empezar');
  await pg.evaluate(() => __midi.pulsa(61)); // una mala
  await foto('03-estudio-a-mi-paso');
  const pasos = await pg.evaluate(async () => {
    let k = 0; const vistos = [];
    while (CONS._tarea.esperadas().length && k < 60) {
      const e = CONS._tarea.esperadas(); vistos.push(e.join('+'));
      e.forEach(m => __midi.on(m)); e.forEach(m => __midi.off(m)); k++;
      await new Promise(r => setTimeout(r, 40));
    }
    return vistos;
  });
  // con repetición: compases 1-2, 1-2, 3-4; la ligadura no se repite
  assert.deepStrictEqual(pasos.slice(0, 5), ['72+48+55', '74', '76', '77+50', '79+52'], 'pasos: ' + pasos.join(' '));
  assert.strictEqual(pasos.length, 5 * 2 + 1 + 3, 'repetición y ligadura: ' + pasos.join(' '));
  await pg.waitForSelector('#informe');
  let ins = await bd('intentos');
  assert.strictEqual(ins.length, 1); assert.strictEqual(ins[0].modo, 'paso'); assert.strictEqual(ins[0].mal, 1); assert(ins[0].bien >= 18);
  await foto('04-estudio-informe-paso');

  // rango, mano, pendiente y nota
  await pg.click('#hoja g.measure >> nth=2'); await pg.click('#hoja g.measure >> nth=3');
  assert.strictEqual(await pg.textContent('#rango'), 'Compases 3–4');
  await pg.click('#pendiente'); await pg.fill('#nota', 'Como un bajo de vals.'); await pg.locator('#nota').blur();
  await pg.click('#mano-d');

  // ---- a tempo, con fallos ----
  await pg.click('#todo'); await pg.click('#mano-a'); await pg.click('#modo-tempo'); await pg.fill('#tempo', '150'); await pg.locator('#tempo').blur();
  await pg.click('#empezar');
  const esp = await pg.evaluate(() => CONS._tarea.esperadas());
  // salta todo lo del compás 4 menos una nota, y mete una mala
  await pg.evaluate(([l]) => __midi.aTempo(l, [l.length - 3, l.length - 2], [4]), [esp]);
  await espera(3000); await foto('05-estudio-a-tempo');
  await pg.waitForSelector('#informe', { timeout: 40000 });
  ins = (await bd('intentos')).filter(i => i.modo === 'tempo');
  assert.strictEqual(ins.length, 1);
  assert.strictEqual(ins[0].bien, esp.length - 2, JSON.stringify(ins[0])); assert.strictEqual(ins[0].mal, 3, JSON.stringify(ins[0]));
  assert(ins[0].desvioMs < 90, 'desvío ' + ins[0].desvioMs); assert(ins[0].completo);
  assert(await pg.locator('g.measure.pesado').count() >= 1);
  await foto('06-estudio-informe-tempo');

  // escuchar y continuar donde quedó
  await pg.click('#escuchar'); await espera(1200); await pg.click('#escuchar');
  await pg.reload(); await pg.waitForSelector('#hoja g.measure.pendiente');
  assert.strictEqual(await pg.inputValue('#tempo'), '150'); assert.strictEqual(await pg.inputValue('#nota'), 'Como un bajo de vals.');

  // ---- Bartók: solo en Mikrokosmos (aquí, un ejercicio propio con ese nombre) ----
  assert.strictEqual(await pg.locator('#bartok').count(), 0);
  const voces = []; pg.on('request', r => { const m = r.url().match(/voces\/lectura\/(.+)\.mp3/); if (m) voces.push(m[1]); });
  await pg.goto(BASE + '#biblioteca');
  await pg.setInputFiles('#traer', [{ name: 'Mikrokosmos de prueba.musicxml', mimeType: 'application/xml', buffer: Buffer.from(XML.replace(/<work>.*<\/work>/, '')) }]);
  await pg.click('.lomo[data-nombre="Mikrokosmos de prueba"] .abrir'); await pg.waitForSelector('#bartok[data-frases]');
  const dice = () => pg.getAttribute('#bartok', 'data-frases');
  assert.strictEqual(await dice(), 'bk-empezar bk-mira');
  await pg.waitForFunction(() => ['1', '2'].includes(document.querySelector('#bartok .at-cara').dataset.boca)); await foto('19-bartok-antes');
  // al empezar se calla, y no vuelve a hablar mientras toca
  await pg.click('#empezar'); await espera(500); const antesDeTocar = voces.length;
  const tocarBien = () => pg.evaluate(async () => { let k = 0; while (CONS._tarea.esperadas().length && k++ < 60) { const e = CONS._tarea.esperadas(); e.forEach(m => __midi.on(m)); e.forEach(m => __midi.off(m)); await new Promise(r => setTimeout(r, 40)); } });
  await espera(1500); assert.notStrictEqual(await pg.evaluate(() => document.querySelector('#bartok .at-cara').dataset.boca), '2');
  assert.strictEqual(voces.length, antesDeTocar);
  await tocarBien(); await pg.waitForSelector('#bartok[data-frases="bk-bien"]'); await espera(1000); assert(voces.includes('bk-bien')); await foto('20-bartok-despues');
  await pg.click('#mano-d'); assert.strictEqual(await dice(), 'bk-der');
  await pg.click('#mano-a'); assert.strictEqual(await dice(), 'bk-juntas');
  // con la voz apagada queda escrito, y así sigue al volver
  await pg.click('#bartok-voz'); const calladas = voces.length;
  await pg.click('#empezar'); await tocarBien(); await pg.waitForSelector('#bartok[data-frases="bk-cantar"]'); await espera(1000);
  assert.strictEqual(voces.length, calladas);
  await pg.reload(); await pg.waitForSelector('#bartok[data-frases]'); assert.strictEqual(await pg.textContent('#bartok-voz'), 'Voz apagada');
  // qué dice según la partitura y según las pasadas
  const reglas = await pg.evaluate(() => {
    const B = CONS.bartok, nota = (q, midi, mano) => ({ q, dur: 1, midi, mano });
    const mod = (der, izq) => ({ orden: der.map((c, k) => ({ c: k, dur: 4, notas: [...c.map((m, j) => m && nota(j, m, 'd')), ...izq[k].map((m, j) => m && nota(j, m, 'i'))].filter(Boolean) })) });
    const X = [60, 62, 64, 65], Y = [67, 65, 64, 62], O = [0, 0, 0, 0], abajo = c => c.map(m => m - 24);
    const f = (d, i) => Object.entries(B.forma(mod(d, i))).filter(x => x[1]).map(x => x[0]).join();
    const pas = (x, dias = 0) => Object.assign({ fecha: new Date(Date.now() - dias * 864e5).toISOString(), completo: true, bien: 20, mal: 0, paradas: 0, modo: 'tempo', mano: 'a', compases: '1–4', porCompas: [1, 2, 3, 4].map(n => ({ n: String(n), bien: 5, mal: 0, ritmoMal: 0 })) }, x);
    const con = (...m) => m.map((mal, k) => ({ n: String(k + 1), bien: 5, mal, ritmoMal: 0 }));
    const d = (...s) => { const r = B.despues({ suyas: s, todo: true }); return r && r.id + (r.compas || ''); };
    const nada = { }; const a = (...s) => B.antes({ suyas: s, todas: [pas({})], forma: nada }).join();
    return {
      unisono: f([X, Y], [abajo(X), abajo(Y)]), separan: f([X, Y], [abajo(X), [43, 45, 47, 48]]), sigue: f([X, Y, O], [O, abajo(X), abajo(Y)]), repite: f([X, X], [O, O]), nada: f([X, Y], [[48, 47, 45, 43], [43, 47, 48, 50]]),
      nueva: a(), dias: a(pas({}, 4)),
      incompleta: d(pas({ completo: false })), pedazo: d(pas({ mal: 4, porCompas: con(0, 4, 0, 0) })), despacio: d(pas({ mal: 10, porCompas: con(3, 3, 2, 2) })), pocas: d(pas({ mal: 2, porCompas: con(1, 1, 0, 0) })),
      vuelve: d(...[1, 2, 3].map(() => pas({ mal: 10, porCompas: con(3, 3, 2, 2) }))), largo: d(pas({ porCompas: [{ n: '1', bien: 20, mal: 0, ritmoMal: 8 }] })), ya: d(pas({}, 1), pas({})), leyendo: d(pas({}), pas({}), pas({}), pas({})), callado: d(pas({}), pas({}), pas({}), pas({}), pas({})),
      sinTexto: ['empezar', 'mira', 'dias', 'repite', 'cambia', 'frases', 'alta', 'descansa', 'dentro', 'unisono', 'separan', 'sigue', 'ya', 'bien', 'cantar', 'sinmirar', 'leyendo', 'vuelve', 'pedazo', 'despacio', 'largo', 'der', 'izq', 'juntas'].filter(x => !CONS.FRASES['bk-' + x])
    };
  });
  assert.deepStrictEqual(reglas, { unisono: 'unisono', separan: 'separan', sigue: 'sigue', repite: 'repite', nada: '', nueva: 'bk-mira,bk-frases', dias: 'bk-dias', incompleta: null, pedazo: 'bk-pedazo2', despacio: 'bk-despacio', pocas: null, vuelve: 'bk-vuelve', largo: 'bk-largo', ya: 'bk-ya', leyendo: 'bk-leyendo', callado: null, sinTexto: [] });
  await pg.goto(BASE + '#biblioteca'); await pg.click('.lomo[data-nombre="Mikrokosmos de prueba"] .borrar'); await pg.click('#modal-ok');
  await pg.waitForFunction(() => document.querySelectorAll('.lomo').length === 3);

  // .mxl
  await pg.goto(BASE + '#biblioteca'); await pg.click('.lomo[data-nombre="comprimida"] .abrir'); await pg.waitForSelector('#hoja g.measure');

  // ---- PDF ----
  await pg.goto(BASE + '#biblioteca'); await pg.click('.lomo[data-nombre="libro de prueba"] .abrir');
  await pg.waitForSelector('#paginas canvas'); assert.strictEqual(await pg.textContent('#pdf-total'), ' de 3');
  await pg.click('#pdf-metro'); await espera(900); await pg.fill('#nota', 'n.º 1 con el pulgar quieto'); await pg.locator('#nota').blur();
  await foto('07-pdf');
  await pg.click('#pdf-despues'); await pg.waitForFunction(() => document.querySelector('#paginas').dataset.pagina === '3');
  await pg.click('#anotar'); await pg.fill('#modal-que', '1 y 2a'); await pg.click('#modal-ok');
  await pg.waitForFunction(async () => (await CONS.bd.todos('intentos')).some(i => i.modo === 'libre'));

  // ---- lectura continua: la sesión completa se prueba en pruebas/lectura-sesion.js ----
  await pg.goto(BASE + '#lectura'); await pg.waitForSelector('#sentarme-leer'); await foto('08-lectura-continua');

  // ---- sesión, registro y copia ----
  await ir('noche'); await pg.waitForSelector('#sentarme'); await pg.click('#sentarme');
  assert.strictEqual(await pg.textContent('#crono-bloque'), 'Preparar');
  await pg.click('#crono-mas'); await pg.click('#crono-saltar'); assert.strictEqual(await pg.textContent('#crono-bloque'), 'Leer');
  await foto('14-esta-noche-en-sesion');
  await pg.waitForFunction(() => location.hash === '#lectura/ya'); await pg.waitForFunction(() => document.body.dataset.ruta === 'lectura');
  const reloj = await pg.evaluate(() => [CONS.sesion.quedan(), CONS.sesion.nombreSiguiente()]); assert(reloj[0] > 590 && reloj[0] <= 600 && reloj[1] === 'Técnica', JSON.stringify(reloj));
  await pg.evaluate(() => CONS.sesion.siguiente()); await pg.waitForFunction(() => location.hash === '#noche'); assert.strictEqual(await pg.textContent('#crono-bloque'), 'Técnica');
  await pg.evaluate(() => CONS.sesion.siguiente()); await pg.waitForFunction(() => location.hash.startsWith('#pdf/'));
  await pg.evaluate(() => { document.querySelector('#crono-fin').click(); }); assert.strictEqual(await pg.evaluate(() => CONS.sesion.quedan()), null);
  // lectura: dos sentadas viejas (por cercanía) y una con id; «Ver la hoja» la abre como estudio
  await pg.evaluate(async () => {
    const lc = CONS.lc, base = Date.now() - 3 * 864e5, pedido = lc.elegir({ intentos: [], ajustes: {}, semilla: 7 });
    const una = (min, x) => CONS.bd.registrar(Object.assign({ fecha: new Date(base + min * 60000).toISOString(), obraId: null, obra: 'Lectura continua', compases: '1–4', mano: 'd', modo: 'vista', tempo: 60, primeraVista: true, bien: 8, mal: 0, desvioMs: 20, paradas: 0, completo: true, frase: '', porCompas: [], semilla: 7, ejercicio: lc.generar(pedido) }, x));
    for (const [m, x] of [[0, {}], [1, { paradas: 1 }], [40, { primeraVista: false }], [41, { sentada: 'a' }], [70, { sentada: 'a' }]]) await una(m, x);
  });
  await ir('noche'); await pg.waitForSelector('#sentarme-a-leer');
  await ir('registro'); await pg.waitForSelector('.sentada');
  const lineas = await pg.locator('.sentada summary').allTextContents();
  assert.deepStrictEqual(lineas.map(t => t.replace(/^.*?· /, '')), ['2 hojas · 30 min · sin soltar el pulso en ninguna', '1 hoja · 1 min · sin soltar el pulso', '2 hojas · 2 min · sin soltar el pulso en 1'], JSON.stringify(lineas));
  assert(!/semilla/i.test(await pg.textContent('#registro')));
  await pg.click('.sentada summary >> nth=0'); await foto('15-registro');
  await pg.click('.sentada[open] .ver-hoja >> nth=0'); await pg.waitForSelector('#hoja g.measure'); await foto('15b-ver-la-hoja');
  assert(/^Hoja del/.test(await pg.textContent('#estudio h1')));
  await ir('biblioteca'); await pg.waitForSelector('.lomo'); assert.strictEqual(await pg.locator('.lomo', { hasText: 'Hoja del' }).count(), 0);
  await ir('registro'); await pg.waitForSelector('.sentada');
  const total = (await bd('intentos')).length;
  assert.strictEqual(await pg.locator('tr.intento').count(), total);
  const [bajada] = await Promise.all([pg.waitForEvent('download'), pg.click('#exportar')]);
  const copia = path.join(OUT, 'copia.json'); await bajada.saveAs(copia);
  const otroCx = await nav.newContext({ viewport: { width: 1920, height: 1080 } }); await otroCx.addInitScript(STUB);
  const p2 = await otroCx.newPage(); vigilar(p2);
  await p2.goto(BASE + '#registro'); await p2.waitForSelector('#importar', { state: 'attached' });
  await p2.setInputFiles('#importar', copia);
  await p2.waitForFunction(t => document.querySelectorAll('tr.intento').length === t, total);
  assert.strictEqual((await p2.evaluate(() => CONS.bd.todos('obras'))).filter(o => !o.hoja).length, 3);

  // renombrar y borrar
  await ir('biblioteca'); await pg.waitForSelector('.lomo');
  await pg.click('.lomo[data-nombre="comprimida"] .renombrar'); await pg.fill('#modal-valor', 'Otra'); await pg.click('#modal-ok');
  await pg.click('.lomo[data-nombre="Otra"] .borrar'); await pg.click('#modal-ok');
  await pg.waitForFunction(() => document.querySelectorAll('.lomo').length === 2);

  // obras privadas, si están a mano (no van en el repo)
  const mia = process.env.MI_MUSICA;
  if (mia && fs.existsSync(mia)) {
    const archivos = fs.readdirSync(mia).filter(f => f.endsWith('.musicxml')).sort();
    await p2.goto(BASE + '#biblioteca'); await p2.waitForSelector('#traer', { state: 'attached' });
    await p2.setInputFiles('#traer', archivos.map(f => path.join(mia, f)));
    await p2.waitForFunction(k => document.querySelectorAll('.lomo').length === 3 + k, archivos.length);
    const ids = (await p2.evaluate(() => CONS.bd.todos('obras'))).filter(o => /Mikrokosmos/.test(o.nombre)).map(o => o.id);
    let k = 0;
    for (const id of ids) {
      await p2.goto(BASE + '#estudio/' + id); await p2.reload(); await p2.waitForSelector('#hoja g.measure');
      assert.strictEqual(await p2.locator('#hoja g.measure').count(), 8);
      await espera(300); await p2.screenshot({ path: `${OUT}/16-mi-musica-${++k}.png` });
      await p2.setViewportSize({ width: 1366, height: 768 }); await p2.reload(); await p2.waitForSelector('#bartok[data-frases]');
      assert(await p2.evaluate(() => { const o = document.querySelector('#hoja'); return o.scrollHeight <= o.clientHeight + 1; }), 'la pieza corta cabe entera a 1366');
      await p2.setViewportSize({ width: 1920, height: 1080 });
    }
    console.log('obras privadas abiertas:', k);
  }

  // sin MIDI: lo dice y deja probar con el teclado del computador
  const sin = await nav.newContext({ viewport: { width: 1366, height: 768 } });
  await sin.addInitScript(() => { navigator.requestMIDIAccess = () => Promise.resolve({ inputs: new Map() }); });
  const p3 = await sin.newPage(); vigilar(p3);
  await p3.goto(BASE); await p3.waitForFunction(() => window.CONS && CONS.listo);
  assert(await p3.locator('#midi-aviso').isVisible());
  await p3.screenshot({ path: `${OUT}/17-sin-midi-1366.png` });
  await p3.goto(BASE + '#biblioteca'); await p3.setInputFiles('#traer', [{ name: 'p.musicxml', mimeType: 'application/xml', buffer: Buffer.from(XML) }]);
  await p3.click('.lomo .abrir'); await p3.waitForSelector('#hoja g.measure'); await p3.click('#mano-d'); await p3.click('#empezar');
  await p3.keyboard.press('KeyZ'); await p3.keyboard.press('KeyX'); await p3.keyboard.press('KeyK'); // DO5
  assert.deepStrictEqual(await p3.evaluate(() => CONS._tarea.esperadas()), [74]);
  await p3.screenshot({ path: `${OUT}/18-estudio-1366.png` });

  // pantallas pequeñas: «Empezar» siempre a la vista y la página no se alarga; con y sin aviso de MIDI
  for (const [p, quien] of [[pg, 'con-midi'], [p3, 'sin-midi']]) for (const [width, height] of [[1024, 600], [1366, 768]]) {
    await p.setViewportSize({ width, height }); await p.goto(BASE + '#biblioteca'); await p.reload(); await p.waitForSelector('#traer', { state: 'attached' });
    if (!await p.locator('.lomo[data-nombre="Mikrokosmos chico"]').count()) await p.setInputFiles('#traer', [{ name: 'Mikrokosmos chico.musicxml', mimeType: 'application/xml', buffer: Buffer.from(XML.replace(/<work>.*<\/work>/, '')) }]);
    await p.click('.lomo[data-nombre="Mikrokosmos chico"] .abrir'); await p.waitForSelector('#bartok[data-frases]');
    const m = await p.evaluate(() => ({ fin: document.querySelector('#herramientas').getBoundingClientRect().bottom, alto: innerHeight, pagina: document.documentElement.scrollHeight, hoja: document.querySelector('#hoja').clientHeight }));
    assert(m.fin <= m.alto && m.pagina <= m.alto && m.hoja > 230, quien + ' ' + width + ' ' + JSON.stringify(m)); console.log(quien, width, JSON.stringify(m));
    await p.screenshot({ path: `${OUT}/21-${quien}-${width}.png` });
  }

  await nav.close(); servidor.close();
  assert.deepStrictEqual(errores, [], errores.join('\n'));
  console.log('OK · 0 errores de consola · avisos:', avisos.length, avisos.slice(0, 5));
})().catch(e => { console.error(e); process.exit(1); });
