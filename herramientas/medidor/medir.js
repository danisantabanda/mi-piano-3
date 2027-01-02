#!/usr/bin/env node
/* Medidor de clases: un niño simulado juega una clase entera de «Mi Piano» armada y se cuenta lo que tocó.
   Uso:  python3 charlas/mi-piano/armar.py /tmp/mp            (una vez)
         node herramientas/medidor/medir.js /tmp/mp [--clases 0.1,1.1,1.2] [--ninos acierta,equivoca,tarda] [--salida dir]
   No toca charlas/: sirve la carpeta armada desde memoria y solo ahí le enchufa el niño y un reloj adelantado. */
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const DIR = path.resolve(process.argv[2] || '/tmp/mp');
const CLASES = arg('clases', '0.1,1.1,1.2').split(','), NINOS = arg('ninos', 'acierta,equivoca,tarda').split(',');
const SALIDA = path.resolve(arg('salida', '/tmp/medidor'));
const TOPE_MIN = 60;

/* ---------- el niño entra por el mismo «dedo» con que la app se toca sola ---------- */
function cambia(s, re, por, archivo, minimo = 1) {
  const n = (s.match(new RegExp(re.source, 'g')) || []).length;
  if (n < minimo) throw new Error(`${archivo}: no encontré ${re} (cambió el armado: hay que ajustar el medidor)`);
  return s.replace(new RegExp(re.source, 'g'), por);
}
function prepara(archivo, s) {
  const DEDO = /(async function dedo\(n,t(?:,d=([.\d]+),v=[.\d]+)?\)\{)(await hasta\(t\))/;
  if (archivo === 'motor.js') {
    s = cambia(s, DEDO, "$1if(window.__nino)return window.__nino(n,t,d,{baja,sube,hasta,now});$3", archivo);
    s = cambia(s, /const solo=f=>\{if\(S\.mirar\)/, 'const solo=f=>{if(S.mirar||window.__nino)', archivo);
  }
  if (/^e\d+\.js$/.test(archivo)) {
    s = cambia(s, DEDO, (todo) => todo.replace('{await hasta(t)', `{if(window.__nino)return window.__nino(n,t,${/d=/.test(todo) ? 'd' : '.42'},{baja,sube,hasta,now});await hasta(t)`), archivo);
    s = s.replace(/if\(mirar\)(?!return)/g, 'if(mirar||window.__nino)');
    s = cambia(s, /C\.elige=\(q,m\)=>/, 'C.teclas=()=>({tec,baja,sube});C.elige=(q,m)=>', archivo);
  }
  return s;
}

/* ---------- audio de mentira con reloj adelantable (los sonidos sí se decodifican: las voces duran lo que duran) ---------- */
function enLaPagina({ tipo, semilla }) {
  let r = semilla; const azar = () => (r = (r * 16807) % 2147483647) / 2147483647;
  /* Reloj adelantable propio. El de Playwright espera ≥4 ms reales por cada temporizador y va casi a tiempo real. */
  const realTimeout = window.setTimeout.bind(window);
  let ahora = 1000, serie = 0, pendientes = 0; const cola = new Map();
  performance.now = () => ahora;
  window.setTimeout = (f, ms, ...a) => { cola.set(++serie, { t: ahora + Math.max(1, ms || 0), f, a }); return serie; };
  window.setInterval = (f, ms, ...a) => { cola.set(++serie, { t: ahora + Math.max(4, ms || 0), f, a, cada: Math.max(4, ms || 0) }); return serie; };
  window.clearTimeout = window.clearInterval = id => { cola.delete(id); };
  const canal = new MessageChannel(); let sigue = null; canal.port1.onmessage = () => sigue();
  const cede = () => new Promise(r => { sigue = r; canal.port2.postMessage(0); });
  /* mientras carga algo de verdad (un archivo o un sonido), el reloj de la clase no corre */
  new MutationObserver(m => { for (const x of m) for (const e of x.addedNodes) if (e.tagName === 'SCRIPT' && e.src) { pendientes++; const ya = () => { pendientes--; }; e.addEventListener('load', ya, { once: true }); e.addEventListener('error', ya, { once: true }); } }).observe(document, { childList: true, subtree: true });
  const SRC = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), vistas = new WeakSet();
  Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, get: SRC.get, set(v) {
    if (!vistas.has(this)) { vistas.add(this); pendientes++; const ya = () => { pendientes--; vistas.delete(this); this.removeEventListener('load', ya); this.removeEventListener('error', ya); }; this.addEventListener('load', ya); this.addEventListener('error', ya); }
    SRC.set.call(this, v);
  } });
  HTMLImageElement.prototype.decode = () => Promise.resolve();
  window.__avanza = async ms => {
    const hasta = ahora + ms;
    for (;;) {
      await cede();
      while (pendientes > 0) await new Promise(r => realTimeout(r, 5));
      let id = null, x = null;
      for (const [k, v] of cola) if (v.t <= hasta && (!x || v.t < x.t)) { id = k; x = v; }
      if (!x) break;
      ahora = x.t; if (x.cada) x.t += x.cada; else cola.delete(id);
      try { x.f(...x.a); } catch (e) { realTimeout(() => { throw e; }); }
    }
    ahora = hasta;
  };
  const t0 = () => performance.now() / 1000;
  const param = v => ({ value: v, setValueAtTime() { return this; }, linearRampToValueAtTime() { return this; }, exponentialRampToValueAtTime() { return this; }, setTargetAtTime() { return this; }, cancelScheduledValues() { return this; }, cancelAndHoldAtTime() { return this; }, setValueCurveAtTime() { return this; } });
  const nodo = extra => Object.assign({ connect: x => x, disconnect() { }, gain: param(1), frequency: param(440), detune: param(0), Q: param(1), playbackRate: param(1), pan: param(0), threshold: param(0), ratio: param(1), attack: param(0), release: param(0), knee: param(0), delayTime: param(0), start() { }, stop() { }, setPeriodicWave() { } }, extra || {});
  const Off = window.OfflineAudioContext;
  const tics = []; const hayTic = () => tics.some(x => Math.abs(x - t0()) < 1.2);
  class Falso {
    constructor() { this.destination = nodo(); this.sampleRate = 22050; this.state = 'suspended'; this.outputLatency = 0; this.baseLatency = 0; this.ini = t0(); }
    get currentTime() { return t0() - this.ini; }
    createGain() { return nodo(); } createBiquadFilter() { return nodo(); } createDynamicsCompressor() { return nodo(); } createConvolver() { return nodo(); }
    createStereoPanner() { return nodo(); } createDelay() { return nodo(); }
    createOscillator() { const ac = this, f = param(440), pone = f.setValueAtTime; f.setValueAtTime = function (v, at) { if (v === 2800) tics.push(t0() + at - ac.currentTime); return pone.call(this, v, at); }; return nodo({ frequency: f }); } createWaveShaper() { return nodo(); }
    createAnalyser() { return nodo({ fftSize: 256, getByteTimeDomainData() { }, getFloatTimeDomainData() { } }); }
    createPeriodicWave() { return {}; }
    createBuffer(c, l, sr) { return new Off(c, Math.max(1, l | 0), sr).createBuffer(c, Math.max(1, l | 0), sr); }
    createBufferSource() { const ac = this; const s = nodo({ buffer: null, loop: false, onended: null, start(at = 0, off = 0) { if (!s.loop && s.buffer) setTimeout(() => s.onended && s.onended(), Math.max(0, at - ac.currentTime + s.buffer.duration - off) * 1000); } }); return s; }
    decodeAudioData(ab, ok, no) { pendientes++; const p = new Off(1, 1, 22050).decodeAudioData(ab).finally(() => { pendientes--; }); if (ok) p.then(ok, no); return p; }
    resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } close() { return Promise.resolve(); }
    addEventListener() { }
  }
  window.AudioContext = window.webkitAudioContext = Falso;
  window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 100);
  try { Object.defineProperty(navigator, 'requestMIDIAccess', { value: undefined }); } catch (e) { }

  const BLANCAS = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
  const vecina = n => { const i = BLANCAS.findIndex(x => x >= n); const j = i < 0 ? BLANCAS.length - 2 : i; return BLANCAS[j + (azar() < .5 && j > 0 ? -1 : 1)] || n + 2; };
  window.__toques = [];
  window.__nino = async (n, t, d, api) => {
    await api.hasta(t);
    const toca = async (k, dur) => { window.__toques.push({ t: performance.now() / 1000, n: k }); api.baja(k, .75); await api.hasta(api.now() + dur); api.sube(k); };
    /* con Tic sonando, «tardar» es llegar un poco después del golpe; sin pulso, es pensarlo varios segundos */
    if (tipo === 'tarda') await api.hasta(api.now() + (hayTic() ? azar() * .45 : azar() < .12 ? 10 : 2.5));
    if (tipo === 'equivoca' && azar() < .3) { await toca(vecina(n), .35); await api.hasta(api.now() + 1.2); }
    await toca(n, d || .42);
  };
  /* un niño de verdad mira el teclado: si una tecla sigue encendida y nadie la toca, la toca (sin esto, al perder un paso se queda callado para siempre) */
  let quieta = -1, desde = 0;
  setInterval(() => {
    if (typeof M === 'undefined' || !M.pide || !M.S || M.S.mirar) return;
    const k = [...Array(41).keys()].map(i => i + 48).find(x => M.pide(x)), t = performance.now() / 1000, u = window.__toques.at(-1);
    if (k === undefined || k !== quieta) { quieta = k ?? -1; desde = t; return; }
    if (t - Math.max(desde, u ? u.t : 0) < 5 || !M.baja) return;
    window.__toques.push({ t, n: k, sola: true }); M.baja(k, .7); setTimeout(() => M.sube(k), 380); desde = t;
  }, 500);
}

