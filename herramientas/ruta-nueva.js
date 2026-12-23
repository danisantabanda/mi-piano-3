// Prepara una copia de web/ para la ruta de ensayo /pruebas/mi-piano-3-nueva/ (misma web que la actual, otro cajón):
// cambia las llaves de guardado y el nombre de la caché sin internet para que no toque las partidas ni la caché del juego actual.
// Uso: node build.js && node herramientas/ruta-nueva.js <carpeta-destino>
const fs = require('fs'), path = require('path');
const DE = path.join(__dirname, '..', 'web'), A = process.argv[2];
if (!A) { console.error('Falta la carpeta destino'); process.exit(1); }
fs.rmSync(A, { recursive: true, force: true });
fs.cpSync(DE, A, { recursive: true });
const CAMBIOS = [['mi-piano-clase-v1', 'mi-piano-nueva-clase-v1'], ['mi-piano-registro-v1', 'mi-piano-nueva-registro-v1'], ['daniel.progreso', 'nueva.daniel.progreso'], ["const V = 'clase-", "const V = 'nueva-clase-"], ["startsWith('clase-')", "startsWith('nueva-clase-')"]];
const veces = CAMBIOS.map(() => 0);
(function recorre(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { recorre(f); continue; }
    if (!/\.(js|html)$/.test(e.name)) continue;
    let s = fs.readFileSync(f, 'utf8'); const s0 = s;
    CAMBIOS.forEach(([x, y], i) => { const p = s.split(x); veces[i] += p.length - 1; s = p.join(y); });
    if (s !== s0) fs.writeFileSync(f, s);
  }
})(A);
CAMBIOS.forEach(([x], i) => { if (!veces[i]) { console.error('No encontré «' + x + '»: revisar antes de publicar'); process.exit(1); } console.log(x, '·', veces[i]); });
