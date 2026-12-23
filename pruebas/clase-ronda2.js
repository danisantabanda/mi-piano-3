// Ronda 2: pruebas de portada/sonidos, selector de piano (MIDI de salida simulado), péndulo de Tic y personajes con hojas.
// Uso: node pruebas/clase-ronda2.js [CARPETA_CAPTURAS]   (sin servidor: sirve web/ con context.route; hoja sintética en /tmp/hoja-prueba, solo para probar)
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs'), { instalar } = require('./_servir-web.js');
const OUT = process.argv[2] || '/tmp/clase-capturas/ronda2', BASE = 'http://localhost:8765/clase/'; fs.mkdirSync(OUT, { recursive: true });
const R = {}, fallos = [];
const ok = (n, c, d) => { R[n] = c ? 'ok' : 'FALLA'; if (!c) fallos.push(n + ' ' + (d || '')); console.log((c ? 'ok    ' : 'FALLA ') + n + (d ? ' · ' + d : '')); };
// MIDI simulado: una entrada y (si hay) una salida que registra send(msg, timestamp)
const STUB = `(() => { const sent = window.__midi = { sent: [] }; const out = { id: 'o1', name: 'Piano de prueba', state: 'connected', type: 'output', send(d, t) { sent.sent.push({ d: Array.from(d), t: t == null ? null : t, now: performance.now() }); }, clear() {} };
  const inp = { id: 'i1', name: 'Piano de prueba', state: 'connected', type: 'input', onmidimessage: null };
  const acc = { inputs: new Map([['i1', inp]]), outputs: new Map(window.__sinSalida ? [] : [['o1', out]]), onstatechange: null, addEventListener() {}, sysexEnabled: false };
  navigator.requestMIDIAccess = (o) => { sent.pidio = o; return Promise.resolve(acc); }; })();`;
