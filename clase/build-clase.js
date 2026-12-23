// Arma web/clase/ (el prototipo «Mi Piano · El cuaderno de Bach»): Node 22, sin dependencias.
// Fuente: clase/src/*. entrada.js y kit-sonido.js vienen del juego de noviembre (rama archivo/ciudad-belen).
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
fs.writeFileSync(path.join(WEB, 'musica-daniel.js'), '// generado por clase/build-clase.js desde daniel/piezas.json (partituras reales)\nwindow.PIEZAS_DANIEL = ' + JSON.stringify(require('../daniel/piezas.js')(ROOT)) + ';\n');
fs.writeFileSync(path.join(WEB, 'musica.js'), '// generado por clase/build-clase.js · ' + 'datos de partituras reales (no compuestas por la IA)\nwindow.MUSICA = ' + JSON.stringify({ bwv772, k265 }) + ';\n');

// ---- voces de Bach ----
const lin = JSON.parse(rd(ROOT, 'voces/clase-1/bach-lineas.json')).concat(JSON.parse(rd(ROOT, 'voces/clase-1/bach-lineas-v2.json'))), dur = JSON.parse(rd(SRC, 'duraciones.json')), txt = {};
lin.forEach(l => { txt[l.id] = l.texto; });
/* frases solo de texto (sin audio aún): se muestran como subtítulo */
Object.assign(txt, { 'b-fin-001': 'Ya terminaste todas las lecciones que Bach tiene escritas. Pronto llegará la siguiente.', 'b-fin-002': 'Hoy repasamos lo que ya sabes.', 'b-eco-001': 'Ahora, un poquito más arriba.', 'b-fin-003': 'Si no suena Bach, papá puede subir el volumen de la tablet.' });
const FUENTES = fs.readdirSync(SRC).filter(f => f.endsWith('.js')).map(f => rd(SRC, f)).join('\n') + rd(__dirname, 'guia/hojas.js') + (fs.existsSync(path.join(__dirname, 'datos')) ? fs.readdirSync(path.join(__dirname, 'datos')).filter(f => f.endsWith('.json')).map(f => rd(__dirname, 'datos', f)).join('\n') : ''); /* voces sin referencia en el código no entran al build (solo las dinámicas con sufijo -d/-s) */ const usada = id => FUENTES.includes(id) || (/-[ds]$/.test(id) && FUENTES.includes(id.replace(/[ds]$/, '').replace(/['"]/g,'')));
let nv = 0; ['bach', 'mozart', 'tic'].forEach(carp => fs.readdirSync(path.join(ROOT, 'voces/clase-1', carp)).filter(f => f.endsWith('.ogg') && usada(f.replace(/\.ogg$/, ''))).forEach(f => { fs.copyFileSync(path.join(ROOT, 'voces/clase-1', carp, f), path.join(WEB, 'voces', f)); const mp3 = f.replace(/\.ogg$/, '.mp3'); if (fs.existsSync(path.join(ROOT, 'voces/clase-1', carp, mp3))) fs.copyFileSync(path.join(ROOT, 'voces/clase-1', carp, mp3), path.join(WEB, 'voces', mp3)); /* respaldo mp3: el iPhone/iPad (Safari) no siempre reproduce .ogg */ nv++; })); // Bach (Oslo), Mozart (Charlee) y Tic (Winki): todos planos en voces/

// ---- arte (solo lo que se usa) ----
const vistas = rd(SRC, 'vistas.js'), arte = /\/\*@arte\*\/'([^']+)'/.exec(vistas)[1].split(' ');
arte.forEach(a => { const propio = path.join(__dirname, 'arte', a + '.webp'); fs.copyFileSync(fs.existsSync(propio) ? propio : path.join(ROOT, 'charlas/clase-1-diseno/img', a + '.webp'), path.join(WEB, 'arte', a + '.webp')); }); // clase/arte/ manda sobre las láminas de charlas/

// ---- sonidos opcionales de ElevenLabs: clase/sfx/<id>.mp3 → web/clase/sfx/ (si no hay archivo, la app usa su respaldo) ----
fs.mkdirSync(path.join(WEB, 'sfx'), { recursive: true });
const SFX_IDS = ['sello', 'yuju', 'arpa-seccion', 'arpa-cierre', 'pluma', 'pagina', 'sello-pagina', 'vela-soplo', 'aplauso-sala', 'campanita-tic', 'respira-in', 'respira-out', 'tic-1', 'tic-2', 'tic-3', 'tic-4'];
const sfxDir = path.join(__dirname, 'sfx'), sfx = fs.existsSync(sfxDir) ? fs.readdirSync(sfxDir).filter(f => /\.mp3$/i.test(f) && SFX_IDS.includes(f.replace(/\.mp3$/i, ''))).map(f => f.replace(/\.mp3$/i, '')) : [];
sfx.forEach(id => fs.copyFileSync(path.join(sfxDir, id + '.mp3'), path.join(WEB, 'sfx', id + '.mp3')));
// la cuenta de Tic con su voz (Winki): t-gen-001..004 (un, dos, tres, cuá) se cargan como sonidos para que caigan exactos en el pulso
[1, 2, 3, 4].forEach(k => { const o = path.join(ROOT, 'voces/clase-1/tic', 't-gen-00' + k + '.mp3'); if (fs.existsSync(o)) { fs.copyFileSync(o, path.join(WEB, 'sfx', 'tic-' + k + '.mp3')); if (!sfx.includes('tic-' + k)) sfx.push('tic-' + k); } });

// ---- música de la portada: grabación real de la Invención 1 (clase/musica/portada-bwv772.mp3, ≈1,6 MB; se carga sin bloquear) ----
const MUSICA_ARCH = fs.readdirSync(path.join(__dirname, 'musica')).filter(f => /\.mp3$/i.test(f));
fs.mkdirSync(path.join(WEB, 'musica'), { recursive: true }); MUSICA_ARCH.forEach(f => fs.copyFileSync(path.join(__dirname, 'musica', f), path.join(WEB, 'musica', f)));

// ---- personajes con hojas (cuadros completos): clase/personajes/<id>/hojas.json + los cuadros que lista ----
const PERS = {}, persArchivos = [], persDir = path.join(__dirname, 'personajes');
['bach', 'mozart', 'tic', 'sarah', 'david'].forEach(id => {
  const hj = path.join(persDir, id, 'hojas.json'); if (!fs.existsSync(hj)) return;
  const meta = JSON.parse(fs.readFileSync(hj, 'utf8')); if (!meta.cuadros || !meta.cuadros.length) return;
  fs.mkdirSync(path.join(WEB, 'personajes', id), { recursive: true });
  meta.cuadros.forEach(c => { const o = path.join(persDir, id, c.archivo); if (!fs.existsSync(o)) throw new Error('personajes/' + id + ': falta ' + c.archivo); fs.copyFileSync(o, path.join(WEB, 'personajes', id, c.archivo)); persArchivos.push('personajes/' + id + '/' + c.archivo); });
  PERS[id] = meta;
});

// ---- la guía imprimible (guia/) y las hojas de la clase: la mano de niño y el dibujo por código ----
const ARTE_GUIA = ['mano-nino.webp', 'mano-izq-linea.png', 'mano-der-linea.png', 'cara-sarah-linea.png', 'cara-david-linea.png', 'cara-sarah-color.png', 'cara-david-color.png']; // la mano de niño (postura) y los dibujos de línea de la guía
ARTE_GUIA.forEach(f => fs.copyFileSync(path.join(__dirname, 'arte', f), path.join(WEB, 'arte', f)));
const hojasJs = rd(__dirname, 'guia', 'hojas.js') + '\n' + rd(__dirname, 'guia', 'hoja-lapiz.js'); // la hoja de la escena «Hora del lápiz» va en su propio archivo

// ---- escenas jugables (momento de tipo «escena»): imágenes y sonidos propios de clase/escenas/<ref>/, más las voces de sus líneas y los efectos que ya existen, todo junto en web/clase/escenas/<ref>/ ----
const escArchivos = [], escDir = path.join(__dirname, 'escenas');
{
  const VOCES = ['clase-1/bach', 'clase-1/mozart', 'clase-1/tic', 'banco'].map(c => path.join(ROOT, 'voces', c)), buscar = id => [path.join(sfxDir, id + '.mp3'), ...VOCES.map(c => path.join(c, id + '.mp3'))].find(f => fs.existsSync(f));
  fs.readdirSync(path.join(__dirname, 'datos')).filter(f => f.endsWith('.json')).forEach(f => JSON.parse(rd(__dirname, 'datos', f)).momentos.filter(m => m.tipo === 'escena').forEach(m => {
    const dst = path.join(WEB, 'escenas', m.ref); fs.mkdirSync(dst, { recursive: true });
    const poner = (origen, nombre) => { fs.copyFileSync(origen, path.join(dst, nombre)); const u = 'escenas/' + m.ref + '/' + nombre; if (!escArchivos.includes(u)) escArchivos.push(u); };
    fs.readdirSync(path.join(escDir, m.ref)).forEach(x => poner(path.join(escDir, m.ref, x), x));
    const extra = /const E[A-Z]_SFX = \[([^\]]*)\]/.exec(rd(SRC, 'escena-' + m.ref + '.js'))[1].match(/[\w-]+/g) || [];
    extra.concat(Object.keys(m.lineas)).forEach(id => { const o = buscar(id); if (!o) throw new Error('escena ' + m.ref + ': falta el audio de ' + id); poner(o, id + '.mp3'); });
  }));
}

// ---- el código ----
const DATOS = {}; (fs.existsSync(path.join(__dirname, 'datos')) ? fs.readdirSync(path.join(__dirname, 'datos')).filter(f => /^u\d+-[lp]\d+\.json$/.test(f)) : []).forEach(f => { const D = JSON.parse(rd(path.join(__dirname, 'datos'), f)); DATOS[D.id] = D; Object.assign(txt, D.textos || {}); });
const app = 'window.DATOS_CLASES = ' + JSON.stringify(DATOS) + ';\nwindow.INDICE_CLASES = ' + rd(ROOT, 'clases/indice.json').trim() + ';\nwindow.VOZ = ' + JSON.stringify({ txt, dur }) + ';\nwindow.SFX_LISTA = ' + JSON.stringify(sfx) + ';\nwindow.PERSONAJES = ' + JSON.stringify(PERS) + ';\n' + '/* ---- guia/hojas.js ---- */\n' + hojasJs + '\n' + ['nucleo', 'registro', 'vistas', 'personaje', 'partitura', 'motor', 'lecciones', 'escena-pulso', 'escena-bienvenida', 'escena-eco', 'escena-libro', 'escena-estrellita', 'escena-doremi', 'escena-lapiz', 'escena-mozart', 'escena-final', 'escena-cierre', 'fabrica', 'flujo', 'panel', 'daniel', 'recorrido', 'gancho'].map(f => '/* ---- ' + f + '.js ---- */\n' + rd(SRC, f + '.js')).join('\n');
let html = rd(SRC, 'index.html').replace('/*@css*/', () => rd(SRC, 'estilos.css') + '\n' + rd(SRC, 'panel.css') + '\n' + rd(SRC, 'daniel.css') + '\n' + rd(SRC, 'escena-pulso.css') + '\n' + rd(SRC, 'escena-bienvenida.css') + '\n' + rd(SRC, 'escena-eco.css') + '\n' + rd(SRC, 'escena-libro.css') + '\n' + rd(SRC, 'escena-estrellita.css') + '\n' + rd(SRC, 'escena-doremi.css') + '\n' + rd(SRC, 'escena-lapiz.css') + '\n' + rd(SRC, 'escena-mozart.css') + '\n' + rd(SRC, 'escena-final.css') + '\n' + rd(SRC, 'escena-cierre.css')).replace('/*@entrada*/', () => rd(SRC, 'entrada.js')).replace('/*@kit*/', () => rd(SRC, 'kit-sonido.js')).replace('/*@app*/', () => app.replace(/<\/script/gi, '<\\/script'));
fs.writeFileSync(path.join(WEB, 'index.html'), html);
fs.mkdirSync(path.join(WEB, 'guia'), { recursive: true });
fs.writeFileSync(path.join(WEB, 'guia', 'index.html'), rd(__dirname, 'guia', 'index.html').replace('/*@hojas*/', () => hojasJs));

// ---- PWA: manifiesto, íconos y service worker propio (scope ./ = clase/, cache-first, sin internet) ----
fs.writeFileSync(path.join(WEB, 'manifest.webmanifest'), JSON.stringify({ name: 'Mi Piano · El cuaderno de Bach', short_name: 'Mi Piano', lang: 'es-CO', start_url: './', scope: './', id: './clase', display: 'fullscreen', orientation: 'landscape', background_color: '#2a1b0c', theme_color: '#2a1b0c',
  icons: [{ src: 'icono-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icono-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2));
['icono-192.png', 'icono-512.png', 'icono-maskable-512.png', 'apple-touch-icon.png'].forEach(f => fs.copyFileSync(path.join(ROOT, 'clase/iconos', f), path.join(WEB, f)));
const archivos = ['./', 'index.html', 'guia/', 'guia/index.html', 'musica.js', 'musica-daniel.js', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'apple-touch-icon.png'].concat(ARTE_GUIA.map(f => 'arte/' + f), arte.map(a => 'arte/' + a + '.webp'), fs.readdirSync(path.join(WEB, 'voces')).map(f => 'voces/' + f), sfx.map(id => 'sfx/' + id + '.mp3'), MUSICA_ARCH.map(f => 'musica/' + f), persArchivos, escArchivos);
const version = crypto.createHash('sha1').update(html).update(escArchivos.map(u => crypto.createHash('sha1').update(fs.readFileSync(path.join(WEB, u))).digest('hex')).join('')).update(fs.readFileSync(path.join(WEB, 'musica.js'))).update(fs.readFileSync(path.join(WEB, 'musica-daniel.js'))).update(fs.readFileSync(path.join(WEB, 'guia', 'index.html'))).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(WEB, 'sw.js'), `// Service worker de «El cuaderno de Bach» (scope clase/): cache-first, para usar sin internet. Versión ${version}
const V = 'clase-${version}', LISTA = ${JSON.stringify(archivos)};
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(LISTA.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('clase-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(r, { ignoreSearch: true }).then(h => h || fetch(r, { cache: 'reload' }).then(n => { if (n && n.ok && n.status === 200) c.put(r, n.clone()).catch(() => { }); return n; }).catch(() => (r.mode === 'navigate' ? c.match('index.html') : undefined)))));
});
`);
console.log('clase/: index.html ' + (html.length / 1024).toFixed(0) + ' KB · ' + arte.length + ' láminas · ' + nv + ' voces · ' + sfx.length + ' sfx · ' + Object.keys(PERS).length + ' personajes con hojas · sw ' + version);
