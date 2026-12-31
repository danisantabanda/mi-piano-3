#!/usr/bin/env node
/* revisar-texto.js v1.0 (31-dic-2026) · ¿puede el niño leer este texto con lo que ya aprendió?
   node revisar-texto.js cuento.txt mapa.json 0.12 [--ya=gato,luna] [--json]
   Compara cada sílaba con el mapa de Letras. No juzga si el cuento es bonito ni si se entiende. */
const fs = require('fs');
const V = 'aeiouáéíóúü', FUERTE = 'aeoáéóíú';
const NOMBRE = {'l-vocales':'vocales','s-dip':'diptongos (ue, ie, ai…)','s-final':'sílaba cerrada con m, d, b, c, p, g','s-inv':'sílaba cerrada con s, n, l','s-r':'r suave o al final','s-rr':'r fuerte','s-c':'ca co cu','s-qu':'que qui','s-g':'ga go gu gue gui','s-j':'j, ge, gi','s-chn':'ch, ñ','s-hll':'h, ll, y','s-z':'z, ce, ci','s-tl':'pl bl cl gl fl','s-tr':'pr br tr dr cr gr fr','l-raras':'x k w güe'};
const esV = c => c && V.includes(c);

// Letras como unidades: ch, ll, rr, qu y gu (ante e, i) van juntas.
function unidades(p) {
  const u = [];
  for (let i = 0; i < p.length; i++) {
    const d = p.slice(i, i + 2), s = p[i + 2];
    if (d === 'ch' || d === 'll' || d === 'rr') { u.push(d); i++; }
    else if ((d === 'qu' || d === 'gu') && 'eiéí'.includes(s || '-')) { u.push(d); i++; }
    else if (p[i] === 'y' && !esV(p[i + 1])) u.push('i');      // rey, y
    else u.push(p[i]);
  }
  return u;
}
const LIQ = /^[pbtdcgf]r$|^[pbcgf]l$/;
function silabas(p) {
  const u = unidades(p), nuc = [];
  for (let i = 0; i < u.length; i++) if (esV(u[i])) {
    let j = i;
    while (esV(u[j + 1]) && !(FUERTE.includes(u[j]) && FUERTE.includes(u[j + 1])) && u[j] !== u[j + 1]) j++;
    nuc.push([i, j]); i = j;
  }
  if (!nuc.length) return [u];
  const cortes = [0];
  for (let k = 1; k < nuc.length; k++) {
    const a = nuc[k - 1][1] + 1, b = nuc[k][0], n = b - a;
    cortes.push(n <= 1 ? a : LIQ.test(u[b - 2] + u[b - 1]) ? b - 2 : b - 1);
  }
  return cortes.map((c, k) => u.slice(c, cortes[k + 1]));
}
function piden(sil, inicial, previa) {
  const r = new Set(), a = sil.findIndex(esV);
  if (a < 0) return new Set(['l-raras']);
  let b = a; while (esV(sil[b + 1])) b++;
  const ini = sil.slice(0, a), fin = sil.slice(b + 1), v = sil[a], suave = 'eiéí'.includes(v);
  r.add('l-vocales');
  if (b > a) r.add('s-dip');
  if (sil.includes('ü')) r.add('l-raras');
  if (ini.length === 2 && LIQ.test(ini.join(''))) r.add(ini[1] === 'l' ? 's-tl' : 's-tr');
  else for (const c of ini) r.add(
    c === 'c' ? (suave ? 's-z' : 's-c') : c === 'g' ? (suave ? 's-j' : 's-g') : c === 'gu' ? 's-g' :
    c === 'r' ? (inicial || /[nls]$/.test(previa) ? 's-rr' : 's-r') : c === 'rr' ? 's-rr' : c === 'qu' ? 's-qu' :
    c === 'ch' || c === 'ñ' ? 's-chn' : 'h ll y'.split(' ').includes(c) ? 's-hll' :
    'xkw'.includes(c) ? 'l-raras' : 's-' + c);
  for (const c of fin) r.add('snl'.includes(c) ? 's-inv' : c === 'r' ? 's-r' : c === 'z' ? 's-z' : 'xkw'.includes(c) ? 'l-raras' : 's-final');
  return r;
}
function analiza(p) {
  const s = silabas(p), r = new Set();
  s.forEach((x, i) => piden(x, i === 0, i ? s[i - 1].join('') : '').forEach(k => r.add(k)));
  return { silabas: s.map(x => x.join('')), pide: [...r] };
}
const num = c => { const [a, b] = c.split('.').map(Number); return a * 1000 + b; };

