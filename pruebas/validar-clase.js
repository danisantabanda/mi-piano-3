#!/usr/bin/env node
// Validador de la fábrica de clases (paso 1 de la batería). Uso: node pruebas/validar-clase.js u01-l002 [más ids…]
// Falla (exit 1) si el esquema, las voces, las duraciones, la hoja o las reglas de la casa no se cumplen.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), CLASE = path.join(ROOT, 'clase');
const TIPOS = ['bienvenida', 'pasos', 'guia', 'duo', 'cierre', 'legado'];
const PROHIBIDAS = /\b(pega|pegar|pegatina|recorta|recortar|tijera)/i; // regla 11: guías solo con lápiz y colores
const dur = JSON.parse(fs.readFileSync(path.join(CLASE, 'src/duraciones.json'), 'utf8'));
const hojas = fs.readFileSync(path.join(CLASE, 'guia/hojas.js'), 'utf8');
const fuentes = fs.readdirSync(path.join(CLASE, 'src')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(CLASE, 'src', f), 'utf8')).join('\n');

function existeVoz(id) { return ['bach', 'mozart', 'tic'].some(c => fs.existsSync(path.join(ROOT, 'voces/clase-1', c, id + '.mp3')) && fs.existsSync(path.join(ROOT, 'voces/clase-1', c, id + '.ogg'))); }

function validar(id) {
  const errs = [], av = [], f = path.join(CLASE, 'datos', id + '.json');
  if (!fs.existsSync(f)) return { id, errs: ['no existe ' + f], av };
  let D; try { D = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return { id, errs: ['JSON inválido: ' + e.message], av }; }
  for (const k of ['id', 'tipo', 'version', 'nombre', 'para', 'momentos', 'textos']) if (D[k] == null) errs.push('falta el campo «' + k + '»');
  if (D.id !== id) errs.push('el id del archivo (' + D.id + ') no coincide con su nombre');
  if (!/^[lp]\d+$/.test(D.tipo || '')) errs.push('tipo debe ser lN o pN (ej. l2, p1)');
  if (!Array.isArray(D.para) || !D.para.every(x => ['sarah', 'david'].includes(x))) errs.push('«para» debe ser una lista de sarah/david');
  const ids = new Set(), pide = (v, donde) => { if (v) ids.add(v); };
  (D.momentos || []).forEach((m, i) => {
    const q = 'momento ' + (i + 1) + ' «' + m.nombre + '»';
    if (!TIPOS.includes(m.tipo)) errs.push(q + ': tipo desconocido ' + m.tipo);
    if (m.tipo === 'guia') { const listas = Array.isArray(m.voces) ? [m.voces] : Object.values(m.voces || {}); listas.forEach(l => l.forEach(v => pide(v))); if (!Array.isArray(m.voces) && m.voces) m = Object.assign({}, m, { voces: listas.reduce((a, l) => l.length < a.length ? l : a, listas[0] || []) }); if (!new RegExp("'" + m.hoja + "':").test(hojas)) errs.push(q + ': la hoja ' + m.hoja + ' no existe en clase/guia/hojas.js'); if ((m.voces || []).length < 2) errs.push(q + ': la guía necesita voz de introducción y de cada bloque'); }
    if (m.tipo === 'cierre') { ['hoy', 'prox'].forEach(k => { if (!m[k]) errs.push(q + ': falta «' + k + '»'); }); (D.para || []).forEach(n => pide(m.hoy + '-' + (n === 'david' ? 'd' : 's'))); pide(m.prox); if (PROHIBIDAS.test((m.textoHoy || '') + (m.textoProx || ''))) errs.push(q + ': texto con palabra prohibida'); }
    const pasos = m.tipo === 'duo' ? (m.antes || []) : (m.pasos || []);
    let conVoz = false;
    pasos.forEach((p, j) => {
      if (p.voz) { pide(p.voz); conVoz = true; } if (p.moz) pide(p.moz);
      const nj = j + 1, esEj = p.ej || p.sost || p.sil; if (!esEj) return;
      const notas = (esEj.notas) || []; if (notas.length >= 3 && !p.voz && !conVoz) errs.push(q + ', paso ' + nj + ': ejercicio de ' + notas.length + ' notas sin voz que lo explique');
      if (!esEj.tag) errs.push(q + ', paso ' + nj + ': el ejercicio no tiene «tag»');
      if (p.siFalla && p.siFalla.voz) pide(p.siFalla.voz);
    });
  });
  for (const v of ids) {
    if (!existeVoz(v)) errs.push('voz sin audio (mp3 y ogg): ' + v);
    if (dur[v] == null) errs.push('voz sin duración en duraciones.json: ' + v);
    if (!(D.textos || {})[v] && !/^b-(gen|c1|mp|gui)/.test(v) && !/^m-(gen|c1)/.test(v)) errs.push('voz sin texto declarado (subtítulo de respaldo): ' + v);
  }
  Object.entries(D.textos || {}).forEach(([k, t]) => { if (PROHIBIDAS.test(t)) errs.push('texto «' + k + '» con palabra prohibida (solo lápiz y colores): ' + t); });
  const sinUso = Object.keys(D.textos || {}).filter(k => !ids.has(k)); if (sinUso.length) av.push('textos sin uso: ' + sinUso.join(', '));
  if (!/\bFabrica\b/.test(fuentes)) errs.push('falta clase/src/fabrica.js');
  return { id, errs, av, voces: ids.size, momentos: (D.momentos || []).length };
}

if (require.main === module) {
  const idsArg = process.argv.slice(2); if (!idsArg.length) { console.error('Uso: node pruebas/validar-clase.js u01-l002'); process.exit(2); }
  let mal = 0;
  idsArg.forEach(id => { const r = validar(id); console.log((r.errs.length ? 'FALLA ' : 'OK    ') + id + ' · ' + (r.momentos || 0) + ' momentos · ' + (r.voces || 0) + ' voces'); r.errs.forEach(e => console.log('   ✗ ' + e)); r.av.forEach(a => console.log('   ! ' + a)); if (r.errs.length) mal++; });
  process.exit(mal ? 1 : 0);
}
module.exports = { validar };
