// Sirve web/ (y carpetas extra) dentro de Playwright, sin abrir ningún puerto: context.route entrega los archivos.
// Si ya hay un servidor en la URL base (python3 -m http.server 8765 desde web/), no se mete.
const fs = require('fs'), path = require('path');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
async function hayServidor(base) { try { const r = await fetch(base, { signal: AbortSignal.timeout(1500) }); return r.ok; } catch (e) { return false; } }
// montajes: { '/__hojas': '/tmp/hoja-prueba' } → URL → carpeta
async function instalar(context, base, montajes) {
  const u = new URL(base), origen = u.origin, raiz = path.join(__dirname, '..', 'web');
  if (!montajes && await hayServidor(base)) return false;
  await context.route(origen + '/**', route => {
    const url = new URL(route.request().url()); let p = decodeURIComponent(url.pathname), dir = raiz;
    for (const [pref, carpeta] of Object.entries(montajes || {})) if (p.startsWith(pref + '/')) { dir = carpeta; p = p.slice(pref.length); break; }
    if (p.endsWith('/')) p += 'index.html'; const f = path.join(dir, p);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return route.fulfill({ status: 404, body: 'no' });
    route.fulfill({ status: 200, contentType: TIPOS[path.extname(f).toLowerCase()] || 'application/octet-stream', body: fs.readFileSync(f), headers: { 'Cache-Control': 'no-store' } });
  });
  return true;
}
module.exports = { instalar };
