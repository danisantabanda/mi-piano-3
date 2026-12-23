#!/usr/bin/env node
'use strict';
// Migrador de clases v1 -> v2 (y su inverso v2 -> v1, para probar que no se pierde nada).
// Uso:
//   node herramientas/clase-v2/migrar.js u01-l002 [mas ids]        escribe clases/<id>/ (clase.json, voces.json, escenas/eNN.json)
//   node herramientas/clase-v2/migrar.js --verificar [ids]         v1 -> v2 -> v1 y compara; sale con 1 si algo cambia
// El esquema v2 es un superconjunto de v1: cada paso v1 se vuelve uno o varios clips en pistas. Cada clip guarda su
// fragmento original en `v1`, y es lo que permite la vuelta sin pérdida. Los campos de más (inicio, dur, elastica,
// codigo, estado de la voz) son para el editor y el motor los ignora hasta que lea v2.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..', '..');
const DATOS = path.join(ROOT, 'clase/datos'), SALIDA = path.join(ROOT, 'clases');
const INDICE = (() => { try { return JSON.parse(fs.readFileSync(path.join(SALIDA, 'indice.json'), 'utf8')); } catch (e) { return {}; } })(); // código visible U.C · Nombre (aprobado por Daniel el 22-dic); el id interno no cambia
const DUR = JSON.parse(fs.readFileSync(path.join(ROOT, 'clase/src/duraciones.json'), 'utf8'));

const PISTA_DE = { voz: 'voz', moz: 'voz', pausaAntes: 'espera', texto: 'texto_guia', invencion: 'musica_sfx', tic: 'personaje', brazos: 'espera',
  demo: 'teclado', demoLargo: 'teclado', hojaHtml: 'texto_guia', quitaHoja: 'texto_guia', ej: 'actividad', sost: 'actividad', pulso: 'actividad',
  sil: 'actividad', lleva: 'actividad', libre: 'actividad', reps: 'actividad', demoCada: 'actividad', siFalla: 'actividad', puno: 'texto_guia',
  pausa: 'espera', aviso: 'texto_guia' };
const ACTIVIDAD = ['ej', 'sost', 'pulso', 'sil', 'lleva', 'libre'];
const personajeDe = id => /^m-/.test(id) ? 'mozart' : /^t-/.test(id) ? 'tic' : 'bach';
const hash = t => crypto.createHash('sha1').update(String(t)).digest('hex').slice(0, 8);
const e2 = n => 'e' + String(n).padStart(2, '0');
const CARPETAS_VOZ = ['clase-1/bach', 'clase-1/mozart', 'clase-1/tic', 'banco', 'beethoven'];
const existeVoz = (id) => CARPETAS_VOZ.some(c => ['mp3', 'ogg'].some(x => fs.existsSync(path.join(ROOT, 'voces', c, id + '.' + x))));

// Convierte una lista de pasos v1 en clips (compartido por «pasos» y por el `antes` del dúo). cur.t = reloj del ripple.
function clipsDePasos(pasos, esc, mas, nota, cur) {
  pasos.forEach((p, j) => {
    const porPista = {};
    Object.keys(p).forEach(k => { const pi = PISTA_DE[k] || 'otros'; (porPista[pi] = porPista[pi] || {})[k] = p[k]; });
    const claves = Object.keys(p);
    // reps/demoCada/siFalla acompañan a la actividad aunque no la nombren; si no hay actividad, pasan a «espera»
    if (!claves.some(k => ACTIVIDAD.includes(k)) && porPista.actividad) { Object.keys(porPista.actividad).forEach(k => { (porPista.espera = porPista.espera || {})[k] = porPista.actividad[k]; }); delete porPista.actividad; }
    Object.keys(porPista).forEach(pi => {
      const frag = porPista[pi], clip = { paso: j, pista: pi, v1: frag };
      const idv = frag.voz || frag.moz;
      if (pi === 'voz') { nota(idv); clip.voz = idv; clip.inicio = +cur.t.toFixed(2); clip.dur = DUR[idv] != null ? DUR[idv] : null; if (clip.dur != null) cur.t += clip.dur; }
      else if (pi === 'actividad') { clip.elastica = true; clip.inicio = +cur.t.toFixed(2); clip.tipo = ACTIVIDAD.find(k => frag[k]) || 'ej'; }
      else if (pi === 'espera') { const s = frag.pausa || frag.brazos || frag.pausaAntes || 0; clip.inicio = +cur.t.toFixed(2); clip.dur = s; cur.t += s; }
      else clip.inicio = +cur.t.toFixed(2);
      mas(clip);
    });
  });
}

