/* Lectura continua · qué pasó en una sentada, en datos medidos. Puro. Sin dato: null, nunca relleno.
   lc.resumen(intentos)         -> última sentada: {hojas, minutos, sostuvo, sigue, firmes:[], creciendo:[], cuando, texto}
   lc.resumen(intentos, sesion) -> esa sentada:    {hojas, minutos, sostuvo, sigue, texto} */
(function (raiz) {
  const nodo = typeof module !== 'undefined' && module.exports;
  const lc = nodo ? require('./perfil.js') : raiz.CONS.lc;
  const DIA = 86400000;
  /* id de sentada; lo anterior a que se guardara se agrupa por cercanía de 20 minutos */
  function sentadas(lista) {
    const fuera = []; let previa = null;
    lista.forEach(x => {
      const t = lc.perfil.ms(x.fecha), id = x.sentada || (previa && !previa.propia && t - previa.fin < 20 * 60000 ? previa.id : x.fecha);
      if (!previa || previa.id !== id) fuera.push(previa = { id, propia: !!x.sentada, hojas: [], ini: t, fin: t });
      previa.hojas.push(x); previa.fin = t;
    });
    return fuera;
  }
  function cuando(t, ahora) {
    const dia = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); }, n = Math.round((dia(ahora) - dia(t)) / DIA);
    return n <= 0 ? 'Hoy' : n === 1 ? 'Ayer' : 'Hace ' + n + ' días';
  }
  function resumen(intentos, sesion, ahora) {
    const t = ahora === undefined ? Date.now() : lc.perfil.ms(ahora);
    const lista = lc.perfil.validos(intentos), todas = sentadas(lista);
    const s = sesion ? todas.find(x => x.id === sesion) : todas[todas.length - 1];
    const vacio = { hojas: 0, minutos: 0, sostuvo: null, sigue: null, texto: '' };
    if (!s) return sesion ? vacio : Object.assign(vacio, { firmes: [], creciendo: [], cuando: null });
    const n = s.hojas.length, sin = s.hojas.filter(x => x.lc.resumen.completo && !x.lc.resumen.paradas).length;
    const sostuvo = n < 2 || sin < n / 2 ? null : sin === n ? 'el pulso en todas las hojas' : 'el pulso en ' + sin + ' de ' + n + ' hojas';
    // lo que sigue: lo que más costó en esa sentada
    const suma = {};
    s.hojas.forEach(x => Object.entries(x.lc.porHabilidad || {}).forEach(([id, v]) => { const h = suma[id] || (suma[id] = { bien: 0, total: 0, tarde: 0 }); h.bien += v.bien; h.total += v.total; h.tarde += v.tarde || 0; }));
    const foco = lc.focoDe(suma), sigue = foco ? lc.decirHabilidad(foco) : null;
    const r = { hojas: n, minutos: Math.max(1, Math.round((s.fin - s.ini) / 60000) + 1), sostuvo, sigue };
    r.texto = cuando(s.fin, t) + ', ' + n + (n === 1 ? ' hoja.' : ' hojas.') + (sigue ? ' Hoy sigue: ' + sigue + '.' : '');
    if (!sesion) {
      const p = lc.perfil.desde(intentos, t);
      const nombres = f => [...new Set(Object.entries(p.habilidades).filter(([, h]) => f(h)).sort((a, b) => b[1].notas - a[1].notas).map(([id]) => lc.decirHabilidad(id)))];
      r.firmes = nombres(h => h.estado === 'consolidada'); r.creciendo = nombres(h => h.estado === 'practicando' && !h.debil); r.cuando = cuando(s.fin, t);
    }
    return r;
  }
  Object.assign(lc, { resumen, sentadas });
  if (nodo) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
