/* Lectura continua · evaluación de un intento. Necesita nucleo.js y habilidades.js.
   res = lo que entrega CONS.motor.aTempo más: notas [{q (negras), midi, mano, dt|null}], extras [{q, midi}], tolerancia (ms).
   El comentario solo dice cosas que salen de esos datos. */
(function (raiz) {
  const nodo = typeof module !== 'undefined' && module.exports;
  const lc = nodo ? require('./habilidades.js') : raiz.CONS.lc;

  /* umbrales (juicio, sin evidencia) */
  const U = { toleranciaMs: 150, dificilNotas: .7, dificilRitmo: .6, dificilParadas: 2, pulsoFirme: .85, muyBien: .9 };
  const ORDINAL = ['primer', 'segundo', 'tercer', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo'];
  const PRIORIDAD = ['int.', 'rit.', 'man.', 'arm.', 'poli.', 'alt.', 'pos.', 'patron.', 'fa.', 'sol.'];
  const clave = (q, midi) => Math.round(q * lc.Q) + ':' + midi;

  /* la habilidad que más falló en este intento, o null. La usan el comentario y elegir(), para cumplir lo que se dijo. */
  function focoDe(porHabilidad) {
    const todas = Object.entries(porHabilidad || {});
    if (!todas.length) return null;
    const mal = ([, v]) => (v.total - v.bien + .5 * v.tarde) / v.total;
    const media = todas.reduce((s, x) => s + mal(x) * x[1].total, 0) / todas.reduce((s, x) => s + x[1].total, 0);
    const prio = id => PRIORIDAD.findIndex(p => id.startsWith(p));
    const c = todas.filter(x => x[1].total >= 3 && x[1].total - x[1].bien + x[1].tarde >= 2 && mal(x) >= .34 && mal(x) >= media + .1)
      .sort((a, b) => mal(b) - mal(a) || prio(a[0]) - prio(b[0]) || a[1].total - b[1].total);
    return c.length ? c[0][0] : null;
  }

  function evaluar(ej, res) {
    const tol = res.tolerancia || U.toleranciaMs;
    const sonado = new Map();
    // por mano, por si las dos tocan la misma tecla a la vez; el motor puede entregarlas fundidas en una
    (res.notas || []).forEach(n => { sonado.set(clave(n.q, n.midi), n); sonado.set(clave(n.q, n.midi) + n.mano, n); });
    const rasgos = lc.rasgos(ej);
    const juzgadas = [];
    lc.notasDe(ej).forEach((n, i) => {
      const k = clave(n.q / lc.Q, n.midi), r = sonado.get(k + n.mano) || sonado.get(k);
      if (r) juzgadas.push({ q: n.q, c: n.c, mano: n.mano, dt: r.dt === undefined ? null : r.dt, ids: rasgos[i] });
    });
    // si se abandonó, el silencio del final no dice nada de sus habilidades
    if (res.completo === false) {
      let ultimo = -1;
      juzgadas.forEach(n => { if (n.dt !== null) ultimo = Math.max(ultimo, n.q); });
      (res.extras || []).forEach(x => { ultimo = Math.max(ultimo, x.q * lc.Q); });
      for (let i = juzgadas.length - 1; i >= 0; i--) if (juzgadas[i].q > ultimo) juzgadas.splice(i, 1);
    }
    const extras = res.extras || [];
    const aciertos = juzgadas.filter(n => n.dt !== null);

    if (!aciertos.length && !extras.length) {
      return {
        porHabilidad: {}, dificil: false,
        resumen: { notas: 0, aciertos: 0, ritmo: 0, extras: 0, paradas: 0, recuperaciones: 0, completo: false, sesgoMs: null, tocado: false },
        comentario: { texto: 'No tocaste ninguna nota; este ejercicio no cuenta.', claves: ['sin-notas'] }
      };
    }

    const porHabilidad = {};
    juzgadas.forEach(n => n.ids.forEach(id => {
      const h = porHabilidad[id] || (porHabilidad[id] = { bien: 0, total: 0, tarde: 0 });
      h.total++;
      if (n.dt !== null) { h.bien++; if (Math.abs(n.dt) > tol) h.tarde++; }
    }));

    const aTiempo = aciertos.filter(n => Math.abs(n.dt) <= tol).length;
    const largo = lc.largoCompas(ej.compas);
    // errores: ataques con alguna nota perdida y notas de más
    const ataques = [...new Set(juzgadas.map(n => n.q))].sort((a, b) => a - b).map(q => {
      const l = juzgadas.filter(n => n.q === q);
      return { q, mal: l.some(n => n.dt === null), bienATiempo: l.every(n => n.dt !== null && Math.abs(n.dt) <= tol) };
    });
    const errores = new Set();
    ataques.forEach((a, i) => { if (a.mal) errores.add(i); });
    extras.forEach(x => {
      let mejor = -1;
      ataques.forEach((a, i) => { if (mejor < 0 || Math.abs(a.q - x.q * lc.Q) < Math.abs(ataques[mejor].q - x.q * lc.Q)) mejor = i; });
      if (mejor >= 0) errores.add(mejor);
    });
    let recuperaciones = 0, recuperables = 0;
    errores.forEach(i => { if (i + 1 < ataques.length && !errores.has(i + 1)) { recuperables++; if (ataques[i + 1].bienATiempo) recuperaciones++; } });

    const paradas = res.paradas || 0, completo = res.completo !== false;
    const media = aciertos.length ? Math.round(aciertos.reduce((s, n) => s + n.dt, 0) / aciertos.length) : null;
    const resumen = { notas: juzgadas.length, aciertos: aciertos.length, ritmo: aTiempo, extras: extras.length, paradas, recuperaciones, completo, sesgoMs: media, sostuvo: res.sostuvo === undefined ? null : res.sostuvo, tocado: true };

    // una nota cambiada es una sola falta: solo pesan aparte las que sobran de verdad
    const sobran = Math.max(0, extras.length - (juzgadas.length - aciertos.length));
    const pNotas = juzgadas.length ? aciertos.length / (juzgadas.length + .5 * sobran) : 0;
    const pRitmo = aciertos.length ? aTiempo / aciertos.length : 0;
    const dificil = !completo || pNotas < U.dificilNotas || pRitmo < U.dificilRitmo || paradas >= U.dificilParadas;

    /* comentario */
    const claves = [], frases = [];
    const decir = (k, t) => { claves.push(k); frases.push(t); };
    const limpio = completo && !paradas && !extras.length && aciertos.length === juzgadas.length && aTiempo === aciertos.length;
    const firme = completo && !paradas && pRitmo >= U.pulsoFirme && juzgadas.length && aciertos.length / juzgadas.length >= .6;
    const bien = completo && !paradas && pNotas >= U.muyBien && pRitmo >= U.pulsoFirme;

    if (limpio) decir('limpio', 'Todas las notas, y a tiempo.');
    else {
      if (bien) claves.push('muy-bien');
      const antes = bien ? 'Muy bien: ' : '';
      const capital = t => antes ? antes + t : t[0].toUpperCase() + t.slice(1);
      if (firme && errores.size && recuperables && recuperaciones === recuperables) {
        decir('pulso-tras-error', capital(extras.length ? 'conservaste el ritmo incluso cuando apareció una nota incorrecta.' : 'conservaste el ritmo incluso cuando se te escapó una nota.'));
      } else if (firme) decir('pulso-firme', capital('conservaste el pulso.'));
      else if (bien) frases.push('Muy bien.');
      else if (res.desfases && res.desfases.length && paradas === res.desfases.length) {
        const x = res.desfases[0], c = Math.floor(x.q * lc.Q / largo), cuanto = Math.abs(x.tiempos);
        decir('corrio', (x.tiempos > 0 ? 'Te atrasaste ' : 'Te adelantaste ') + (cuanto < .75 ? 'medio tiempo' : cuanto < 1.5 ? 'un tiempo' : 'varios tiempos') +
          ' en el ' + (ORDINAL[c] ? ORDINAL[c] + ' compás' : 'compás ' + (c + 1)) + ' y seguiste.');
      }
      else if (paradas) decir('paradas', paradas === 1 ? 'El pulso se detuvo una vez.' : 'El pulso se detuvo ' + paradas + ' veces.');
      else if (!completo) decir('incompleto', 'Te detuviste antes del final.');

      // lo que más importa trabajar
      const foco = focoDe(porHabilidad);
      const porCompas = {};
      const sumar = c => { porCompas[c] = (porCompas[c] || 0) + 1; };
      juzgadas.forEach(n => { if (n.dt === null) sumar(n.c); });
      const demas = {};
      extras.forEach(x => { const c = Math.min(ej.compases - 1, Math.floor(x.q * lc.Q / largo)); demas[c] = (demas[c] || 0) + 1; });
      // una nota cambiada (falta una y sobra otra) es un solo error
      Object.entries(demas).forEach(([c, v]) => { porCompas[c] = Math.max(porCompas[c] || 0, v); });
      const totalMal = Object.values(porCompas).reduce((s, v) => s + v, 0);
      const peor = Object.keys(porCompas).sort((a, b) => porCompas[b] - porCompas[a])[0];
      const tarde = aciertos.filter(n => n.dt > tol * .7).length, pronto = aciertos.filter(n => n.dt < -tol * .7).length;
      const falta = m => { const l = juzgadas.filter(n => n.mano === m); return l.length ? l.filter(n => n.dt === null).length / l.length : null; };
      const d = falta('d'), iz = falta('i');

      // si ya se venía trabajando eso, no se promete otra vez: se dice lo que pasó
      if (foco) decir('foco:' + foco, (ej.params && ej.params.foco === foco ? 'Se te resistieron ' : 'Vamos a trabajar un poco más ') + lc.decirHabilidad(foco) + '.');
      else if (peor !== undefined && porCompas[peor] >= 2 && porCompas[peor] >= totalMal / 2 && ej.compases > 1) {
        decir('compas:' + (+peor + 1), 'Tuviste dificultades en el ' + (ORDINAL[peor] ? ORDINAL[peor] + ' compás' : 'compás ' + (+peor + 1)) + '.');
      } else if (d !== null && iz !== null && Math.abs(d - iz) > .2) {
        decir(iz > d ? 'mano:i' : 'mano:d', iz > d ? 'La izquierda se perdió más que la derecha.' : 'La derecha se perdió más que la izquierda.');
      } else if (aciertos.length >= 3 && tarde / aciertos.length >= .6) decir('tarde', 'Tendiste a llegar tarde.');
      else if (aciertos.length >= 3 && pronto / aciertos.length >= .6) decir('temprano', 'Tendiste a adelantarte.');
      const destiempo = aciertos.length - aTiempo;
      if (frases.length < 2 && !claves.some(k => /^(foco|compas|mano|tarde|temprano)/.test(k)) && pRitmo < U.pulsoFirme && destiempo >= 2) {
        decir('a-destiempo', destiempo + ' notas sonaron fuera de tiempo.');
      }
      if (!frases.length || (!foco && frases.length < 2 && !bien && juzgadas.length > aciertos.length)) {
        decir('notas', 'Acertaste ' + aciertos.length + ' de ' + juzgadas.length + ' notas.');
      }
    }
    return { porHabilidad, resumen, comentario: { texto: frases.slice(0, 2).join(' '), claves }, dificil };
  }

  Object.assign(lc, { evaluar, focoDe, UMBRALES_EVALUAR: U });
  if (nodo) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
