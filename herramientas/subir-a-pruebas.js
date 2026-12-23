// Sube web/ a app.ecofamiliar.org/pruebas/mi-piano-3/ (tabla pruebas_archivo de Supabase).
// Solo sube lo que cambió (compara sha256). Necesita SUPABASE_ACCESS_TOKEN.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const REF = 'udwkoxoxuzydufoeteeh', BASE = process.env.PRUEBAS_RUTA || '/pruebas/mi-piano-3/', WEB = process.env.PRUEBAS_WEB || path.join(__dirname, '..', 'web');
// PRUEBAS_INTACTA=/pruebas/otra/ → falla si algo de esa ruta cambia durante esta subida (se comparan los sha)
const INTACTA = process.env.PRUEBAS_INTACTA;
const TOKEN = process.env.SUPABASE_ACCESS_TOKEN, PARTE = 1024 * 1024;
if (!TOKEN) { console.error('Falta SUPABASE_ACCESS_TOKEN'); process.exit(1); }
async function sql(query) {
  for (let i = 1; ; i++) {
    const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
      method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }) });
    if (r.ok) return r.json();
    const t = await r.text();
    // 429 = Supabase pide ir más despacio (pasa al subir cientos de archivos de una vez): se espera y se insiste
    if (i >= (r.status === 429 ? 12 : 4)) throw new Error(r.status + ' ' + t.slice(0, 300));
    await new Promise(s => setTimeout(s, r.status === 429 ? Math.min(60000, 5000 * i) : 2000 * i));
  }
}
const lit = s => "'" + s.replace(/'/g, "''") + "'";
function archivos(d, pre = '') {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? archivos(path.join(d, e.name), pre + e.name + '/') : [pre + e.name]);
}
(async () => {
  const nota = 'repo ' + (process.env.GITHUB_SHA || 'local').slice(0, 7);
  const hay = Object.fromEntries((await sql(`select ruta, sha from pruebas_archivo where ruta like '${BASE}%' and activo`)).map(f => [f.ruta, f.sha]));
  // index.html y sw.js al final, para que no apunten a algo que aún no está
  const foto = async () => JSON.stringify((await sql(`select ruta, sha from pruebas_archivo where ruta like '${INTACTA}%' and activo order by ruta`)).map(f => f.ruta + ' ' + f.sha));
  const antes = INTACTA && await foto();
  const lista = archivos(WEB).sort((a, b) => (/^(index\.html|sw\.js)$/.test(a) ? 1 : 0) - (/^(index\.html|sw\.js)$/.test(b) ? 1 : 0));
  let subidos = 0;
  for (const f of lista) {
    const b = fs.readFileSync(path.join(WEB, f)), sha = crypto.createHash('sha256').update(b).digest('hex'), ruta = BASE + f;
    if (hay[ruta] === sha) continue;
    const n = Math.max(1, Math.ceil(b.length / PARTE));
    for (let i = 0; i < n; i++) {
      const parte = b.subarray(i * PARTE, (i + 1) * PARTE).toString('base64');
      await sql(`select pruebas_subir(${lit(ruta)}, '${parte}', true, ${i + 1}, ${n}, ${lit(nota)})`);
    }
    console.log('subido', ruta, b.length, 'bytes'); subidos++;
  }
  console.log(subidos ? `${subidos} archivos subidos` : 'nada cambió');
  if (INTACTA) {
    if (await foto() !== antes) throw new Error('¡Cambió algo en ' + INTACTA + '!');
    console.log(INTACTA, 'idéntica antes y después:', JSON.parse(antes).length, 'archivos, huella', crypto.createHash('sha256').update(antes).digest('hex').slice(0, 16));
  }
})().catch(e => { console.error(e.message); process.exit(1); });
