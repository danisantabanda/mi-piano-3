#!/usr/bin/env node
// Validador de la fábrica de clases (paso 1 de la batería). Uso: node pruebas/validar-clase.js u01-l002 [más ids…]
// Falla (exit 1) si el esquema, las voces, las duraciones, la hoja o las reglas de la casa no se cumplen.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), CLASE = path.join(ROOT, 'clase');
const TIPOS = ['bienvenida', 'pasos', 'guia', 'duo', 'cierre', 'legado', 'escena'];
// escenas jugables: qué momentos sabe correr cada una y qué datos pide cada momento (n = número entre mínimo y máximo, v = id de una línea)
const ESCENAS = { pulso: { corazon: { latidos: [1, 16], v: ['voz'] }, con_tic: { bpm: 1, tics: 1, v: ['voz'] }, despacio: { bpm: 1, tics: 1, v: ['voz'] }, rapido: { bpm: 1, tics: 1, minimo: [1, 64], v: ['voz', 'voz_mal'] }, tan: { bpm: 1, tics: 1, v: ['voz'] },
  ritmo: { v: ['voz', 'voz_aviso'] }, cuenta: { bpm: 1, bpm_reintento: [30, 200], v: ['voz', 'voz_reintento', 'voz_bien', 'voz_mal'] }, negra: { v: ['voz'] } },
  bienvenida: { amanece: { p: ['plano_inicio', 'plano', 'plano_habla'], entrada_seg: [2, 20], silencio_seg: [0, 10], v: ['voz_hola', 'voz'] }, su_sonido: { p: ['plano', 'plano_luz', 'plano_despues'], aviso_seg: [3, 60], v: ['voz', 'voz_aviso', 'voz_despues'] },
    relajarse: { p: ['plano_antes', 'plano'], respiraciones: [1, 6], respira_seg: [2, 8], v: ['voz', 'voz_sigue', 'voz_respira'] }, espalda: { p: ['plano'], v: ['voz'] }, pies: { p: ['plano'], v: ['voz'] }, mano: { p: ['plano'], v: ['voz'] }, listos: { p: ['plano', 'plano_despues'], v: ['voz'] } },
  eco: { mismo: { v: ['voz'] }, reves: { veces: [1, 8], v: ['voz', 'voz_aviso'] }, partitura: { v: ['voz', 'voz_bien'] }, libro: { v: ['voz'] } },
  estrellita: { conoces: { v: ['voz'] }, conmigo: { v: ['voz', 'voz_aviso'] }, estrellas: { v: ['voz'] } } };
