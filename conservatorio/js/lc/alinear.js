/* Lectura continua · alinea lo tocado con lo escrito, para que correrse un tiempo no convierta todo lo que sigue en error.
   Prototipo del Cerebro. Necesita nucleo.js.
   esperadas [{q (negras), midi, dur (negras)}] · crudo [[midi, ms desde el primer pulso, vel (0 = suelta)]] · ms = milisegundos por negra */
(function (raiz) {
  const nodo = typeof module !== 'undefined' && module.exports;
  const lc = nodo ? require('./nucleo.js') : raiz.CONS.lc;

  function alinear(esperadas, crudo, ms) {
    const JUNTAS = 60, L = { falta: 1, sobra: 1, cambio: 1.1, salto: .9, lejos: .15 };
    const E = esperadas.map((n, i) => ({ ...n, i })).sort((a, b) => a.q - b.q || a.midi - b.midi);
    const T = [], abiertas = new Map();
    crudo.slice().sort((a, b) => a[1] - b[1]).forEach(([midi, t, vel]) => {
      if (vel > 0) { const n = { midi, t, fin: null }; T.push(n); abiertas.set(midi, n); }
      else if (abiertas.has(midi)) { abiertas.get(midi).fin = t; abiertas.delete(midi); }
    });
    // las que suenan juntas se ordenan de grave a agudo, como las escritas
    let g = 0; T.forEach((n, k) => { if (k && n.t - T[g].t > JUNTAS) g = k; n.g = T[g].t; });
    T.sort((a, b) => a.g - b.g || a.midi - b.midi);
    const N = E.length, M = T.length;
    const D = Array.from({ length: N + 1 }, () => Array.from({ length: M + 1 }, () => ({ c: Infinity, off: 0, de: null })));
    D[0][0].c = 0;
    const pone = (i, j, c, off, de) => { if (c < D[i][j].c - 1e-9) D[i][j] = { c, off, de }; };
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
      const a = D[i][j]; if (a.c === Infinity) continue;
      if (i < N) pone(i + 1, j, a.c + L.falta, a.off, 'f');
      if (j < M) pone(i, j + 1, a.c + L.sobra, a.off, 's');
      if (i < N && j < M) {
        const off = T[j].t / ms - E[i].q, mueve = Math.abs(off - a.off), igual = T[j].midi === E[i].midi;
        if (!igual && mueve > .6) continue; // una nota cambiada solo se reconoce si llegó donde tocaba
        const tiempo = L.salto * Math.min(1, mueve) + L.lejos * Math.min(4, Math.abs(off));
        // el pulso que lleva se corrige poco a poco; un salto grande lo mueve de una vez
        pone(i + 1, j + 1, a.c + (igual ? 0 : L.cambio) + tiempo, mueve > .5 ? off : a.off + .3 * (off - a.off), igual ? '=' : 'x');
      }
    }
    const notas = [], sobran = [];
    let i = N, j = M;
    while (i || j) {
      const d = D[i][j].de;
      if (d === 'f') { i--; notas.push({ ...E[i], estado: 'falta' }); }
      else if (d === 's') { j--; sobran.push({ midi: T[j].midi, t: T[j].t }); }
      else {
        i--; j--;
        notas.push({
          ...E[i], estado: d === '=' ? 'bien' : 'cambiada', toco: T[j].midi, off: T[j].t / ms - E[i].q,
          sostuvo: T[j].fin === null || !E[i].dur ? null : +((T[j].fin - T[j].t) / ms / E[i].dur).toFixed(2)
        });
      }
    }
    notas.reverse(); sobran.reverse();
    // dónde se corrió y siguió: tres notas seguidas con el mismo desfase nuevo
    const con = notas.filter(n => n.off !== undefined), med = l => l.slice().sort((a, b) => a - b)[l.length >> 1];
    const desfases = []; let base = 0;
    for (let k = 0; k + 3 <= con.length; k++) {
      const sig = con.slice(k, k + 3), m = med(sig.map(x => x.off));
      if (Math.abs(m - base) >= .4 && sig.every(x => Math.abs(x.off - m) < .3)) { desfases.push({ q: con[k].q, tiempos: +(m - base).toFixed(2) }); base = m; }
    }
    // el ritmo se juzga contra el pulso que llevaba
    con.forEach(n => {
      const corrido = desfases.filter(x => x.q <= n.q).reduce((s, x) => s + x.tiempos, 0);
      n.dtLocal = Math.round((n.off - corrido) * ms); delete n.off;
    });
    return { notas: notas.sort((a, b) => a.i - b.i), sobran, desfases };
  }

  /* rehace el resultado del motor con la alineación. res = lo de CONS.motor.aTempo · bpm = negras por minuto */
  function realinear(ej, res, midi, bpm) {
    const ms = 60000 / bpm, largo = lc.largoCompas(ej.compas), tol = res.tolerancia;
    const dur = new Map(lc.notasDe(ej).map(n => [n.q + ':' + n.midi, n.d / lc.Q]));
    const esperadas = res.notas.map(n => ({ q: n.q, midi: n.midi, mano: n.mano, dur: dur.get(Math.round(n.q * lc.Q) + ':' + n.midi) }));
    const a = alinear(esperadas, midi.filter(x => x[1] >= -400), ms);
    const compas = q => Math.max(0, Math.min(ej.compases - 1, Math.floor(q * lc.Q / largo + 1e-6)));
    const porCompas = res.porCompas.map(x => ({ c: x.c, bien: 0, mal: 0, ritmoMal: 0 }));
    const de = c => porCompas.find(x => x.c === c) || porCompas[porCompas.length - 1];
    const notas = [], extras = [], porMano = {}, dts = [], largas = [];
    a.notas.forEach(n => {
      const bien = n.estado === 'bien', p = de(compas(n.q)), h = porMano[n.mano] || (porMano[n.mano] = { total: 0, mal: 0 });
      h.total++;
      notas.push({ q: n.q, midi: n.midi, mano: n.mano, dt: bien ? n.dtLocal : null });
      if (bien) {
        p.bien++; dts.push(n.dtLocal); if (Math.abs(n.dtLocal) > tol) p.ritmoMal++;
        if (n.dur >= 2 && n.sostuvo !== null) largas.push(n.sostuvo);
      } else { p.mal++; h.mal++; }
      if (n.estado === 'cambiada') extras.push({ q: n.q, midi: n.toco });
    });
    a.sobran.forEach(x => { const q = Math.max(0, x.t / ms); extras.push({ q, midi: x.midi }); de(compas(q)).mal++; });
    const media = l => l.length ? Math.round(l.reduce((s, d) => s + d, 0) / l.length) : null;
    return Object.assign({}, res, {
      notas, extras, porCompas, porMano, desfases: a.desfases,
      // correrse es perder el pulso una vez, no media hoja mala
      paradas: Math.max(res.paradas || 0, a.desfases.length),
      bien: porCompas.reduce((s, x) => s + x.bien, 0), mal: porCompas.reduce((s, x) => s + x.mal, 0),
      desvioMs: media(dts.map(Math.abs)), sesgoMs: media(dts), ritmoBien: dts.filter(d => Math.abs(d) <= tol).length, ritmoTotal: dts.length,
      sostuvo: largas.length ? +(largas.reduce((s, x) => s + x, 0) / largas.length).toFixed(2) : null
    });
  }

  Object.assign(lc, { alinear, realinear });
  if (nodo) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