async function medir(nav, id, tipo) {
  const ctx = await nav.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  const page = await ctx.newPage(), errores = [];
  page.on('pageerror', e => errores.push(String(e.message).slice(0, 200)));
  await page.route('http://mp.local/**', async route => {
    let f = decodeURIComponent(new URL(route.request().url()).pathname).slice(1) || 'index.html';
    const full = path.join(DIR, f);
    if (!full.startsWith(DIR) || !fs.existsSync(full)) return route.fulfill({ status: 404, body: '' });
    const ext = path.extname(f).slice(1);
    const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', json: 'application/json', webmanifest: 'application/manifest+json' }[ext] || 'application/octet-stream';
    let body = fs.readFileSync(full);
    if (ext === 'js') body = prepara(f, body.toString());
    route.fulfill({ status: 200, contentType: mime + (/text|json|javascript/.test(mime) ? '; charset=utf-8' : ''), body });
  });
  await page.addInitScript(enLaPagina, { tipo, semilla: 7 + id.length * 31 + tipo.length });
  await page.goto('http://mp.local/index.html');
  const paso = ms => page.evaluate(ms => window.__avanza(ms), ms);
  await page.waitForLoadState('load');
  await paso(3000);
  const quien = id.startsWith('0.') ? 'david' : 'sarah';
  await page.evaluate(([id, quien]) => { localStorage.clear(); document.querySelector('#logo').classList.add('no'); M.S.quien = quien; M.S.mirar = false; App.fin = null; window.__ini = performance.now() / 1000; App.clase(id, 0, { deInicio: true }).catch(e => console.error(e)); }, [id, quien]);
  const rescates = [];
  let fin = null, vivo = 0, sitio = '', desde = 0; const real0 = Date.now();
  for (let i = 0; i < TOPE_MIN * 60 * 2; i++) {
    await paso(500);
    if (i % 4) continue;
    const e = await page.evaluate(() => ({ fin: App.fin, t: performance.now() / 1000, ult: window.__toques.length ? window.__toques[window.__toques.length - 1].t : window.__ini, n: window.__toques.length, donde: App.pinta && (document.querySelector('#moms .on') || {}).textContent }));
    if (e.fin) { fin = e; break; }
    if (e.donde !== sitio) { sitio = e.donde; desde = e.t; } else if (e.t - desde > 15 * 60) break; // 15 minutos en el mismo momento: está atascada
    if (process.env.MEDIDOR_VER && i % 40 === 0) console.error(id, tipo, 'min', (e.t / 60).toFixed(1), 'toques', e.n, e.donde || '', 'real', ((Date.now() - real0) / 1000).toFixed(0), errores[0] || '');
    /* en las escenas de la 1.1 un niño que ve una tecla encendida y lleva unos segundos quieto, la toca */
    if (e.t - e.ult > (tipo === 'tarda' ? 9 : 5) && await page.evaluate(async () => {
      const k = window.__a && __a.cur && __a.donde === '1.1' && __a.cur.teclas && __a.cur.teclas(); if (!k || !k.tec) return false;
      /* si hay varias encendidas (las dos teclas negras), las toca una tras otra */
      const luz = Object.keys(k.tec).filter(x => k.tec[x] && k.tec[x].classList.contains('pide')); if (!luz.length) return false;
      luz.forEach((n, i) => setTimeout(() => { window.__toques.push({ t: performance.now() / 1000, n: +n }); k.baja(+n, .7); setTimeout(() => k.sube(+n), 350); }, i * 500)); return true;
    })) continue;
    /* nadie ha tocado en 45 s: un toque de rescate (se informa; si salen muchos, al medidor le falta esa actividad) */
    if (e.t - e.ult > 45 && e.t - vivo > 15) {
      vivo = e.t; rescates.push({ min: +((e.t - (await page.evaluate(() => window.__ini))) / 60).toFixed(1), donde: e.donde || '?' });
      await page.evaluate(() => { const k = M.tec && Object.keys(M.tec).find(n => M.pide(+n)); if (document.querySelector('#motor.ve') && k) { window.__toques.push({ t: performance.now() / 1000, n: +k, aviso: true }); M.baja(+k, .7); setTimeout(() => M.sube(+k), 400); } else for (const x of ['a']) { dispatchEvent(new KeyboardEvent('keydown', { key: x })); window.__toques.push({ t: performance.now() / 1000, n: 60, aviso: true }); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { key: x })), 400); } });
    }
  }
  const d = await page.evaluate(() => ({ toques: window.__toques, ini: window.__ini, ahora: performance.now() / 1000, reg: JSON.parse(localStorage.getItem('mi-piano-registro-v1') || '{"filas":[]}'), donde: (document.querySelector('#moms .on') || {}).textContent,
    /* si se atascó: qué se veía */
    pantalla: (() => { const c = window.__a && __a.cur, r = c && c.h.shadowRoot, k = c && c.teclas && c.teclas(); return { escena: c ? c.num : null, letrero: ((r || document).querySelector('#cart span') || {}).textContent || '', encendidas: Object.keys((k && k.tec) || M.tec || {}).filter(n => ((k && k.tec) || M.tec)[n].classList.contains('pide')).map(Number) }; })() }));
  /* letreros que quedaron encima de una cara: no debe haber ninguno */
  const tapa = await page.evaluate(() => window.__tapa || []); if (tapa.length) console.log(id, tipo, 'LETRERO SOBRE UNA CARA', JSON.stringify(tapa));
  await ctx.close();
  return { id, tipo, completa: !!fin, seg: (fin ? fin.fin.seg : d.ahora - d.ini), atascoEn: fin ? null : d.donde, pantalla: fin ? null : d.pantalla, toques: d.toques.map(x => ({ t: +(x.t - d.ini).toFixed(2), n: x.n, aviso: x.aviso })), filas: d.reg.filas, rescates, errores: [...new Set(errores)] };
}