function aV2(D) {
  const voces = {}, uso = new Set();
  const nota = id => { if (id) uso.add(id); };
  const escenas = D.momentos.map((m, i) => {
    const esc = { nombre: m.nombre, tipo: m.tipo };
    if (m.escena) esc.escenario = m.escena;
    if (m.tipo !== 'pasos') {
      // bienvenida, guía, dúo y cierre: cada dato del momento es un clip en su pista (el fragmento v1 va dentro del clip).
      // En el dúo, `antes` son pasos como los de «pasos». Lo que ningún clip nombra queda en un clip «plantilla».
      esc.clips = []; let n = 0, t = 0;
      const PISTA_M = { titulo: 'texto_guia', hoy: 'voz', prox: 'voz', textoHoy: 'texto_guia', textoProx: 'texto_guia', dib: 'dibujo', hoja: 'texto_guia', voces: 'voz' };
      const mas = (clip) => { clip.id = 'c' + (++n); esc.clips.push(clip); return clip; };
      mas({ pista: 'plantilla', plantilla: m.tipo, v1: {} });
      Object.keys(m).forEach(k => {
        if (k === 'nombre' || k === 'tipo' || k === 'escena') return;
        if (k === 'antes' && Array.isArray(m.antes) && m.antes.length) { clipsDePasos(m.antes, esc, mas, nota, { t }); return; }
        const pi = PISTA_M[k] || 'otros', c = mas({ pista: pi, v1: { [k]: m[k] } });
        // «hoy» tiene una voz por niño (id-s, id-d); «prox» una sola
        if (k === 'prox') { c.voz = m.prox; nota(m.prox); }
        if (k === 'hoy') { c.voces_por_nino = {}; (D.para || []).forEach(q => { const id = m.hoy + '-' + (q === 'david' ? 'd' : 's'); c.voces_por_nino[q] = id; nota(id); }); }
        if (k === 'voces') (Array.isArray(m.voces) ? m.voces : Object.values(m.voces || {}).flat()).forEach(nota);
      });
      return { archivo: e2(i + 1), esc };
    }
    esc.clips = []; const cur = { t: 0 }; let n = 0; const mas = (clip) => { clip.id = 'c' + (++n); esc.clips.push(clip); return clip; };
    clipsDePasos(m.pasos || [], esc, mas, nota, cur);
    return { archivo: e2(i + 1), esc };
  });
  Object.keys(D.textos || {}).forEach(id => { voces[id] = { texto: D.textos[id] }; });
  Object.keys(voces).concat([...uso]).forEach(id => {
    const v = voces[id] = voces[id] || {};
    v.personaje = personajeDe(id); if (v.texto != null) v.hash_texto = hash(v.texto); else v.banco = true;
    if (DUR[id] != null) v.dur = DUR[id];
    v.estado = existeVoz(id) ? 'generada' : 'sin_generar';
  });
  const cabeza = {}; Object.keys(D).forEach(k => { if (k !== 'momentos' && k !== 'textos') cabeza[k] = D[k]; });
  const ix = INDICE[D.id] || {};
  const clase = Object.assign({ esquema: 2, motor_min: 1, codigo: ix.codigo || null, nombre_visible: ix.codigo ? ix.codigo + ' · ' + ix.nombre : null }, cabeza, { escenas: escenas.map(e => e.archivo) });
  return { clase, voces, escenas: escenas.reduce((o, e) => (o[e.archivo] = e.esc, o), {}) };
}

