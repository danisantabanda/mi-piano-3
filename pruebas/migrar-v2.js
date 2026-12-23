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
  console.log((ok ? 'OK  ' : 'MAL ') + id + ' · voces sin archivo: ' + sinVoz.length + (sinVoz.length ? ' (' + sinVoz.slice(0, 4).join(', ') + '…)' : ''));
  if (!ok) mal++;
}
process.exit(mal ? 1 : 0);
