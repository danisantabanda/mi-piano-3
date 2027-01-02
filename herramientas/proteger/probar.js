#!/usr/bin/env node
/* Protege las clases aprobadas (0.1, 1.1, 1.2) de charlas/mi-piano.
   Arma la app y entra a CADA momento por separado, con el niño de «Solo mirar» (toca bien), en paralelo y con un reloj de mentiras mucho más rápido.
   Falla si: hay errores en consola, un momento no termina, falta un dibujo, una voz o un archivo, o una captura cambió mucho.

   node herramientas/proteger/probar.js                     todo (compara con capturas/)
   node herramientas/proteger/probar.js --solo 0.1,1.2:3    solo esa clase o ese momento (los momentos se cuentan desde 1)
   node herramientas/proteger/probar.js --guardar           guarda las capturas de referencia (solo si el cambio se quería)
   Otras: --armado <carpeta> (no arma) · --paralelo <n> · --umbral 4 · --clases 0.1,1.1,1.2 */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), cp = require('child_process');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..', '..'), REF = path.join(__dirname, 'capturas'), FALLAS = path.join(os.tmpdir(), 'proteger-fallas');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const GUARDAR = process.argv.includes('--guardar'), N = +arg('paralelo', Math.min(6, os.cpus().length + 1));
const UMBRAL = +arg('umbral', 4), CLASES = arg('clases', '0.1,1.1,1.2').split(','), SOLO = arg('solo', null);
const CUANDO = [3, 10]; // segundos de clase (no de reloj) en los que se toma cada captura
const TOPE = 480;       // un momento que pase de estos segundos de clase «no termina»
const t0 = Date.now();

/* ---------- el reloj de mentiras, dentro de la página ----------
   El tiempo de la clase no corre solo: avanza a pasos iguales, tan rápido como dé el computador, y se detiene mientras algo está cargando.
   Así la prueba es mucho más rápida que la clase y las capturas salen en el mismo instante cada vez. */
function reloj() {
  const st = window.setTimeout.bind(window), PASO = 20, epoca = 1766500000000;
  let vt = 0, id = 0, cargando = 0, proxRaf = 0; const timers = new Map(); let rafs = [];
  const pon = (f, d, a, cada) => { timers.set(++id, { t: vt + Math.max(cada ? 4 : 0, +d || 0), f, a, cada: cada ? Math.max(4, +d || 0) : 0 }); return id; };
  window.setTimeout = (f, d, ...a) => pon(f, d, a, false);
  window.setInterval = (f, d, ...a) => pon(f, d, a, true);
  window.clearTimeout = window.clearInterval = i => { timers.delete(i); };
  window.requestAnimationFrame = f => { rafs.push({ i: ++id, f }); return id; };
  window.cancelAnimationFrame = i => { rafs = rafs.filter(r => r.i !== i); };
  performance.now = () => vt; Date.now = () => Math.round(epoca + vt);
  const ceros = new WeakMap();
  Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get() { if (!ceros.has(this)) ceros.set(this, vt); return (vt - ceros.get(this)) / 1000; } });
  let s = 12345; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  navigator.requestMIDIAccess = undefined;
  try { localStorage.clear(); localStorage.setItem('mi-piano-barra', '0'); } catch (e) { }

  /* lo que se está cargando (sonidos, dibujos, guiones): mientras haya algo, el tiempo de la clase espera */
  const espera = () => { cargando++; let ya = false; return () => { if (!ya) { ya = true; cargando--; } }; };
  const promesa = (proto, n) => { const o = proto[n]; proto[n] = function (...a) { const listo = espera(), r = o.apply(this, a); r.then(listo, listo); return r; }; };
  promesa(BaseAudioContext.prototype, 'decodeAudioData'); promesa(HTMLImageElement.prototype, 'decode');
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v) { if (v && v !== this.getAttribute('src')) { const listo = espera(); this.addEventListener('load', listo, { once: true }); this.addEventListener('error', listo, { once: true }); } src.set.call(this, v); } });
  const mete = Node.prototype.appendChild;
  Node.prototype.appendChild = function (n) { if (n instanceof HTMLScriptElement && n.src) { const listo = espera(); n.addEventListener('load', listo, { once: true }); n.addEventListener('error', listo, { once: true }); } return mete.call(this, n); };

  /* las animaciones del navegador (también las de CSS) avanzan con el mismo reloj */
  const anims = new Map();
  const mueve = dt => {
    const raices = [document, ...[...document.querySelectorAll('.esc')].map(e => e.shadowRoot).filter(Boolean)];
    for (const r of raices) for (const a of r.getAnimations()) if (!anims.has(a) && a.playState === 'running') { anims.set(a, +a.currentTime || 0); a.pause(); }
    for (const [a, t] of anims) {
      if (a.playState !== 'paused') { anims.delete(a); continue; }
      const n = t + dt * (a.playbackRate || 1), fin = a.effect ? a.effect.getComputedTiming().endTime : 0;
      if (n >= fin) { anims.delete(a); a.finish(); } else { a.currentTime = n; anims.set(a, n); }
    }
  };

  const canal = new MessageChannel(), colas = []; canal.port1.onmessage = () => colas.shift()();
  const respira = () => new Promise(ok => { colas.push(ok); canal.port2.postMessage(0); });
  const paso = () => {
    const hasta = vt + PASO;
    for (;;) {
      let k = null, x = null; for (const [i, t] of timers) if (t.t <= hasta && (!x || t.t < x.t)) { k = i; x = t; }
      if (!x) break;
      vt = Math.max(vt, x.t); if (x.cada) x.t += x.cada; else timers.delete(k);
      try { typeof x.f === 'function' && x.f(...x.a); } catch (e) { st(() => { throw e; }); }
    }
    vt = hasta;
    if (vt >= proxRaf) { proxRaf = vt + 33; const r = rafs; rafs = []; for (const q of r) try { q.f(vt); } catch (e) { st(() => { throw e; }); } }
    mueve(PASO);
  };
  /* avanza hasta que se cumpla la condición o se llegue a «tope» segundos de clase; devuelve true si se cumplió */
  window.__avanza = async (cond, tope) => {
    for (let n = 0; ; n++) {
      if (cargando > 0) { await new Promise(ok => st(ok, 4)); continue; }
      if (cond()) return true; if (vt >= tope * 1000) return false;
      paso(); await respira();
      if (n % 50 === 49) await new Promise(ok => st(ok, 0)); // que entren los avisos del navegador
    }
  };
  window.__vt = () => vt / 1000;

  /* en las escenas de la 1.1, «terminé» es la llamada a C.sigue: se anota en vez de pasar a la siguiente */
  window.__fin = 0;
  const atrapa = o => new Proxy(o, { set(t, n, E) { const pn = E.pon; E.pon = (R, C) => { C.sigue = () => { if (C.vivo) window.__fin = C.num; }; return pn(R, C); }; t[n] = E; return true; } });
  let C0; Object.defineProperty(window, 'CLASE', { configurable: true, get: () => C0, set: x => { x.escena = atrapa(x.escena); C0 = x; } });
}

