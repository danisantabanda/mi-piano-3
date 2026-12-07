// Arma web/clase/ (el prototipo «Mi Piano · El cuaderno de Bach»): Node 22, sin dependencias.
// Fuente: clase/src/*. Reutiliza src/entrada.js y src/kit-sonido.js del juego de noviembre (sin tocarlos).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), SRC = path.join(__dirname, 'src'), WEB = path.join(ROOT, 'web', 'clase');
const leerMidi = require('./midi-lector.js');
const rd = (...p) => fs.readFileSync(path.join(...p), 'utf8');
fs.rmSync(WEB, { recursive: true, force: true }); fs.mkdirSync(path.join(WEB, 'arte'), { recursive: true }); fs.mkdirSync(path.join(WEB, 'voces'), { recursive: true });

// ---- la música (la IA nunca compone: todo sale de partituras transcritas) ----
const m = leerMidi(fs.readFileSync(path.join(ROOT, 'partituras/originales/mutopia/bach-bwv772/bach-invention-01.mid')));
const r3 = x => Math.round(x * 1000) / 1000;
const bwv772 = { fuente: 'Mutopia · BWV 772 · Invención 1 en Do', estado: 'sin firmar (a la espera de Daniel)', tempo: m.tempo, notas: m.notas.map(n => [n.n, r3(n.t), r3(n.d)]) };
const K = JSON.parse(rd(ROOT, 'partituras/transcripciones/mozart-k265-tema.json'));
const midiDe = s => { const x = /^([A-G])([#b]?)(\d)$/.exec(s); if (!x) throw new Error('nota ' + s); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[x[1]] + (x[2] === '#' ? 1 : x[2] === 'b' ? -1 : 0) + 12 * (+x[3] + 1); };
const conv = mano => mano.map(c => c.map(([n, d]) => [midiDe(n), d]));
const k265 = { obra: K.obra, fuente: K.fuente, compas: K.compas, estado: K.estado, rh: conv(K.mano_derecha), lh: conv(K.mano_izquierda) };
if (k265.rh.length !== 24 || k265.lh.length !== 24) throw new Error('K. 265: se esperaban 24 compases');
fs.writeFileSync(path.join(WEB, 'musica.js'), '// generado por clase/build-clase.js · ' + 'datos de partituras reales (no compuestas por la IA)\nwindow.MUSICA = ' + JSON.stringify({ bwv772, k265 }) + ';\n');

// ---- voces de Bach ----
const lin = JSON.parse(rd(ROOT, 'voces/clase-1/bach-lineas.json')), dur = JSON.parse(rd(SRC, 'duraciones.json')), txt = {};
lin.forEach(l => { txt[l.id] = l.texto; });
let nv = 0; fs.readdirSync(path.join(ROOT, 'voces/clase-1/bach')).filter(f => f.endsWith('.ogg')).forEach(f => { fs.copyFileSync(path.join(ROOT, 'voces/clase-1/bach', f), path.join(WEB, 'voces', f)); nv++; });

// ---- arte (solo lo que se usa) ----
const vistas = rd(SRC, 'vistas.js'), arte = /\/\*@arte\*\/'([^']+)'/.exec(vistas)[1].split(' ');
arte.forEach(a => fs.copyFileSync(path.join(ROOT, 'charlas/clase-1-diseno/img', a + '.webp'), path.join(WEB, 'arte', a + '.webp')));

// ---- el código ----
const app = 'window.VOZ = ' + JSON.stringify({ txt, dur }) + ';\n' + ['nucleo', 'vistas', 'partitura', 'motor', 'lecciones', 'flujo', 'gancho'].map(f => '/* ---- ' + f + '.js ---- */\n' + rd(SRC, f + '.js')).join('\n');
let html = rd(SRC, 'index.html').replace('/*@css*/', () => rd(SRC, 'estilos.css')).replace('/*@entrada*/', () => rd(ROOT, 'src/entrada.js')).replace('/*@kit*/', () => rd(ROOT, 'src/kit-sonido.js')).replace('/*@app*/', () => app.replace(/<\/script/gi, '<\\/script'));
fs.writeFileSync(path.join(WEB, 'index.html'), html);

// ---- PWA: manifiesto, íconos y service worker propio (scope ./ = clase/, cache-first, sin internet) ----
fs.writeFileSync(path.join(WEB, 'manifest.webmanifest'), JSON.stringify({ name: 'Mi Piano · El cuaderno de Bach', short_name: 'Mi Piano', lang: 'es-CO', start_url: './', scope: './', id: './clase', display: 'fullscreen', orientation: 'landscape', background_color: '#2a1b0c', theme_color: '#2a1b0c',
  icons: [{ src: 'icono-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icono-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2));
['icono-192.png', 'icono-512.png', 'icono-maskable-512.png', 'apple-touch-icon.png'].forEach(f => fs.copyFileSync(path.join(ROOT, 'clase/iconos', f), path.join(WEB, f)));
const archivos = ['./', 'index.html', 'musica.js', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'apple-touch-icon.png'].concat(arte.map(a => 'arte/' + a + '.webp'), fs.readdirSync(path.join(WEB, 'voces')).map(f => 'voces/' + f));
const version = crypto.createHash('sha1').update(html).update(fs.readFileSync(path.join(WEB, 'musica.js'))).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(WEB, 'sw.js'), `// Service worker de «El cuaderno de Bach» (scope clase/): cache-first, para usar sin internet. Versión ${version}
const V = 'clase-${version}', LISTA = ${JSON.stringify(archivos)};
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(LISTA.map(u => c.add(u).catch(() => { })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('clase-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(r, { ignoreSearch: true }).then(h => h || fetch(r).then(n => { if (n && n.ok && n.status === 200) c.put(r, n.clone()).catch(() => { }); return n; }).catch(() => (r.mode === 'navigate' ? c.match('index.html') : undefined)))));
});
`);
console.log('clase/: index.html ' + (html.length / 1024).toFixed(0) + ' KB · ' + arte.length + ' láminas · ' + nv + ' voces · sw ' + version);
