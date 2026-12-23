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
const hash = t => { let h = 0x811c9dc5; const b = Buffer.from(String(t), 'utf8'); for (const x of b) { h ^= x; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }; // fnv1a de 32 bits, como en Números
const PIANO = ['obra', 'topes', 'entrega_al_repaso', 'marca_dominado', 'tipo', 'preludio', 'arte']; // lo propio de Mi Piano va en ext_piano
const ROL = n => /^repaso/i.test(n) ? 'repaso' : /^(lo nuevo|m[uú]sica de verdad)/i.test(n) ? 'nuevo' : /^pr[aá]ctica/i.test(n) ? 'practica' : /^calentamiento/i.test(n) ? 'bienvenida' : null;
const RUTA_VOZ = id => { for (const c of CARPETAS_VOZ) for (const x of ['mp3', 'ogg']) if (fs.existsSync(path.join(ROOT, 'voces', c, id + '.' + x))) return 'voces/' + c + '/' + id + '.' + x; return null; };
const e2 = n => 'e' + String(n).padStart(2, '0');
const CARPETAS_VOZ = ['clase-1/bach', 'clase-1/mozart', 'clase-1/tic', 'banco', 'beethoven'];
const existeVoz = (id) => CARPETAS_VOZ.some(c => ['mp3', 'ogg'].some(x => fs.existsSync(path.join(ROOT, 'voces', c, id + '.' + x))));

// Convierte una lista de pasos v1 en clips (compartido por «pasos» y por el `antes` del dúo). cur.t = reloj del ripple.
// El motor ejecuta cada paso en este orden (Fabrica.paso); los clips salen en el mismo orden, con duración explícita:
//   fijos que esperan (voz, espera, demostración) avanzan el reloj; instantáneos (tic, aviso, hoja, fondo) se anclan al
//   inicio de la voz del paso; actividad es elástica (no avanza el reloj); la invención suena de fondo (dur = seg, no avanza).
const ORDEN = ['escena', 'pausaAntes', 'texto', 'aviso', 'voz', 'invencion', 'tic', 'moz', 'brazos', 'demo', 'demoLargo', 'hojaHtml',
  'sost', 'ej', 'pulso', 'sil', 'puno', 'lleva', 'libre', 'pausa', 'quitaHoja'];
const GRUPOS = [ // [pista, claves que forman un clip]
  ['escenario', ['escena']], ['espera', ['pausaAntes']], ['texto_guia', ['aviso']], ['voz', ['voz', 'moz', 'texto']], ['musica_sfx', ['invencion']],
  ['personaje', ['tic']], ['espera', ['brazos']], ['teclado', ['demo', 'demoLargo']], ['texto_guia', ['hojaHtml']],
  ['actividad', ['sost', 'ej', 'pulso', 'sil', 'lleva', 'libre', 'reps', 'demoCada', 'siFalla']], ['texto_guia', ['puno']],
  ['espera', ['pausa']], ['texto_guia', ['quitaHoja']]];
function clipsDePasos(pasos, esc, mas, nota, cur) {
  pasos.forEach((p, j) => {
    const pend = new Set(Object.keys(p)), items = [];
    GRUPOS.forEach(([pista, claves]) => {
      const usadas = claves.filter(k => pend.has(k)); if (!usadas.length) return;
      // reps/demoCada/siFalla solo acompañan a una actividad; sin ella, se quedan donde estén (clip «otros»)
      if (pista === 'actividad' && !usadas.some(k => ACTIVIDAD.includes(k))) return;
      if (pista === 'voz' && !usadas.some(k => k === 'voz' || k === 'moz')) return;
      const frag = {}; usadas.forEach(k => { frag[k] = p[k]; pend.delete(k); });
      items.push({ pista, frag, orden: Math.min(...usadas.map(k => ORDEN.indexOf(k) < 0 ? 99 : ORDEN.indexOf(k))) });
    });
    pend.forEach(k => items.push({ pista: 'otros', frag: { [k]: p[k] }, orden: 99 }));
    items.sort((a, b) => a.orden - b.orden);
    let vozClip = null;
    items.forEach(it => {
      const f = it.frag, clip = { paso: j, pista: it.pista, v1: f, inicio: +cur.t.toFixed(2), fijo: false };
      if (it.pista === 'voz') { const idv = f.voz || f.moz; nota(idv); clip.voz = idv; clip.dur = DUR[idv] != null ? DUR[idv] : null; vozClip = clip; }
      else if (it.pista === 'espera') clip.dur = f.pausa || f.brazos || f.pausaAntes || 0;
      else if (it.pista === 'teclado') { const b = 60 / ((f.demo && f.demo.bpm) || f.demoLargo || 60); clip.dur = f.demoLargo ? +(2 * b + 0.65).toFixed(2) : +(f.demo.notas.length * b).toFixed(2); clip.dur_estimada = true; }
      else if (it.pista === 'musica_sfx') { clip.dur = f.invencion; clip.de_fondo = true; }
      else if (it.pista === 'actividad') { clip.elastica = true; clip.dur = null; clip.tipo = ACTIVIDAD.find(k => f[k]) || 'ej'; const ej = f.ej || f.sost || f.pulso || f.sil || f.lleva || f.libre; if (ej && ej.espMax) clip.espera_max_seg = ej.espMax; }
      else clip.dur = 0; // instantáneos: escenario, aviso, hoja, tic, puño…
      const bloquea = ['voz', 'espera', 'teclado', 'actividad'].includes(it.pista); // la actividad bloquea el flujo pero su duración depende del niño: no avanza el reloj nominal
      if (cur.ult && bloquea) clip.despues_de = cur.ult;
      clip._bloquea = bloquea; it.clip = clip; mas(clip); if (bloquea) { cur.ult = clip.id; if (clip.dur != null) cur.t += clip.dur; }
      if (it.pista === 'actividad') clip.inicio_nominal = true;
    });
    // los instantáneos y de fondo se atan al inicio de la voz del paso (o al primer clip del paso)
    const base = vozClip || (items[0] && items[0].clip);
    items.forEach(it => { const c = it.clip; if (!c._bloquea && c !== base && base) { c.ancla = { a: base.id, desfase: 0 }; c.inicio = base.inicio; } delete c._bloquea; });
  });
}

// Tiempos que el v1 no trae (pedido del editor, 23-dic): todo clip lleva `inicio` y `dur`; los que se calculan aquí van marcados `tiempo_estimado`
// (voces: duración medida del audio; guía y títulos: la de la voz a la que acompañan; plantilla: toda la escena). Las actividades elásticas conservan `dur: null`
// y suman `dur_estimada_seg` (número). La escena trae `dur` (nominal: sin contar lo que dura de más una actividad).
function completarTiempos(esc) {
  let cur = 0, vozIni = null, vozDur = 0;
  const voces = c => c.voz ? [c.voz] : c.voces_por_nino ? [Object.values(c.voces_por_nino)[0]] : (c.v1 && c.v1.voces) ? (Array.isArray(c.v1.voces) ? c.v1.voces : Object.values(c.v1.voces)[0] || []) : [];
  esc.clips.forEach(c => {
    if (c.elastica) { c.dur_estimada_seg = c.espera_max_seg || 6; if (typeof c.inicio !== 'number') { c.inicio = +cur.toFixed(2); c.tiempo_estimado = true; } return; }
    if (typeof c.inicio === 'number' && c.dur != null) { cur = Math.max(cur, c.inicio + c.dur); if (c.pista === 'voz') { vozIni = c.inicio; vozDur = c.dur; } return; }
    if (c.pista === 'plantilla') { c.inicio = 0; c.cubre_escena = true; c.tiempo_estimado = true; return; }
    if (c.pista === 'voz') { const ids = voces(c), d = ids.reduce((a, id) => a + (DUR[id] || 0), 0); c.inicio = +cur.toFixed(2); c.dur = +d.toFixed(2); c.tiempo_estimado = true; vozIni = c.inicio; vozDur = c.dur; cur += c.dur; return; }
    c.inicio = vozIni != null ? vozIni : +cur.toFixed(2); c.dur = vozIni != null ? vozDur : 2; c.tiempo_estimado = true;
  });
  esc.dur = +Math.max(0, ...esc.clips.filter(c => !c.cubre_escena).map(c => (c.inicio || 0) + (c.dur != null ? c.dur : c.dur_estimada_seg || 0))).toFixed(2);
  esc.clips.forEach(c => { if (c.cubre_escena) c.dur = esc.dur; });
}
function aV2(D) {
  const voces = {}, uso = new Set();
  const nota = id => { if (id) uso.add(id); };
  const escenas = D.momentos.map((m, i) => {
    const esc = { nombre: m.nombre, tipo: m.tipo, rol: m.tipo === 'pasos' ? ROL(m.nombre) : (m.tipo === 'duo' ? 'nuevo' : m.tipo) };
    if (m.escena) esc.escenario = m.escena;
    if (m.reto) esc.reto = true;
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
        if (k === 'lineas') { c.voces = Object.keys(m.lineas); c.voces.forEach(nota); } // escena jugable: sus frases son voces de la clase
        if (k === 'voces') (Array.isArray(m.voces) ? m.voces : Object.values(m.voces || {}).flat()).forEach(nota);
      });
      completarTiempos(esc); return { archivo: e2(i + 1), esc };
    }
    esc.clips = []; const cur = { t: 0 }; let n = 0; const mas = (clip) => { clip.id = 'c' + (++n); esc.clips.push(clip); return clip; };
    clipsDePasos(m.pasos || [], esc, mas, nota, cur);
    completarTiempos(esc); return { archivo: e2(i + 1), esc };
  });
  Object.keys(D.textos || {}).forEach(id => { voces[id] = { texto: D.textos[id] }; });
  Object.keys(voces).concat([...uso]).forEach(id => {
    const v = voces[id] = voces[id] || {};
    v.quien = personajeDe(id); v.toma = v.toma || null; if (v.texto != null) { v.hash = hash(v.texto); v.hash_generado = v.hash; } else v.banco = true; // hash_generado = texto con el que se hizo el audio; si difiere de hash, solo se avisa «desactualizada»
    if (DUR[id] != null) v.dur = DUR[id];
    v.archivo = RUTA_VOZ(id); v.estado = v.archivo ? 'generada' : 'sin_generar';
  });
  const cabeza = {}, ext = {}; Object.keys(D).forEach(k => { if (k === 'momentos' || k === 'textos') return; (PIANO.includes(k) ? ext : cabeza)[k] = D[k]; });
  const ix = INDICE[D.id] || {};
  const clase = Object.assign({ esquema: 2, motor_min: 1, codigo: ix.codigo || null, nombre_visible: ix.codigo ? ix.codigo + ' · ' + ix.nombre : null }, cabeza, { ext_piano: ext, escenas: escenas.map(e => e.archivo) });
  return { clase, voces, escenas: escenas.reduce((o, e) => (o[e.archivo] = e.esc, o), {}) };
}

function aV1(V2) {
  const D = {}; Object.keys(V2.clase).forEach(k => { if (!['esquema', 'motor_min', 'codigo', 'nombre_visible', 'escenas', 'ext_piano'].includes(k)) D[k] = V2.clase[k];
  });
  Object.keys(V2.clase.ext_piano || {}).forEach(k => { D[k] = V2.clase.ext_piano[k]; });
  D.momentos = V2.clase.escenas.map(a => {
    const e = V2.escenas[a], m = { nombre: e.nombre, tipo: e.tipo }; // «rol» es solo del v2
    if (e.escenario) m.escena = e.escenario;
    if (e.reto) m.reto = true;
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