/* ---------- armar y servir ---------- */
function armar() {
  const dado = arg('armado', null); if (dado) return path.resolve(dado);
  const O = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-armado-'));
  const r = cp.spawnSync('python3', [path.join(RAIZ, 'charlas/mi-piano/armar.py'), O], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status) { console.error('FALLA al armar:\n' + (r.stderr || r.stdout).slice(-2000)); process.exit(1); }
  const faltan = r.stdout.split('\n').filter(l => l.startsWith('FALTA'));
  if (faltan.length) { console.error(faltan.join('\n')); process.exit(1); }
  return O;
}
const TIPO = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json' };
function servir(dir) {
  const s = http.createServer((q, r) => {
    const f = path.join(dir, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^\/+/, '') || 'index.html');
    fs.readFile(f.endsWith(path.sep) ? f + 'index.html' : f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); });
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok({ s, url: `http://127.0.0.1:${s.address().port}/index.html` })));
}

async function pagina(nav, url, errores) {
  const ctx = await nav.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  await ctx.addInitScript(reloj);
  const p = await ctx.newPage(); p.setDefaultTimeout(90000);
  p.on('pageerror', e => errores.push('error: ' + e.message.split('\n')[0] + (/reading 'duration'/.test(e.message) ? ' (casi siempre es una voz que falta)' : '')));
  p.on('console', m => { if (m.type() === 'error') errores.push('consola: ' + m.text().slice(0, 200)); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errores.push('falta el archivo ' + r.url().split('/').slice(3).join('/').split('?')[0]); });
  await p.goto(url);
  // la app entra sola a los dos segundos: se espera a que lo haga, para que no le quite el turno al momento que se va a probar
  if (!await p.evaluate(() => __avanza(() => window.__a && __a.donde === 'inicio', 60))) throw Error('la app no abrió');
  await p.evaluate(() => { const l = document.getElementById('logo'); if (l) l.style.display = 'none'; });
  const limpio = await nav.newContext(), otra = await limpio.newPage(), cierra = ctx.close.bind(ctx); ctx.close = async () => { await limpio.close(); await cierra(); };
  return { ctx, p, otra };
}

/* parecido de dos capturas: diferencia media (0–255) en una miniatura, para que no cuenten las motas ni un parpadeo */
const diferencia = (p, a, b) => p.evaluate(async ([a, b]) => {
  const lee = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 96; c.height = 54; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 96, 54); return x.getImageData(0, 0, 96, 54).data; };
  const A = await lee(a), B = await lee(b); let s = 0; for (let i = 0; i < A.length; i += 4) s += Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]);
  return s / (A.length / 4) / 3;
}, [a, b]);
const url64 = b => 'data:image/jpeg;base64,' + b.toString('base64');

