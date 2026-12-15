#!/usr/bin/env node
// Batería automática de una clase de la fábrica, antes de que la vea el revisor o Daniel.
// Uso: (cd web && python3 -m http.server 8765) y luego: node pruebas/clase-lote.js u01-l002 [VEL=15]
// Pasos: 1) validador (esquema, voces, hoja, reglas)  2) niño bueno de principio a fin (cierra con vela, 0 errores, 0 choques)
//        3) duración simulada 12–20 min  4) todos los momentos recorridos  5) todo ejercicio con ≥ 3 notas con voz (lo da el validador)
// Pendientes de la batería completa (diseño §2): aporreo, quieto/duda, cortar y retomar, frases únicas, dominio, peso. Salida: tabla + exit code.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { validar } = require('./validar-clase.js');
const ROOT = path.join(__dirname, '..'), id = process.argv[2], VEL = process.argv[3] || '15';
if (!id) { console.error('Uso: node pruebas/clase-lote.js u01-l002'); process.exit(2); }
const filas = []; const fila = (paso, ok, detalle) => { filas.push({ paso, ok, detalle }); console.log((ok ? 'OK    ' : 'FALLA ') + paso + (detalle ? ' · ' + detalle : '')); };

const v = validar(id); fila('1 validador', v.errs.length === 0, v.errs.length ? v.errs.join(' | ') : v.momentos + ' momentos, ' + v.voces + ' voces');
if (v.errs.length) { console.log('\nLa clase no pasa el validador: no se corre lo demás.'); process.exit(1); }
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'clase/datos', id + '.json'), 'utf8')), OUT = '/tmp/lote-' + id;
const r = spawnSync('node', [path.join(__dirname, 'clase-nino.js'), D.tipo, VEL, OUT], { encoding: 'utf8', timeout: 900000 });
let res = null; try { res = JSON.parse(fs.readFileSync(OUT + '/resumen.json', 'utf8')).find(x => x.escenario === D.tipo); } catch (e) { }
if (!res) { fila('2 niño bueno', false, 'no hubo resumen: ' + (r.stderr || r.stdout || '').slice(-300)); process.exit(1); }
fila('2 niño bueno cierra con vela', !!(res.llegoAlCierre && res.velaApagada), 'cierre ' + res.llegoAlCierre + ', vela ' + res.velaApagada);
fila('2b sin errores de consola', res.erroresConsola === 0, res.erroresConsola + ' errores');
fila('2c sin choques de encuadre', (res.choquesTotal || 0) === 0, (res.choquesTotal || 0) + ' choques');
const topes = D.topos || D.topes || { total_min: 20 }; const min = res.minutosSimulados;
fila('3 duración simulada 12–' + topes.total_min + ' min', min >= 12 && min <= topes.total_min, min + ' min');
const hechos = (res.momentos || []).length, decl = D.momentos.length;
fila('4 recorre todos los momentos', hechos >= decl, hechos + ' de ' + decl);
const ejs = res.ejercicios || [], malos = ejs.filter(e => / NO /.test(e));
fila('5 ejercicios del niño bueno resueltos', malos.length === 0, ejs.length + ' ejercicios' + (malos.length ? '; sin resolver: ' + malos.join(', ') : ''));
const bien = filas.every(f => f.ok); console.log('\n' + (bien ? 'LA CLASE PASA LA BATERÍA' : 'LA CLASE NO PASA') + ' · ' + id + ' · capturas en ' + OUT); process.exit(bien ? 0 : 1);
