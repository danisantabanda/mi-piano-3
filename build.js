// node build.js → web/ (lo que se publica en app.ecofamiliar.org/pruebas/mi-piano-3/)
// web/ no se guarda en git: lo arma este script (en el PC o en la publicación automática).
// El juego de la ciudad (noviembre) vive en la rama archivo/ciudad-belen.
const fs = require('fs'), path = require('path');
const WEB = path.join(__dirname, 'web');
fs.mkdirSync(WEB, { recursive: true });
// La app de la ciudad (archivada) instaló en los navegadores un service worker en esta raíz que sirve copias viejas
// de todo, incluido El Conservatorio. Este lo reemplaza, borra sus copias y se quita solo. No toca clase/ ni los datos guardados.
fs.writeFileSync(path.join(WEB, 'sw.js'), `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('mipiano3-')) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => { });
})()));
`);
// la portada del sitio lleva directo a la clase
fs.writeFileSync(path.join(WEB, 'index.html'), '<!doctype html><meta charset="utf-8"><title>Mi Piano · El cuaderno de Bach</title><meta http-equiv="refresh" content="0; url=clase/"><a href="clase/">Mi Piano · El cuaderno de Bach</a>\n');
// el piano Salamander (≈ 9 MB): la clase lo pide en ../piano-datos.js
fs.copyFileSync(path.join(__dirname, 'clase', 'piano', 'piano-datos.js'), path.join(WEB, 'piano-datos.js'));
require('./clase/build-clase.js');
// El Conservatorio (estudio de Daniel): archivos estáticos, se publican tal cual en conservatorio/
fs.rmSync(path.join(WEB, 'conservatorio'), { recursive: true, force: true });
fs.cpSync(path.join(__dirname, 'conservatorio'), path.join(WEB, 'conservatorio'), { recursive: true });
// El navegador guarda los .js y .css unas horas: sin esto mezcla archivos viejos con los nuevos tras publicar.
// Cada archivo va con la huella de su contenido en la dirección (index.html nunca se guarda).
{
  const dir = path.join(WEB, 'conservatorio'), html = path.join(dir, 'index.html');
  const huella = f => require('crypto').createHash('sha1').update(fs.readFileSync(path.join(dir, f))).digest('hex').slice(0, 8);
  // Verovio no está en index.html (se pide al dibujar la primera hoja): su huella va dentro de partitura.js
  const puente = path.join(dir, 'js', 'partitura.js'), lib = 'lib/verovio-toolkit-wasm.js';
  fs.writeFileSync(puente, fs.readFileSync(puente, 'utf8').replace(`'${lib}'`, `'${lib}?v=${huella(lib)}'`));
  // la versión que está corriendo, a la vista: así una captura dice si es la de hoy
  const version = (process.env.GITHUB_SHA || require('child_process').execSync('git rev-parse HEAD', { cwd: __dirname }).toString()).slice(0, 7);
  fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace('</body>', `<div id="version" style="position:fixed;left:6px;bottom:3px;font-size:11px;opacity:.45;pointer-events:none;z-index:999">versión ${version}</div>\n</body>`));
  fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace(/(src|href)="((?:js|css|lib)\/[^"?]+\.(?:js|css))"/g, (_, a, f) => `${a}="${f}?v=${huella(f)}"`));
}
