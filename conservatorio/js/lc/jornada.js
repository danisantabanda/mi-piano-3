/* Lectura continua · la jornada: todo lo leído en un día, en datos medidos, para el reporte del final. Puro.
   lc.jornada(intentos, dia) -> null si ese día no hubo lectura, o
   { dia, hojas: [{ n, id, parte, pulso, completo }], notas, aciertos, minutos, total,
     salio: [frase], costo: [frase], compas: { id, hoja, c, n, bien, total } | null, mejor: { id, hoja } | null }
   dia: 'AAAA-MM-DD' en hora local. Sin dato que lo respalde, la frase no sale: nunca relleno. */
(function (raiz) {
  const nodo = typeof module !== 'undefined' && module.exports;
  const lc = nodo ? require('./resumen.js') : raiz.CONS.lc;

  /* umbrales (juicio, sin evidencia) */
  const U = { habilidad: 8, firme: .9, sesgoMs: 45, sesgoHojas: 4, mejor: .6, compasMal: 2 };
  const local = f => { const d = new Date(lc.perfil.ms(f)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const may = t => t[0].toUpperCase() + t.slice(1);
  const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
  const parte = x => { const r = x.lc.resumen, sobran = Math.max(0, (r.extras || 0) - (r.notas - r.aciertos)); return r.notas ? r.aciertos / (r.notas + .5 * sobran) : 0; };

  function jornada(intentos, dia) {
    const todos = lc.perfil.validos(intentos), del = todos.filter(x => local(x.fecha) === dia);
    if (!del.length) return null;
    const antes = todos.filter(x => local(x.fecha) < dia), n = del.length;
    const hojas = del.map((x, i) => ({ n: i + 1, id: x.id, parte: parte(x), pulso: x.lc.resumen.completo && !x.lc.resumen.paradas, completo: x.lc.resumen.completo }));
    const suma = f => del.reduce((s, x) => s + (f(x) || 0), 0);
    // al final de la última hoja solo se conoce la fecha: a cada sentada se le suma el minuto de la primera
    const minutos = lc.sentadas(del).reduce((s, g) => s + Math.max(1, Math.round((g.fin - g.ini) / 60000) + 1), 0);

    const hab = {};
    del.forEach(x => Object.entries(x.lc.porHabilidad || {}).forEach(([id, v]) => { if (!lc.habilidad(id)) return; const h = hab[id] || (hab[id] = { bien: 0, total: 0, tarde: 0 }); h.bien += v.bien; h.total += v.total; h.tarde += v.tarde || 0; }));
    const cuenta = id => may(lc.decirHabilidad(id)) + ': ' + hab[id].bien + '\u00a0de\u00a0' + hab[id].total + '.';
    const foco = lc.focoDe(hab);

    const salio = [], costo = [];
    const firmes = hojas.filter(h => h.pulso).length;
    if (firmes === n) salio.push(n === 1 ? 'El pulso no se detuvo.' : 'El pulso no se detuvo en ninguna hoja.');
    else if (firmes >= n / 2) salio.push('El pulso no se detuvo en ' + firmes + ' de ' + n + ' hojas.');
    // lo nuevo se dice solo si ya había con qué comparar
    const ya = new Set(antes.flatMap(x => Object.keys(x.lc.porHabilidad || {}).map(id => id.split('@')[0])));
    const nuevas = ya.size ? [...new Set(Object.keys(hab).map(id => id.split('@')[0]))].filter(id => !ya.has(id) && id !== 'rit.basico') : [];
    const mejores = Object.keys(hab).filter(id => id !== foco && !/^rit\.basico/.test(id) && hab[id].total >= U.habilidad && hab[id].bien / hab[id].total >= U.firme)
      .sort((a, b) => hab[b].bien / hab[b].total - hab[a].bien / hab[a].total || hab[b].total - hab[a].total);
    if (mejores.length) salio.push(cuenta(mejores[0]));
    if (nuevas.length) salio.push('Por primera vez leíste ' + lista(nuevas.slice(0, 2).map(id => lc.decirHabilidad(id))) + '.');

    if (foco) costo.push(cuenta(foco));
    const paradas = suma(x => x.lc.resumen.paradas), con = del.filter(x => x.lc.resumen.paradas).length;
    if (paradas) costo.push('El pulso se detuvo ' + (paradas === 1 ? 'una vez.' : paradas + ' veces, en ' + (con === 1 ? 'una hoja.' : con + ' hojas.')));
    const sesgos = del.filter(x => typeof x.lc.resumen.sesgoMs === 'number');
    if (sesgos.length >= U.sesgoHojas) {
      const peso = sesgos.reduce((s, x) => s + x.lc.resumen.aciertos, 0), ms = sesgos.reduce((s, x) => s + x.lc.resumen.sesgoMs * x.lc.resumen.aciertos, 0) / (peso || 1);
      const lado = sesgos.filter(x => Math.sign(x.lc.resumen.sesgoMs) === Math.sign(ms)).length / sesgos.length;
      if (Math.abs(ms) >= U.sesgoMs && lado >= .7) costo.push(ms < 0 ? 'Entras un poco antes del pulso, casi siempre.' : 'Entras un poco después del pulso, casi siempre.');
    }

    // el compás para volver a mirar: donde más notas se fueron
    let compas = null, peor = 0;
    del.forEach((x, i) => { if (x.ejercicio) (x.porCompas || []).forEach((c, k) => { const v = c.mal + .4 * (c.ritmoMal || 0); if (c.mal >= U.compasMal && v >= peor) { peor = v; compas = { id: x.id, hoja: i + 1, c: k, n: c.n, bien: c.bien, mal: c.mal }; } }); });
    // la mejor, para oírla: completa, y entre iguales la que tiene más notas
    const buenas = del.map((x, i) => ({ x, i, p: parte(x) })).filter(o => o.p >= U.mejor && o.x.lc.resumen.completo && (o.x.midi || []).length && o.x.ejercicio)
      .sort((a, b) => b.p - a.p || (a.x.lc.resumen.paradas || 0) - (b.x.lc.resumen.paradas || 0) || b.x.lc.resumen.notas - a.x.lc.resumen.notas || b.i - a.i);
    return {
      dia, hojas, notas: suma(x => x.lc.resumen.notas), aciertos: suma(x => x.lc.resumen.aciertos), minutos, total: antes.length + n, desde: todos[0].fecha,
      salio: salio.slice(0, 3), costo: costo.slice(0, 3), compas, mejor: buenas.length ? { id: buenas[0].x.id, hoja: buenas[0].i + 1 } : null
    };
  }
  Object.assign(lc, { jornada, diaLocal: local });
  if (nodo) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