/* ---------- las cuentas ---------- */
const NOM = ['DO', 'DO#', 'RE', 'RE#', 'MI', 'FA', 'FA#', 'SOL', 'SOL#', 'LA', 'LA#', 'SI'];
const nombre = n => NOM[n % 12] + (Math.floor(n / 12) - 1);
function cuentas(c, antes) {
  const ped = new Map(); let libres = 0;
  for (const f of c.filas) for (const n of f.notas) {
    const [p, pedida] = n, res = n[5];
    if (pedida == null) { libres++; continue; }
    if (pedida === 'silencio') continue;
    const k = f.id + '|' + p; if (!ped.has(k)) ped.set(k, { ok1: res === 'ok', hab: f.hab || f.tipo, ej: f.ej });
  }
  const habs = new Set([...ped.values()].map(x => x.hab));
  /* el «ya terminé» (hoja, saludo) no es una pulsación pedida, y la espera del medidor antes de darlo (45 s) se recorta a 5 s */
  const suyas = c.toques.filter(x => !x.aviso), distintas = [...new Set(suyas.map(x => x.n))].sort((a, b) => a - b);
  let manos = 0, mayor = 0, ult = 0, recorte = 0;
  for (const x of c.toques) { let g = x.t - ult; if (x.aviso && g > 5) { recorte += g - 5; g = 5; } if (ult && !x.aviso) manos += Math.min(7, g); mayor = Math.max(mayor, g); ult = x.t; }
  mayor = Math.max(mayor, c.seg - ult);
  const nuevasHab = [...habs].filter(h => !antes.habs.has(h));
  const pedNuevo = [...ped.values()].filter(x => nuevasHab.includes(x.hab)).length;
  return {
    pedidas: ped.size, tocadas: suyas.length, libres, ok1: [...ped.values()].filter(x => x.ok1).length,
    distintas, notasNuevas: distintas.filter(n => !antes.notas.has(n)), habs: [...habs], habsNuevas: nuevasHab,
    pedidasNuevo: pedNuevo, pedidasRefuerzo: ped.size - pedNuevo,
    minTocando: +(manos / 60).toFixed(1), minClase: +((c.seg - recorte) / 60).toFixed(1), silencioMax: Math.round(mayor), primerToque: suyas.length ? Math.round(suyas[0].t) : null,
  };
}