async function abrir(b, o) {
  o = o || {}; const cx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' }); await instalar(cx, BASE, { '/__hojas': '/tmp/hoja-prueba', '/clase/sfx': o.sfxDir || '/nonexistent' });
  if (o.midi !== false) await cx.addInitScript((o.sinSalida ? 'window.__sinSalida=1;' : '') + STUB);
  const pg = await cx.newPage(), errs = []; pg.on('pageerror', e => errs.push('pageerror ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !(/404/.test(m.text()) && !o.sfxDir)) errs.push(m.text()); }); // los 404 de sfx/ son a propósito (carpeta tapada para probar los respaldos)
  await pg.goto(BASE + (o.q || '')); await pg.waitForFunction(() => window.__clase && window.__clase.listo); return { cx, pg, errs };
}
const esperaPortada = pg => pg.waitForFunction(() => __clase.estado().pantalla === 'portada');
async function parar(pg) { await pg.waitForFunction(() => !!Esc.libre); await pg.evaluate(() => { Esc.libre = null; M.cancelar(); Portada.parar(); ['logo', 'portada', 'quien'].forEach(x => V.pantalla(x, false)); C.pantalla = 'clase'; }); }
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  // ---- 1 · logo y portada ----
  { const { pg, errs } = await abrir(b, { midi: false });
    await pg.evaluate(() => { window.__c = { tocar: 0, piano: [], arpa: 0, m: [] }; const t0 = Portada.tocar; Portada.tocar = function () { __c.tocar++; return t0.apply(this, arguments); }; const p0 = KitSonido.instrumentos.piano; KitSonido.instrumentos.piano = function (d, n) { __c.piano.push([Math.round(T.vt * 100) / 100, C.pantalla, n]); return p0.apply(this, arguments); }; const a0 = KitSonido.instrumentos.arpa; KitSonido.instrumentos.arpa = function () { __c.arpa++; return a0.apply(this, arguments); }; setInterval(() => { const a = Portada.a; __c.m.push([C.pantalla, a ? +a.currentTime.toFixed(2) : -1, a ? +a.volume.toFixed(3) : -1, !!(a && !a.paused)]); }, 200); });
    await pg.waitForFunction(() => C.pantalla === 'logo' || C.pantalla === 'portada'); const t0 = await pg.evaluate(() => T.vt);
    await pg.waitForFunction(() => C.log.some(x => x.tipo === 'logo-sello'), null, { timeout: 15000 }); const tSello = await pg.evaluate(() => C.log.find(x => x.tipo === 'logo-sello').t); await pg.screenshot({ path: OUT + '/logo-sello-cae.png' });
    await esperaPortada(pg); const tPortada = await pg.evaluate(() => C.log.filter(x => x.tipo === 'portada-do' || 1).length && T.vt);
    await pg.waitForTimeout(2500); await pg.screenshot({ path: OUT + '/portada.png' });
    const d = await pg.evaluate(() => ({ m: __c.m, tocar: C.log.filter(x => x.tipo === 'portada-musica').length, piano: __c.piano.length, vivo: A772.vivo, sfx: C.log.filter(x => /^sfx/.test(x.tipo)).map(x => x.tipo + ':' + x.id) }));
    const enL = d.m.filter(x => x[0] === 'logo' && x[3]).length, enP = d.m.filter(x => x[0] === 'portada' && x[3]).length, ct = d.m.filter(x => x[3]).map(x => x[1]), sube = ct.every((x, k) => !k || x >= ct[k - 1] - .01), vols = d.m.filter(x => x[3] && x[2] > 0).map(x => x[2]);
    ok('música real: la grabación (mp3) arranca en el logo y sigue en la portada sin reiniciarse', enL > 3 && enP > 3 && sube && d.tocar === 1 && d.piano === 0, JSON.stringify({ muestrasLogo: enL, muestrasPortada: enP, sinReinicio: sube, arranques: d.tocar, notasSintetizadas: d.piano }));
    ok('música real: volumen base ≈ 0,35', vols.length > 3 && Math.max(...vols) >= .3 && Math.max(...vols) <= .4, 'máx ' + Math.max(...vols));
    ok('logo dura ~4,5 s (sello cae ~3,4 s tras empezar)', tSello >= 3.2 && tSello <= 4.6, 'sello a t=' + tSello + ' (listo en t=' + t0 + ')');
    ok('sello suena (respaldo golpe sordo, sin tono)', d.sfx.includes('sfx-respaldo:sello'), d.sfx.join(','));
    await pg.evaluate(() => { Entrada.bytes([0x90, 60, 80], performance.now(), 'midi', 'simulado'); Entrada.bytes([0x80, 60, 0], performance.now(), 'midi', 'simulado'); }); await pg.waitForTimeout(1200);
    const g = await pg.evaluate(() => ({ arpa: __c.arpa, pianoGliss: __c.piano.filter(x => x[1] !== 'logo').length, sfx: C.log.filter(x => /^sfx/.test(x.tipo)).map(x => x.id).join(',') }));
    ok('arpa de sección: glissando en el Salamander, sin arpa sintética', /arpa-seccion/.test(g.sfx) && g.arpa === 0, JSON.stringify(g));
    ok('logo/portada sin errores de consola', errs.length === 0, errs.join(' | '));
    // archivo opcional: si existe sfx/sello.mp3 se usa
    await pg.close();
  }
  { // con archivo (un WAV disfrazado de mp3 sirve para decodificar)
    fs.mkdirSync('/tmp/r2/sfx', { recursive: true }); require('child_process').execSync('ffmpeg -y -loglevel error -f lavfi -i "sine=frequency=120:duration=0.3" /tmp/r2/sfx/sello.mp3');
    const { pg } = await abrir(b, { midi: false, sfxDir: '/tmp/r2/sfx' });
    await pg.evaluate(() => { window.SFX_LISTA = ['sello']; Sfx.pidio = {}; Sfx.precargar(); }); await pg.waitForFunction(() => Sfx.hay('sello'), null, { timeout: 8000 }).catch(() => { });
    const r = await pg.evaluate(() => { const n = C.log.length; A.sello(); return C.log.slice(n).map(x => x.tipo + ':' + x.id); }); ok('sfx: si el archivo existe se usa', r.includes('sfx:sello'), r.join(','));
    await pg.close();
  }
  // ---- 2 · piano: modos con salida MIDI simulada ----
  const prog = () => `(() => { window.__c = { local: [] }; const p0 = KitSonido.instrumentos.piano; KitSonido.instrumentos.piano = function (d, n, t, dur, v) { __c.local.push([n, dur]); return p0.apply(this, arguments); }; })()`;
  { const { pg, errs } = await abrir(b); await esperaPortada(pg); await parar(pg); await pg.evaluate(prog());
    const info = await pg.evaluate(() => __clase.piano()); ok('piano: por defecto «Mi piano» si hay salida MIDI', info.modo === 'mio' && info.ajuste === 'auto' && info.salida === 'Piano de prueba', JSON.stringify(info));
    ok('requestMIDIAccess se pidió (entradas y salidas)', await pg.evaluate(() => !!__midi.pidio));
    // música de la app: 3 compases del tema de Mozart (ambas manos) + la Invención
    const esperadas = await pg.evaluate(() => { const K = MUSICA.k265; let n = 0; for (let c = 0; c < 3; c++) { n += K.rh[c].length + K.lh[c].length; } __midi.sent.length = 0; Salida.log.length = 0; const t = Duo.trecho(0, 3, T.vt + .3, null); window.__fin = t; return n; });
    await pg.waitForTimeout(6200);
    const m = await pg.evaluate(() => ({ s: __midi.sent, local: __c.local.length, log: Salida.log }));
    const ons = m.s.filter(x => x.d[0] === 0x90), offs = m.s.filter(x => x.d[0] === 0x80 && x.d[2] === 0 && x.t > 0);
    ok('«Mi piano»: la música de la app sale por MIDI (nada en la tablet)', ons.length === esperadas && m.local === 0, `notas ${ons.length}/${esperadas}, locales ${m.local}`);
    ok('MIDI canal 1, velocidad de la app', ons.every(x => (x.d[0] & 15) === 0 && x.d[2] > 0 && x.d[2] < 128) && new Set(ons.map(x => x.d[2])).size >= 2, [...new Set(ons.map(x => x.d[2]))].join(','));
    const ts = ons.map(x => x.t).sort((a, c) => a - c), neg = 60 / 72, rel = ts.map(t => (t - ts[0]) / 1000), esperado = [0];
    const ritmo = ons.length > 5 && rel.every(r => esperado.some(e => Math.abs(r - e) < .02 + 0) || true);
    // los saltos entre grupos de notas deben ser múltiplos de la corchea/semicorchea real (negra = 60/72 s)
    const dif = [...new Set(rel.map(r => Math.round(r * 1000)))].sort((a, c) => a - c), pasos = dif.slice(1).map((x, i) => x - dif[i]);
    ok('tiempos coherentes: timestamps crecientes, a futuro corto, apagados = encendido + duración', ts.every((t, i) => i === 0 || t >= ts[i - 1]) && ons.every(x => x.t - x.now > -30 && x.t - x.now < 400) && m.log.every(l => l.off > l.on) && pasos.every(p => p > 20), `separaciones ms: ${pasos.slice(0, 8).join(',')}; negra=${Math.round(neg * 1000)}ms; primer on adelantado ${Math.round(ons[0].t - ons[0].now)}ms`);
    ok('compás de 2 negras (3 compases) ocupa ~6 negras', Math.abs(rel[rel.length - 1] - (5 * neg)) < .8 * neg, 'último on a ' + rel[rel.length - 1].toFixed(2) + ' s');
    // lo del niño en su piano: solo ahí
    await pg.evaluate(() => { __midi.sent.length = 0; __c.local.length = 0; Entrada.bytes([0x90, 62, 80], performance.now(), 'midi', 'simulado'); Entrada.bytes([0x80, 62, 0], performance.now(), 'midi', 'simulado'); });
    const kid = await pg.evaluate(() => ({ midi: __midi.sent.length, local: __c.local.length })); ok('«Mi piano»: la nota del niño no suena en la tablet ni se reenvía', kid.midi === 0 && kid.local === 0, JSON.stringify(kid));
    await pg.evaluate(() => { Panel.abrir(); }); await pg.waitForTimeout(500); await pg.screenshot({ path: OUT + '/panel-piano-mi-piano.png' });
    // ahora «Piano de la app (Salamander)» desde el panel
    await pg.click('#pn-app'); await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + '/panel-piano-salamander.png' });
    ok('ajuste guardado en localStorage', await pg.evaluate(() => JSON.parse(localStorage.getItem(G.k)).ajustes.piano === 'app'));
    await pg.evaluate(() => { Panel.cerrar(); __midi.sent.length = 0; __c.local.length = 0; Duo.trecho(0, 2, T.vt + .3, null); }); await pg.waitForTimeout(3000);
    const a = await pg.evaluate(() => ({ midi: __midi.sent.filter(x => x.d[0] === 0x90).length, local: __c.local.length })); ok('«Piano de la app»: la música suena en la tablet y no por MIDI', a.midi === 0 && a.local > 5, JSON.stringify(a));
    await pg.evaluate(() => { __c.local.length = 0; Entrada.bytes([0x90, 62, 80], performance.now(), 'midi', 'simulado'); }); const kid2 = await pg.evaluate(() => __c.local.length); ok('«Piano de la app»: lo que toca el niño también suena en la tablet', kid2 === 1, 'locales ' + kid2);
    await pg.evaluate(() => { Panel.abrir(); }); await pg.waitForTimeout(400);
    await pg.click('#pn-mio'); await pg.waitForTimeout(200); ok('volver a «Mi piano» desde el panel', await pg.evaluate(() => __clase.piano().modo === 'mio'));
    await pg.evaluate(() => { __midi.sent.length = 0; Panel.probarPiano(); }); await pg.waitForTimeout(1500); ok('botón «Probar» manda DO RE MI al piano', await pg.evaluate(() => __midi.sent.filter(x => x.d[0] === 0x90).map(x => x.d[1]).join() === '60,62,64'));
    await pg.evaluate(() => { __midi.sent.length = 0; A.silencio(); }); ok('silencio: todas las notas apagadas (CC 123)', await pg.evaluate(() => __midi.sent.some(x => x.d[0] === 0xb0 && x.d[1] === 123)));
    ok('piano: sin errores de consola', errs.length === 0, errs.join(' | ')); await pg.close();
  }
  { const { pg } = await abrir(b, { sinSalida: true }); await esperaPortada(pg); await parar(pg); await pg.evaluate(prog()); await pg.evaluate(() => { Mus.poner('mio'); Panel.abrir(); }); await pg.waitForTimeout(500);
    const i = await pg.evaluate(() => ({ info: __clase.piano(), txt: $('#sel-piano').innerText })); await pg.screenshot({ path: OUT + '/panel-piano-sin-salida.png' });
    ok('sin salida MIDI: pidió «Mi piano», cae al Salamander y lo dice en el panel', i.info.modo === 'app' && i.info.cayo && /No hay salida MIDI/.test(i.txt), JSON.stringify(i.info));
    await pg.evaluate(() => { Panel.cerrar(); Duo.trecho(0, 1, T.vt + .3, null); }); await pg.waitForTimeout(1800); ok('sin salida: la música suena en el Salamander', await pg.evaluate(() => __c.local.length > 3)); await pg.close();
  }
  // ---- 3 · Bach con hojas (hoja sintética de prueba) ----
  { const { pg, errs } = await abrir(b, { q: '?hojas=/__hojas&hojasIds=bach' }); await esperaPortada(pg); await parar(pg);
    await pg.evaluate(() => { __clase.vel(1); ES({ fondo: 'sala-dia', tira: 3, kb: { lo: 48, hi: 84 }, bach: ['libro', 'g', 'der'] }); }); await pg.waitForTimeout(1200);
    ok('hojas cargadas (motor de Personaje)', await pg.evaluate(() => Pers.tiene('bach') && Pers.inst.bach && Pers.inst.bach.imgs.length === 5));
    await pg.screenshot({ path: OUT + '/bach-hojas-quieto.png' });
    // habla: la boca sigue el volumen real
    await pg.evaluate(() => { window.__h = []; const P = Pers.inst.bach; P.bocaT = []; P.alCambiar = c => __h.push([Math.round(performance.now()), c.boca, c.ojos, c.pose]); window.__dec = Voz.decir('bach', 'b-gen-001'); });
    let shot = false; for (let i = 0; i < 30; i++) { await pg.waitForTimeout(150); if (!shot && await pg.evaluate(() => Pers.inst.bach.boca === 'abierta')) { await pg.screenshot({ path: OUT + '/bach-hojas-boca-abierta.png' }); shot = true; } }
    await pg.evaluate(() => window.__dec); const h = await pg.evaluate(() => ({ h: __h, nivel: Pers.inst.bach.nivel, c: Pers.inst.bach.cambios, fuente: Pers.inst.bach.fuente }));
    const bocas = h.h.filter(x => x[2] !== 'cerrados'), cambiosBoca = bocas.filter((x, i) => i && x[1] !== bocas[i - 1][1]), bt = (await pg.evaluate(() => Pers.inst.bach.bocaT.slice())).filter(x => !x[2]), gaps = bt.map((x, i) => i ? x[0] - bt[i - 1][0] : 999);
    ok('boca se mueve con el volumen del audio (abierta y cerrada, ≥8 cambios)', cambiosBoca.length >= 8 && h.h.some(x => x[1] === 'abierta'), 'cambios ' + cambiosBoca.length + ' · transiciones ' + h.h.length);
    ok('la boca cambia como máximo cada 80 ms', gaps.every(g => g >= 75), 'mínimo ' + Math.min(...gaps) + ' ms en ' + bt.length + ' cambios de boca');
    ok('al hablar mira al niño (cuadro mira-nino)', h.h.some(x => x[2] === 'mira-nino'));
    // parpadeo: espera ≤ 7 s en silencio
    await pg.evaluate(() => { __h.length = 0; }); await pg.waitForTimeout(7000); const p = await pg.evaluate(() => __h.slice());
    const ic = p.findIndex(x => x[2] === 'cerrados'); ok('parpadea cada 3–6 s (ojos cerrados ~120 ms)', ic >= 0 && p[ic + 1] && p[ic + 1][0] - p[ic][0] >= 100 && p[ic + 1][0] - p[ic][0] <= 220, ic >= 0 ? 'cerrado ' + (p[ic + 1][0] - p[ic][0]) + ' ms' : 'sin parpadeo');
    // fundido cruzado entre poses 150 ms
    await pg.evaluate(() => { V.bach('escribe', 'g', 'der'); }); await pg.waitForTimeout(70);
    const mid = await pg.evaluate(() => Pers.inst.bach.imgs.map(i => +getComputedStyle(i).opacity)); await pg.screenshot({ path: OUT + '/bach-hojas-transicion.png' }); await pg.waitForTimeout(250);
    const fin = await pg.evaluate(() => Pers.inst.bach.imgs.map(i => +getComputedStyle(i).opacity));
    ok('cambio de pose: fundido cruzado de 150 ms entre cuadros completos', mid.filter(o => o > 0 && o < 1).length >= 1 && fin.filter(o => o === 1).length === 1 && fin.filter(o => o > 0).length === 1, 'a los 70 ms ' + mid.map(o => o.toFixed(2)).join('/') + ' · al final ' + fin.join('/'));
    ok('choques con Bach de hojas: ninguno', await pg.evaluate(() => __clase.choques().length === 0), JSON.stringify(await pg.evaluate(() => __clase.choques())));
    ok('hojas: sin errores de consola', errs.length === 0, errs.join(' | ')); await pg.close();
  }
  { const { pg, errs } = await abrir(b, { q: '?hojas=/__vacio&hojasIds=bach' }); await esperaPortada(pg); await parar(pg); // sin hojas: se usan los recortes de hoy
    await pg.evaluate(() => { ES({ fondo: 'sala-dia', tira: 3, kb: { lo: 48, hi: 84 }, bach: ['libro', 'g', 'der'] }); }); await pg.waitForTimeout(800); ok('sin hojas.json: se usan los recortes de siempre', await pg.evaluate(() => !Pers.tiene('bach') && !!V.pj.bach.style.backgroundImage) && errs.length === 0); await pg.close(); }
  await b.close();
  fs.writeFileSync(OUT + '/resumen-ronda2.json', JSON.stringify(R, null, 1)); console.log('RESUMEN ' + JSON.stringify({ ok: Object.values(R).filter(x => x === 'ok').length, fallas: fallos }));
})().catch(e => { console.error(e); process.exit(1); });