function aV1(V2) {
  const D = {}; Object.keys(V2.clase).forEach(k => { if (!['esquema', 'motor_min', 'codigo', 'nombre_visible', 'escenas'].includes(k)) D[k] = V2.clase[k]; });
  D.momentos = V2.clase.escenas.map(a => {
    const e = V2.escenas[a], m = { nombre: e.nombre, tipo: e.tipo };
    if (e.escenario) m.escena = e.escenario;
    if (e.tipo !== 'pasos') {
      const antes = []; let hay = false;
      e.clips.forEach(c => { if (c.paso != null) { hay = true; antes[c.paso] = Object.assign(antes[c.paso] || {}, c.v1); } else Object.assign(m, c.v1); });
      if (hay) m.antes = antes;
      return m;
    }
    const pasos = []; e.clips.forEach(c => { pasos[c.paso] = Object.assign(pasos[c.paso] || {}, c.v1); });
    m.pasos = pasos; return m;
  });
  D.textos = {}; Object.keys(V2.voces).forEach(id => { if (V2.voces[id].texto != null) D.textos[id] = V2.voces[id].texto; });
  return D;
}

function canon(x) { return JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, q) => (o[q] = v[q], o), {}) : v); }
function leer(id) { return JSON.parse(fs.readFileSync(path.join(DATOS, id + '.json'), 'utf8')); }
function escribir(id, V2) {
  const d = path.join(SALIDA, id); fs.mkdirSync(path.join(d, 'escenas'), { recursive: true });
  fs.writeFileSync(path.join(d, 'clase.json'), JSON.stringify(V2.clase, null, 1) + '\n');
  fs.writeFileSync(path.join(d, 'voces.json'), JSON.stringify(V2.voces, null, 1) + '\n');
  Object.keys(V2.escenas).forEach(a => fs.writeFileSync(path.join(d, 'escenas', a + '.json'), JSON.stringify(V2.escenas[a], null, 1) + '\n'));
}
function leerV2(id) {
  const d = path.join(SALIDA, id), c = JSON.parse(fs.readFileSync(path.join(d, 'clase.json'), 'utf8'));
  return { clase: c, voces: JSON.parse(fs.readFileSync(path.join(d, 'voces.json'), 'utf8')),
    escenas: c.escenas.reduce((o, a) => (o[a] = JSON.parse(fs.readFileSync(path.join(d, 'escenas', a + '.json'), 'utf8')), o), {}) };
}

module.exports = { aV2, aV1, canon, leer, escribir, leerV2 };

if (require.main === module) {
  const args = process.argv.slice(2), ver = args.includes('--verificar');
  let ids = args.filter(a => !a.startsWith('--'));
  if (!ids.length) ids = fs.readdirSync(DATOS).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
  let mal = 0;
  for (const id of ids) {
    const D = leer(id), V2 = aV2(D);
    if (ver) {
      const vuelta = aV1(JSON.parse(JSON.stringify(V2))), ok = canon(vuelta) === canon(D);
      const clips = Object.values(V2.escenas).reduce((n, e) => n + e.clips.length, 0);
      console.log((ok ? 'OK    ' : 'MAL   ') + id + ' · ' + V2.clase.escenas.length + ' escenas · ' + clips + ' clips · ' + Object.keys(V2.voces).length + ' voces');
      if (!ok) { mal++; const a = canon(D), b = canon(vuelta); let i = 0; while (a[i] === b[i]) i++; console.log('   primera diferencia en el carácter ' + i + ': …' + a.slice(Math.max(0, i - 60), i + 60)); }
    } else { escribir(id, V2); console.log('escrito clases/' + id + '/'); }
  }
  process.exit(mal ? 1 : 0);
}