(async () => {
  fs.mkdirSync(SALIDA, { recursive: true });
  const nav = await pw.chromium.launch();
  const todo = [];
  for (const id of CLASES) {
    const res = await Promise.all(NINOS.map(t => medir(nav, id, t)));
    todo.push(...res);
    for (const r of res) console.log(r.id, r.tipo, r.completa ? 'completa' : 'SE ATASCÓ en ' + r.atascoEn, (r.seg / 60).toFixed(1) + ' min', r.toques.length + ' toques', 'avisos ' + r.rescates.length, r.errores.length ? 'errores: ' + r.errores[0] : '');
  }
  await nav.close();
  const vistos = {}; // lo «nuevo» se compara con las clases anteriores de esta misma corrida, por tipo de niño
  for (const r of todo) {
    const a = vistos[r.tipo] || (vistos[r.tipo] = { notas: new Set(), habs: new Set() });
    r.cuentas = cuentas(r, a);
    r.cuentas.distintas.forEach(n => a.notas.add(n)); r.cuentas.habs.forEach(h => a.habs.add(h));
  }
  fs.writeFileSync(path.join(SALIDA, 'medidas.json'), JSON.stringify(todo));
  const fila = (t, f) => '| ' + t + ' | ' + todo.map(f).join(' | ') + ' |';
  const md = ['# Medidas con niño simulado', '', fila('Dato', r => r.id + ' ' + r.tipo), '|' + '---|'.repeat(todo.length + 1),
    fila('Termina', r => r.completa ? 'sí' : 'no (' + r.atascoEn + ')'), fila('Minutos de clase', r => r.cuentas.minClase), fila('Minutos tocando', r => r.cuentas.minTocando),
    fila('Pulsaciones pedidas', r => r.cuentas.pedidas), fila('Pulsaciones tocadas', r => r.cuentas.tocadas), fila('De ellas, libres', r => r.cuentas.libres),
    fila('Aciertos a la primera', r => r.cuentas.ok1), fila('Pedidas de habilidad nueva', r => r.cuentas.pedidasNuevo), fila('Pedidas de refuerzo', r => r.cuentas.pedidasRefuerzo),
    fila('Notas distintas', r => r.cuentas.distintas.length), fila('Notas nuevas', r => r.cuentas.notasNuevas.map(nombre).join(' ') || '—'),
    fila('Silencio más largo (s)', r => r.cuentas.silencioMax), fila('Primer toque (s)', r => r.cuentas.primerToque), fila('Avisos «ya terminé»', r => r.rescates.length),
    '', '## Habilidades por clase', ...todo.filter(r => r.tipo === NINOS[0]).map(r => `- **${r.id}:** nuevas: ${r.cuentas.habsNuevas.join(', ') || '—'} · todas: ${r.cuentas.habs.join(', ')}`), ''].join('\n');
  fs.writeFileSync(path.join(SALIDA, 'medidas.md'), md);
  console.log('\n' + md);
})().catch(e => { console.error(e); process.exit(1); });