// «DO, RE y MI» (1.1.6)
ESCENAS.doremi = { negras: { v: ['voz'] }, casa: { pista_seg: [0, 30], pista_otro_seg: [0, 30], pista_tecla_seg: [0, 60], v: ['voz', 'voz_otro'] }, vecinas: { pista_seg: [0, 30], pista_mi_seg: [0, 30], v: ['voz', 'voz_mi'] }, canta: { v: ['voz', 'voz_bien'] }, cuaderno: { estrellas: [0, 5], v: [] } };
// «Hora del lápiz» (1.1.7): el niño trabaja en su hoja de papel; sin planos de cámara
ESCENAS.lapiz = { hora: { p: [], v: ['voz'] }, manos: { p: [], v: ['voz', 'voz_sigue'] }, colores: { p: [], v: ['voz'] }, negra: { p: [], v: ['voz'] }, mozart: { p: [], paso_seg: [.1, 1], v: ['voz'] } };
function validarEscena(m, q, errs) {
  const tipos = ESCENAS[m.ref]; if (!tipos) { errs.push(q + ': escena desconocida ' + m.ref); return; }
  const L = m.lineas || {}, num = (x, a, b) => typeof x === 'number' && x >= a && x <= b;
  const linea = (id, donde) => { if (!L[id]) { errs.push(donde + ': la línea ' + id + ' no está en «lineas»'); return; } };
  if (!Array.isArray(m.momentos) || !m.momentos.length) errs.push(q + ': la escena no tiene momentos');
  if (m.ref === 'pulso') {
  if (!Array.isArray(m.melodia) || m.melodia.length !== 4 || !m.melodia.every(n => num(n, 60, 84))) errs.push(q + ': «melodia» son 4 notas entre 60 y 84 (la cuenta de Tic es de cuatro)');
  if (!m.figura || !m.figura.nombre || !m.figura.silaba) errs.push(q + ': falta «figura» (nombre y sílaba)');
  if (!Array.isArray(m.cuenta) || m.cuenta.length !== 4) errs.push(q + ': «cuenta» son 4 líneas de Tic'); else m.cuenta.forEach(id => linea(id, q));
  }
  if (m.ref === 'eco') {
    // la partitura de la escena solo sabe escribir DO RE MI FA SOL; el teclado de la escena es DO4–DO5
    const frase = s => Array.isArray(s) && s.length >= 1 && s.length <= 4 && s.every(x => Array.isArray(x) && [60, 62, 64, 65, 67].includes(x[0]) && num(x[1], 1, 2));
    if (!Array.isArray(m.ecos) || !m.ecos.length || !m.ecos.every(frase)) errs.push(q + ': «ecos» son frases de 1 a 4 notas [nota, tiempos] con DO RE MI FA SOL y 1 o 2 tiempos');
    const TM = m.tiempos || {}; for (const [k, a, b] of [['pulso_seg', .3, 2], ['ayuda_seg', 2, 20], ['espera_seg', 8, 60], ['silencio_seg', .6, 5], ['invita_seg', 4, 60], ['repite_seg', 4, 60]]) if (!num(TM[k], a, b)) errs.push(q + ': «tiempos.' + k + '» entre ' + a + ' y ' + b);
    (m.momentos || []).forEach(x => {
      if (x.id === 'partitura' && !(Array.isArray(x.ecos) && x.ecos.length && x.ecos.every(i => (m.ecos || [])[i]))) errs.push(q + ': «partitura.ecos» son posiciones de «ecos» (desde 0)');
      if (x.id === 'reves' && !(Array.isArray(x.ejemplos) && x.ejemplos.length && x.ejemplos.every(e => Array.isArray(e) && e.length && e.length <= 8 && e.every(n => num(n, 60, 72))))) errs.push(q + ': «reves.ejemplos» son frases de 1 a 8 notas entre 60 y 72');
    });
  }
  if (m.ref === 'estrellita') {
    const TM = m.tiempos || {}; for (const [k, a, b] of [['paso_seg', .3, 2], ['pulso_nino_seg', .3, 2], ['brilla_fuerte_seg', 2, 30], ['aviso_seg', 6, 60], ['repite_seg', 6, 60]]) if (!num(TM[k], a, b)) errs.push(q + ': «tiempos.' + k + '» entre ' + a + ' y ' + b);
    if (m.octava !== -12) errs.push(q + ': «octava» es -12 (el teclado de la escena es DO4–DO5)');
    (m.momentos || []).forEach(x => { if (x.id === 'conoces' && !num(x.negras, 1, 48)) errs.push(q + ': «conoces.negras» entre 1 y 48'); if (x.id === 'estrellas' && !num(x.estrellas, 1, 8)) errs.push(q + ': «estrellas.estrellas» entre 1 y 8 (pocas)'); });
  }
  if (m.ref === 'doremi') {
    // lo cantado está grabado a 0,8 s por tiempo; los dedos y los nombres de la escena son de DO4 RE4 MI4
    const TM = m.tiempos || {}; if (TM.pulso_seg !== .8) errs.push(q + ': el canto está grabado a 0,8 s por tiempo (tiempos.pulso_seg)');
    for (const [k, a, b] of [['antes_seg', 0, .5], ['juntas_seg', 1, 10], ['ayuda_seg', 2, 20], ['espera_seg', 8, 60], ['invita_seg', 4, 60]]) if (!num(TM[k], a, b)) errs.push(q + ': «tiempos.' + k + '» entre ' + a + ' y ' + b);
    if (!Array.isArray(m.frases) || !m.frases.length || !m.frases.every(f => Array.isArray(f.notas) && f.notas.length && f.notas.every(x => [60, 62, 64].includes(x[0]) && num(x[1], 1, 2)))) errs.push(q + ': «frases» son {voz, notas: [nota, tiempos]} con DO RE MI');
    else m.frases.forEach(f => linea(f.voz, q));
    linea(m.voz_aviso, q);
    if (!m.figura || !m.figura.nombre) errs.push(q + ': falta «figura.nombre»');
    (m.momentos || []).forEach(x => { if (x.id === 'negras' && !(Array.isArray(x.pistas) && x.pistas.length && x.pistas.every(p => num(p[0], 0, 60) && Array.isArray(p[1])))) errs.push(q + ': «negras.pistas» son [segundos, teclas]'); });
  }
  if (m.ref === 'mozart') {
    const TM = m.tiempos || {}; for (const [k, a, b] of [['paso_seg', .3, 2], ['puerta_paso_seg', .2, 2], ['brilla_fuerte_seg', 2, 30], ['aviso_seg', 6, 60], ['repite_seg', 6, 60]]) if (!num(TM[k], a, b)) errs.push(q + ': «tiempos.' + k + '» entre ' + a + ' y ' + b);
    if (m.octava !== -12) errs.push(q + ': «octava» es -12 (el teclado de la escena es DO4–DO5)');
    // cada frase del dúo: [empieza Mozart, entra el niño, termina], en negras del tema (48)
    if (!Array.isArray(m.frases) || !m.frases.length || !m.frases.every(f => Array.isArray(f) && f.length === 3 && num(f[0], 0, 48) && num(f[1], f[0] + 1, 48) && num(f[2], f[1] + 1, 48))) errs.push(q + ': «frases» son [empieza Mozart, entra el niño, termina] en negras (0 a 48)');
    (m.momentos || []).forEach(x => { if (x.id === 'puerta' && !num(x.negras, 1, 48)) errs.push(q + ': «puerta.negras» entre 1 y 48'); });
  }
  if (m.ref === 'final') {
    const TM = m.tiempos || {}; for (const [k, a, b] of [['paso_seg', .3, 2], ['brilla_seg', 1, 20], ['brilla_fuerte_seg', 2, 30], ['tempo_min_seg', .5, 2], ['tempo_max_seg', .5, 2], ['tempo_factor', 1, 2]]) if (!num(TM[k], a, b)) errs.push(q + ': «tiempos.' + k + '» entre ' + a + ' y ' + b);
    if (m.octava !== -12) errs.push(q + ': «octava» es -12 (el teclado de la escena es DO4–DO5)');
    if (!num(m.minimo_ok, 0, 1)) errs.push(q + ': «minimo_ok» entre 0 y 1');
    if (!(m.planos || {}).dos) errs.push(q + ': falta el plano «dos»');
  }
  if (m.ref === 'cierre') {
    const TM = m.tiempos || {}; for (const k of ['ayuda_seg', 'cierra_solo_seg']) if (!num(TM[k], 1, 30)) errs.push(q + ': «tiempos.' + k + '» entre 1 y 30');
    if (!m.paginas || !m.paginas.de || !m.paginas.figura || !m.paginas.cancion || !m.paginas.sello || !Array.isArray(m.paginas.notas)) errs.push(q + ': falta «paginas» (de, figura, notas, cancion, sello)');
  }
  if (m.ref === 'lapiz') {
    const TM = m.tiempos || {}; for (const [k, a, b] of [['minimo_seg', .3, 10], ['aviso_seg', 30, 600], ['pausa_seg', 60, 900]]) if (!num(TM[k], a, b)) errs.push(q + ': «tiempos.' + k + '» entre ' + a + ' y ' + b);
    linea(m.voz_aviso, q);
    if (!Array.isArray(m.tema) || !m.tema.every(x => Array.isArray(x) && num(x[0], 21, 108) && num(x[1], 0, 200))) errs.push(q + ': «tema» son [nota, pulso] del tema de Mozart');
  }
  Object.entries(m.planos || {}).forEach(([k, p]) => { if (!Array.isArray(p) || p.length !== 3 || !num(p[0], 0, 1600) || !num(p[1], 0, 900) || !num(p[2], 1, 4)) errs.push(q + ': plano ' + k + ' debe ser [x, y, acercamiento]'); });
  (m.momentos || []).forEach(x => {
    const d = q + ', ' + (x.nombre || x.id), R = tipos[x.id]; if (!R) { errs.push(d + ': momento de escena desconocido «' + x.id + '»'); return; }
    for (const k of R.p || (x.id === 'tan' ? ['plano', 'plano_despues'] : ['plano'])) if (!(m.planos || {})[x[k]]) errs.push(d + ': «' + k + '» debe ser uno de los planos');
    if (R.bpm && !num(x.bpm, 30, 200)) errs.push(d + ': bpm entre 30 y 200');
    if (R.tics && !num(x.tics, 1, 64)) errs.push(d + ': tics entre 1 y 64');
    for (const k of ['latidos', 'minimo', 'bpm_reintento', 'entrada_seg', 'silencio_seg', 'aviso_seg', 'respiraciones', 'respira_seg', 'veces', 'paso_seg']) if (R[k] && !num(x[k], R[k][0], R[k][1])) errs.push(d + ': «' + k + '» entre ' + R[k][0] + ' y ' + R[k][1]);
    R.v.forEach(k => k === 'voz_hola' || k === 'voz_bravo' ? (D_PARA.forEach(n => linea((x[k] || {})[n], d + ' (' + n + ')'))) : linea(x[k], d));
    if (x.id === 'amanece' && !(Array.isArray(x.pasos) && x.pasos.every(t => num(t, 0, x.entrada_seg)))) errs.push(d + ': «pasos» son los instantes de cada pisada, dentro de la entrada');
    if (R.solo_seg && !num(x.solo_seg, 3, 60)) errs.push(d + ': «solo_seg» entre 3 y 60');
    if (x.canto && x.bpm !== 60) errs.push(d + ': el canto está grabado a 60 (bpm debe ser 60)');
  });
  Object.entries(L).forEach(([id, t]) => { if (!['clase-1/bach', 'clase-1/mozart', 'clase-1/tic', 'banco'].some(c => fs.existsSync(path.join(ROOT, 'voces', c, id + '.mp3')))) errs.push(q + ': línea sin audio mp3: ' + id); if (PROHIBIDAS.test(t)) errs.push(q + ': línea «' + id + '» con palabra prohibida'); });
}
const D_PARA = ['sarah', 'david'];
ESCENAS.mozart = { puerta: { v: [] }, mozart: { p: ['plano_antes', 'plano'], v: ['voz_hola', 'voz_soy', 'voz_sabes'] }, duo: { v: ['voz', 'voz_aviso'] }, tres: { v: ['voz_bien', 'voz_tres'] } };
// «El cierre» (1.1.10): el cuaderno, el último DO y la vela
ESCENAS.cierre = { vela: { p: ['plano_antes', 'plano'], v: ['voz'] }, paginas: { p: [], v: ['voz'] }, ultimo_do: { p: [], v: ['voz'] }, hasta_pronto: { p: ['plano', 'plano_despues'], v: ['voz_hola', 'voz'] } };
// «libro» (1.1.3): fotos fijas, sin planos de cámara; la voz del recuerdo y la del nombre vienen una por niño
ESCENAS.libro = { recuerdo: { p: [], v: ['voz_sarah', 'voz_david'] }, nombre: { p: [], solo_seg: true, v: ['voz', 'nombre_sarah', 'nombre_david'] }, estrella: { p: [], v: [] } };
// «final» (1.1.9): la partitura completa a su paso y a tempo; el «¡Bravo!» viene uno por niño
ESCENAS.final = { terminar: { p: [], v: ['voz'] }, tres: { p: [], v: [] }, tempo: { p: [], v: ['voz'] }, aplauso: { p: [], v: ['voz_bravo'] }, venia: { p: [], v: [] } };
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
    if (m.tipo === 'escena') validarEscena(m, q, errs);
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
