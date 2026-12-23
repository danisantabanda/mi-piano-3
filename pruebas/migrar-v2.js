#!/usr/bin/env node
// Prueba: cada clase de clase/datos/ pasa v1 -> v2 (escrita a disco y leída) -> v1 y queda idéntica. Uso: node pruebas/migrar-v2.js
const fs = require('fs'), os = require('os'), path = require('path');
const M = require('../herramientas/clase-v2/migrar.js');
const ids = fs.readdirSync(path.join(__dirname, '../clase/datos')).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
let mal = 0;
for (const id of ids) {
  const D = M.leer(id), V2 = M.aV2(D);
  const v2disco = JSON.parse(JSON.stringify(V2));
  const ok = M.canon(M.aV1(v2disco)) === M.canon(D);
  const sinVoz = Object.keys(V2.voces).filter(v => V2.voces[v].estado === 'sin_generar');
  console.log((ok && !sinVoz.length ? 'OK  ' : 'MAL ') + id + ' · voces sin archivo: ' + sinVoz.length + (sinVoz.length ? ' (' + sinVoz.slice(0, 4).join(', ') + '…)' : ''));
  if (!ok || sinVoz.length) mal++; // un id de voz sin archivo hace fallar la prueba
}
// clip «canto» (hueco en el esquema, aún no soportado por el motor): {texto, notas, bpm, voz_id, estado, archivo, ancla, acompanamiento}. Regla de Daniel: Bach siempre canta
// acompañado (piano u otro instrumento) y las voces van secas; `acompanamiento` = id de un clip de la pista musica_sfx o teclado de la misma escena. Obligatorio.
function canto(escena) {
  const ids = new Set(escena.clips.filter(c => c.pista === 'musica_sfx' || c.pista === 'teclado').map(c => c.id));
  return escena.clips.filter(c => c.tipo === 'canto').flatMap(c => !c.acompanamiento ? ['canto ' + c.id + ' sin acompañamiento'] : !ids.has(c.acompanamiento) ? ['canto ' + c.id + ': «' + c.acompanamiento + '» no es un clip de música o teclado de la escena'] : []);
}
// reglas de la plantilla «sketch del libro» (equipo/estudios/sketch-libro.md): se aplican a cada escena con tipo sketch_libro
function sketch(clase, escenas) {
  const R = require('../herramientas/clase-v2/plantillas/sketch-libro.json').reglas, errs = [], sk = Object.values(escenas).filter(e => e.tipo === 'sketch_libro');
  if (sk.length > R.max_por_clase) errs.push('más de ' + R.max_por_clase + ' sketch');
  sk.forEach(e => { const n = (e.planos || []).length; if (n < R.planos_min || n > R.planos_max) errs.push('el sketch lleva ' + n + ' planos (deben ser de ' + R.planos_min + ' a ' + R.planos_max + ')'); });
  sk.forEach(e => {
    const fin = Math.max(0, ...e.clips.filter(c => c.dur != null).map(c => c.inicio + c.dur));
    if (fin > R.dur_max_seg) errs.push(e.nombre + ': dura ' + fin + ' s (máx. ' + R.dur_max_seg + ')');
    const toque = e.clips.filter(c => c.pista === 'actividad').map(c => c.inicio);
    if (!toque.length || Math.min(...toque) > R.primer_toque_max_seg) errs.push(e.nombre + ': el primer toque debe llegar antes de ' + R.primer_toque_max_seg + ' s');
    if (e.clips.some(c => c.pista === 'texto_guia')) errs.push(e.nombre + ': sin texto en pantalla');
    e.clips.filter(c => c.pista === 'voz' && c.palabras > R.palabras_max_por_frase && !c.excepcion_palabras).forEach(c => errs.push(e.nombre + ': ' + c.voz + ' tiene ' + c.palabras + ' palabras (máx. ' + R.palabras_max_por_frase + ')'));
  });
  return errs;
}
{
  const ej = require('../herramientas/clase-v2/plantillas/sketch-libro.json').ejemplo_l2, errs = sketch('ejemplo', { e1: ej });
  [1, 6].forEach(n => { const mal = Object.assign({}, ej, { planos: Array.from({ length: n }, (_, i) => ({ id: 'p' + i, desde: i, dur: 1 })) }), e = sketch('mal', { e1: mal }); console.log((e.some(x => /planos/.test(x)) ? 'OK  ' : 'MAL ') + 'sketch con ' + n + ' plano(s) debe fallar'); if (!e.some(x => /planos/.test(x))) process.exitCode = 1; });
  console.log((errs.length ? 'MAL ' : 'OK  ') + 'plantilla sketch_libro (ejemplo L2)' + (errs.length ? ': ' + errs.join('; ') : ''));
  if (errs.length) mal++;
}
{
  const base = { clips: [{ id: 'm1', pista: 'musica_sfx' }, { id: 'v1', pista: 'voz' }] }, con = a => ({ clips: base.clips.concat([Object.assign({ id: 'k1', pista: 'voz', tipo: 'canto' }, a)]) });
  [['canto con acompañamiento', con({ acompanamiento: 'm1' }), 0], ['canto sin acompañamiento', con({}), 1], ['canto acompañado por una voz', con({ acompanamiento: 'v1' }), 1]].forEach(([n, e, n_]) => { const ok = canto(e).length === n_; console.log((ok ? 'OK  ' : 'MAL ') + n + (n_ ? ' debe fallar' : ' pasa')); if (!ok) mal++; });
  // y en las clases ya migradas, por si alguna trae un canto
  require('fs').readdirSync(require('path').join(__dirname, '..', 'clases')).filter(x => !x.includes('.')).forEach(id => require('fs').readdirSync(require('path').join(__dirname, '..', 'clases', id, 'escenas')).forEach(f => canto(require('../clases/' + id + '/escenas/' + f)).forEach(x => { console.log('MAL ' + id + ' ' + f + ': ' + x); mal++; })));
}
process.exit(mal ? 1 : 0);