async function momento(nav, url, j) {
  const errores = [], ini = Date.now(); let ctx;
  try {
    const x = await pagina(nav, url, errores); ctx = x.ctx; const { p } = x, es11 = j.id === '1.1';
    await p.evaluate(([id, m]) => { M.para(); M.S.mirar = true; App.clase(id, m, {}).catch(e => setTimeout(() => { throw e; })); }, [j.id, j.m]);
    if (!await p.evaluate(([es11, m]) => __avanza(es11 ? () => !!document.querySelector('#sala .esc.ve') : () => M.S.act === m, __vt() + 40), [es11, j.m])) throw Error('no llegó a empezar');
    const v0 = await p.evaluate(() => __vt());
    const acabo = es11 ? `window.__fin === ${j.m + 1}` : `M.S.act !== ${j.m}`;
    const avanza = tope => p.evaluate(([c, t]) => __avanza(new Function('return ' + c), t), [acabo, tope]);
    for (let i = 0; i < CUANDO.length; i++) {
      if (await avanza(v0 + CUANDO[i])) break;
      await new Promise(ok => setTimeout(ok, 120)); // que alcance a pintarse
      const foto = await p.screenshot({ type: 'jpeg', quality: 80 });
      const nombre = `${j.id}-${String(j.m + 1).padStart(2, '0')}-${i + 1}.jpg`, ref = path.join(REF, nombre);
      if (GUARDAR) fs.writeFileSync(ref, foto);
      else if (!fs.existsSync(ref)) errores.push(`sin captura de referencia ${nombre} (corre con --guardar)`);
      else {
        const d = await diferencia(x.otra, url64(fs.readFileSync(ref)), url64(foto));
        j.dif = Math.max(j.dif || 0, d);
        if (d > UMBRAL) { fs.mkdirSync(FALLAS, { recursive: true }); fs.writeFileSync(path.join(FALLAS, nombre), foto); errores.push(`la pantalla cambió a los ${CUANDO[i]} s (diferencia ${d.toFixed(1)} > ${UMBRAL}): compara ${path.join(FALLAS, nombre)} con ${path.relative(RAIZ, ref)}`); }
      }
    }
    if (!await avanza(v0 + TOPE)) errores.push(`no termina (pasó de ${TOPE} s de clase)`);
    j.clase = await p.evaluate(v => __vt() - v, v0);
    const rotos = await p.evaluate(() => { const R = [document, ...[...document.querySelectorAll('.esc')].map(e => e.shadowRoot).filter(Boolean)]; return R.flatMap(r => [...r.querySelectorAll('img')]).filter(i => i.getAttribute('src') && i.complete && !i.naturalWidth).map(i => i.getAttribute('src').slice(0, 80)); });
    rotos.forEach(f => errores.push('falta el dibujo ' + f));
  } catch (e) { errores.push(e.message.split('\n')[0]); }
  finally { if (ctx) await ctx.close(); }
  j.errores = [...new Set(errores)]; j.seg = (Date.now() - ini) / 1000;
}

(async () => {
  const dir = armar(); console.log(`armada en ${Math.round((Date.now() - t0) / 1000)} s · ${N} momentos a la vez`);
  const { s, url } = await servir(dir);
  const nav = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const e0 = [], x = await pagina(nav, url, e0);
  const nombres = await x.p.evaluate(() => ({ '0.1': CLASES['0.1'].moms.map(m => m[0]), '1.2': CLASES['1.2'].moms.map(m => m[0]), '1.1': ['Bienvenida', 'El eco', 'El libro', 'Estrellita', 'El pulso', 'DO, RE y MI', 'Hora del lápiz', 'Mozart', 'El final', 'El cierre'], ...Object.fromEntries(Object.entries(CLASES).filter(([k]) => /^\d/.test(k)).map(([k, c]) => [k, c.moms.map(m => m[0])])) }));
  await x.ctx.close();
  let cola = CLASES.flatMap(id => { if (!nombres[id]) { console.error('No existe la clase ' + id); process.exit(1); } return nombres[id].map((n, m) => ({ id, m, n })); });
  if (SOLO) { const q = SOLO.split(','); cola = cola.filter(j => q.includes(j.id) || q.includes(j.id + ':' + (j.m + 1))); }
  if (GUARDAR) fs.mkdirSync(REF, { recursive: true });
  const todos = cola.slice();
  await Promise.all(Array.from({ length: N }, async () => { while (cola.length) { const j = cola.shift(); await momento(nav, url, j); console.log(`${j.errores.length ? 'FALLA' : 'ok   '} ${j.id} · ${j.m + 1} ${j.n} (${Math.round(j.clase || 0)} s de clase en ${Math.round(j.seg)} s${j.dif != null ? ', dif ' + j.dif.toFixed(1) : ''})`); j.errores.forEach(e => console.log('        ' + e)); } }));
  await nav.close(); s.close();
  const mal = todos.filter(j => j.errores.length);
  if (e0.length) console.log('FALLA al abrir la app:\n        ' + [...new Set(e0)].join('\n        '));
  console.log(`\n${mal.length || e0.length ? 'FALLAN ' + mal.length + ' de ' + todos.length + ' momentos: ' + mal.map(j => j.id + ':' + (j.m + 1)).join(', ') : 'TODO OK: ' + todos.length + ' momentos'}${GUARDAR ? ' · capturas guardadas' : ''} · ${Math.round((Date.now() - t0) / 1000)} s`);
  process.exit(mal.length || e0.length ? 1 : 0);
})();
