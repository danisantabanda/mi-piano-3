/* Lectura continua · perfil: se recalcula siempre del historial. Necesita habilidades.js.
   intento = { fecha (ISO o ms), lc: { version, semilla, huella, params, porHabilidad, resumen } } */
(function (raiz) {
  const nodo = typeof module !== 'undefined' && module.exports;
  const lc = nodo ? require('./evaluar.js') : raiz.CONS.lc;

  /* umbrales (juicio, sin evidencia) */
  const U = { mediaVidaDias: 21, ventana: 10, minNotas: 12, minEjercicios: 3, consolidada: .85, debil: .72, repasoConsolidada: 7, repasoPracticando: 14 };
  const DIA = 86400000;
  const ms = f => typeof f === 'number' ? f : Date.parse(f) || 0;

  function registro(ej, ev) {
    return {
      version: ej.version, semilla: ej.semilla, huella: lc.huella ? lc.huella(ej) : null,
      params: ej.params || {}, porHabilidad: ev.porHabilidad, resumen: ev.resumen
    };
  }
  /* intentos con lc, en orden de fecha; los no tocados no cuentan */
  const validos = intentos => (intentos || []).filter(x => x && x.lc && x.lc.resumen && x.lc.resumen.tocado !== false && x.lc.resumen.notas + (x.lc.resumen.extras || 0) > 0)
    .map((x, i) => [x, i]).sort((a, b) => ms(a[0].fecha) - ms(b[0].fecha) || a[1] - b[1]).map(x => x[0]);

  function desde(intentos, ahora) {
    const t = ahora === undefined ? Date.now() : ms(ahora), lista = validos(intentos), vistos = {};
    lista.forEach(x => Object.entries(x.lc.porHabilidad || {}).forEach(([id, v]) => {
      if (lc.habilidad(id)) (vistos[id] || (vistos[id] = [])).push({ t: ms(x.fecha), semilla: x.lc.semilla, v });
    }));
    const habilidades = {};
    Object.entries(vistos).forEach(([id, todo]) => {
      const l = todo.slice(-U.ventana), ultima = l[l.length - 1].t;
      let peso = 0, logro = 0, notas = 0;
      l.forEach(e => {
        // el decaimiento se mide contra la última vez: el tiempo sin ver no empeora la nota, pide repaso
        const w = Math.pow(.5, (ultima - e.t) / DIA / U.mediaVidaDias);
        peso += w * e.v.total; logro += w * Math.max(0, e.v.bien - .5 * e.v.tarde); notas += e.v.total;
      });
      const dias = Math.max(0, (t - ultima) / DIA);
      const evidencia = peso * Math.pow(.5, dias / U.mediaVidaDias);
      const ejercicios = new Set(l.map(e => e.semilla)).size, precision = peso ? logro / peso : 0;
      const bastante = notas >= U.minNotas && ejercicios >= U.minEjercicios;
      // firme de verdad pide dos días distintos; lo de una sola sentada todavía es práctica
      const dosDias = new Set(todo.map(e => new Date(e.t).toDateString())).size >= 2;
      let estado = ejercicios < 2 ? 'nueva' : 'practicando';
      if (bastante && dosDias && precision >= U.consolidada) estado = dias >= U.repasoConsolidada ? 'por-repasar' : 'consolidada';
      else if (ejercicios >= 2 && dias >= U.repasoPracticando) estado = 'por-repasar';
      habilidades[id] = { notas, ejercicios, precision, evidencia, dias, ultima, estado, debil: bastante && precision < U.debil };
    });
    return { habilidades, intentos: lista.length, ultima: lista.length ? ms(lista[lista.length - 1].fecha) : null };
  }

  lc.perfil = { desde, registro, validos, ms, U };
  if (nodo) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