function revisa(texto, mapa, cap, ya = []) {
  const fila = Object.fromEntries(mapa.peldanos.map(p => [p[0], p])), hoy = num(cap);
  const estado = id => !fila[id] ? 'falta-en-mapa' : num(fila[id][5]) <= hoy ? 'sola' : num(fila[id][4]) <= hoy ? 'aprendiendo' : 'no';
  const pal = (texto.toLowerCase().match(/[a-záéíóúüñ]+/g) || []);
  const frases = texto.split(/[.!?…\n]+/).map(f => (f.match(/[a-záéíóúüñ]+/gi) || []).length).filter(Boolean);
  const cuenta = {}; pal.forEach(p => cuenta[p] = (cuenta[p] || 0) + 1);
  const no = {}, apr = {}, faltan = new Set(); let bien = 0;
  for (const p of Object.keys(cuenta)) {
    if (ya.includes(p)) { bien += cuenta[p]; continue; }
    const { pide } = analiza(p), malas = pide.filter(k => ['no', 'falta-en-mapa'].includes(estado(k)));
    pide.filter(k => estado(k) === 'falta-en-mapa').forEach(k => faltan.add(k));
    if (malas.length) no[p] = malas; else bien += cuenta[p];
    pide.filter(k => estado(k) === 'aprendiendo').forEach(k => (apr[k] = apr[k] || []).push(p));
  }
  const largo = Object.keys(cuenta).reduce((m, p) => { const n = Math.min(4, analiza(p).silabas.length); m[n] = (m[n] || 0) + cuenta[p]; return m; }, {});
  return { capitulo: cap, palabras: pal.length, distintas: Object.keys(cuenta).length, legible: pal.length ? +(100 * bien / pal.length).toFixed(1) : 0,
    noPuede: no, practicando: apr, faltanEnMapa: [...faltan], porSilabas: largo,
    fraseMasLarga: Math.max(0, ...frases), vuelven3: Object.keys(cuenta).filter(p => cuenta[p] >= 3) };
}
module.exports = { silabas: p => silabas(p).map(x => x.join('')), analiza, revisa };

if (require.main === module) {
  const op = process.argv.slice(2), [t, m, c] = op.filter(x => !x.startsWith('--'));
  if (!c) { console.log('Uso: node revisar-texto.js cuento.txt mapa.json 0.12 [--ya=gato,luna] [--json]'); process.exit(2); }
  const ya = (op.find(x => x.startsWith('--ya=')) || '').slice(5).split(',').filter(Boolean);
  const r = revisa(fs.readFileSync(t, 'utf8'), JSON.parse(fs.readFileSync(m, 'utf8')), c, ya);
  if (op.includes('--json')) console.log(JSON.stringify(r, null, 1));
  else {
    const n = k => NOMBRE[k] || k.replace('s-', '').toUpperCase();
    console.log(`${r.palabras} palabras (${r.distintas} distintas) · legible ${r.legible} % en la ${c} · frase más larga: ${r.fraseMasLarga}`);
    console.log('Por sílabas:', Object.entries(r.porSilabas).map(([k, v]) => `${k === '4' ? '4 o más' : k}: ${v}`).join(' · '));
    for (const [p, k] of Object.entries(r.noPuede)) console.log(`  aún no: ${p} (${k.map(n).join('; ')})`);
    for (const [k, p] of Object.entries(r.practicando)) console.log(`  practica ${n(k)}: ${p.length} palabras (${p.slice(0, 8).join(', ')})`);
    if (r.vuelven3.length) console.log('Vuelven 3 veces o más:', r.vuelven3.join(', '));
    if (r.faltanEnMapa.length) console.log('OJO, el mapa no tiene:', r.faltanEnMapa.map(n).join('; '));
  }
  process.exit(Object.keys(r.noPuede).length ? 1 : 0);
}
