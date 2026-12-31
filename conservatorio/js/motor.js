/* Corrección: convierte la partitura en pasos, y corrige "a mi paso" o "a tempo". No sabe nada de pantallas. */
CONS.motor = (function () {
  const r = x => Math.round(x * 1000) / 1000;

  /* compases a tocar: con todo el rango se respetan las repeticiones; con un pedazo, cada compás una vez */
  function secuencia(modelo, a, b) {
    const todo = a === 0 && b === modelo.compases.length - 1;
    let lista = modelo.orden.filter(o => o.c >= a && o.c <= b);
    if (!todo) { const vistos = new Set(); lista = lista.filter(o => !vistos.has(o.c) && vistos.add(o.c)).sort((x, y) => x.c - y.c); }
    let q = 0; const seq = lista.map(o => { const s = { c: o.c, q, dur: o.dur, notas: o.notas }; q += o.dur; return s; });
    seq.total = q; return seq;
  }
  const pulsoDe = c => (c.unidad === 8 && c.cuenta > 3 && c.cuenta % 3 === 0) ? 1.5 : 4 / c.unidad;
  const toca = (mano, n) => mano === 'a' ? n.mano !== 'x' : n.mano === mano;

  /* notas de la mano elegida agrupadas por instante, y las que suenan aparte */
  function separar(seq, mano) {
    const mias = new Map(), otras = [];
    seq.forEach(m => m.notas.forEach(n => {
      const q = r(m.q + n.q), x = { q, dur: n.dur, midi: n.midi, mano: n.mano, ids: n.ids, c: m.c };
      if (!toca(mano, n)) { otras.push(x); return; }
      let g = mias.get(q); if (!g) mias.set(q, g = { q, c: m.c, notas: [] });
      const igual = g.notas.find(y => y.midi === x.midi);
      if (igual) igual.ids = igual.ids.concat(x.ids); else g.notas.push(x);
    }));
    return { grupos: [...mias.values()].sort((a, b) => a.q - b.q), otras: otras.sort((a, b) => a.q - b.q) };
  }

  const resumenVacio = seq => {
    const p = {}; seq.forEach(m => { p[m.c] = p[m.c] || { c: m.c, bien: 0, mal: 0, ritmoMal: 0 }; });
    return p;
  };
  function resumir(porCompas, extra) {
    const lista = Object.values(porCompas).sort((a, b) => a.c - b.c);
    return Object.assign({ bien: lista.reduce((s, x) => s + x.bien, 0), mal: lista.reduce((s, x) => s + x.mal, 0), porCompas: lista }, extra);
  }

  /* ---------- a mi paso: espera la nota (o el acorde) correcta ---------- */
  function aMiPaso({ seq, mano, bpm, sonarOtra, alAvanzar, alFallar, alTerminar }) {
    const { grupos, otras } = separar(seq, mano), porCompas = resumenVacio(seq);
    let i = 0, puestas = new Set(), anterior = null, paradas = 0, vivo = true, hecho = 0;
    const seg = q => q * 60 / bpm;
    function acompañar(desde, hasta) {
      if (!sonarOtra) return;
      const t = CONS.audio.contexto().currentTime;
      otras.filter(n => n.q >= desde - 1e-6 && n.q < hasta - 1e-6).forEach(n => CONS.audio.sonar(n.midi, 60, t + seg(n.q - desde), seg(n.dur)));
    }
    function presentar() {
      if (i >= grupos.length) return terminar(true);
      puestas = new Set(); alAvanzar(grupos[i], i);
    }
    function entrada(ev) {
      if (!vivo || i >= grupos.length) return;
      const g = grupos[i];
      if (ev.tipo === 'off') { puestas.delete(ev.midi); return; }
      if (!g.notas.some(n => n.midi === ev.midi)) { porCompas[g.c].mal++; alFallar(g, ev.midi); return; }
      puestas.add(ev.midi);
      if (!g.notas.every(n => puestas.has(n.midi))) return;
      porCompas[g.c].bien += g.notas.length; hecho++;
      if (anterior && ev.t - anterior.t > seg(g.q - anterior.q) * 1600 + 900) paradas++;
      anterior = { t: ev.t, q: g.q };
      i++;
      acompañar(g.q, i < grupos.length ? grupos[i].q : seq.total);
      presentar();
    }
    function terminar(completo) {
      if (!vivo) return; vivo = false; quitar();
      alTerminar(resumir(porCompas, { paradas, desvioMs: null, completo, grupos: hecho }));
    }
    const quitar = CONS.midi.escuchar(entrada);
    if (sonarOtra && grupos.length) acompañar(0, grupos[0].q);
    presentar();
    return { parar: () => terminar(false), cancelar() { vivo = false; quitar(); }, esperadas: () => (grupos[i] ? grupos[i].notas.map(n => n.midi) : []) };
  }

  /* ---------- a tempo: cuenta previa, metrónomo, compara altura y ritmo ---------- */
  function aTempo({ modelo, seq, mano, bpm, sonarOtra, metronomo, alContar, alGrupo, alCompas, alPulso, alTerminar }) {
    const { grupos, otras } = separar(seq, mano);
    const A = CONS.audio, ctx = A.contexto(), sq = 60 / bpm;
    const primero = modelo.compases[seq[0].c], pulso = pulsoDe(primero);
    const largo = primero.cuenta * 4 / primero.unidad, pulsosCompas = Math.round(largo / pulso);
    const anacrusa = seq[0].dur < largo - 1e-6 ? largo - seq[0].dur : 0;
    const previa = largo + anacrusa; // en negras
    // los tiempos se llevan con el reloj de la página: si el audio no avanza (salida tomada por otro programa), sigue igual, sin clic
    const suena = A.vivo(), ahora0 = suena ? ctx.currentTime : performance.now() / 1000;
    const t0audio = ahora0 + .25 + previa * sq; // instante de la primera nota
    const t0 = suena ? A.aPagina(t0audio) : t0audio * 1000;
    const retardo = suena ? (ctx.outputLatency || ctx.baseLatency || 0) * 1000 : 0;
    const enPagina = t => t0 - retardo + (t - t0audio) * 1000;
    const esperadas = [];
    grupos.forEach(g => g.notas.forEach(n => esperadas.push({ midi: n.midi, q: g.q, c: g.c, mano: n.mano, t: t0 + g.q * sq * 1000, dt: null })));
    const extras = [];
    const ventana = Math.max(180, Math.min(400, pulso * sq * 500));
    const tolerancia = Math.max(110, pulso * sq * 200);

    // agenda de sonidos y avisos
    const agenda = [], cuenta = Math.round(previa / pulso);
    for (let k = 0; k < cuenta; k++) {
      const t = t0audio - previa * sq + k * pulso * sq;
      agenda.push({ t, f: () => A.clic(t, k % pulsosCompas === 0), v: () => alContar(k % pulsosCompas + 1, cuenta - k) });
    }
    seq.forEach(m => {
      const comp = modelo.compases[m.c], p = pulsoDe(comp), full = comp.cuenta * 4 / comp.unidad;
      const falta = m.dur < full - 1e-6 && m === seq[0] ? full - m.dur : 0;
      agenda.push({ t: t0audio + m.q * sq, v: () => alCompas(m.c) });
      for (let q = falta ? (p - falta % p) % p : 0; q < m.dur - 1e-6; q += p) {
        const t = t0audio + (m.q + q) * sq, n = Math.round((q + falta) / p);
        agenda.push({ t, f: metronomo ? () => A.clic(t, n === 0) : null, v: () => alPulso(n, Math.round(full / p)) });
      }
    });
    grupos.forEach(g => agenda.push({ t: t0audio + g.q * sq, v: () => alGrupo(g) }));
    if (sonarOtra) otras.forEach(n => { const t = t0audio + n.q * sq; agenda.push({ t, f: () => A.sonar(n.midi, 60, t, n.dur * sq) }); });
    agenda.sort((a, b) => a.t - b.t);

    let vivo = true, k = 0; const timers = new Set();
    const finPagina = t0 + seq.total * sq * 1000 + ventana;
    const reloj = setInterval(() => {
      while (k < agenda.length && enPagina(agenda[k].t) < performance.now() + 150) {
        const e = agenda[k++];
        if (e.f && suena) e.f();
        if (e.v) { const id = setTimeout(() => { timers.delete(id); if (vivo) e.v(); }, Math.max(0, enPagina(e.t) - performance.now())); timers.add(id); }
      }
      if (performance.now() > finPagina) terminar(true);
    }, 20);

    const quitar = CONS.midi.escuchar(ev => {
      if (ev.tipo !== 'on' || !vivo || ev.t < t0 - ventana) return;
      let mejor = null;
      for (const e of esperadas) if (e.dt === null && e.midi === ev.midi && Math.abs(ev.t - e.t) <= ventana && (!mejor || Math.abs(ev.t - e.t) < Math.abs(ev.t - mejor.t))) mejor = e;
      if (mejor) mejor.dt = ev.t - mejor.t;
      else extras.push({ midi: ev.midi, t: ev.t });
    });

    function limpiar() { vivo = false; clearInterval(reloj); timers.forEach(clearTimeout); quitar(); A.callar(); }

    function terminar(completo) {
      if (!vivo) return;
      const ahora = performance.now();
      limpiar();
      const porCompas = resumenVacio(seq);
      const hasta = completo ? Infinity : ahora - ventana;
      const juzgadas = esperadas.filter(e => e.dt !== null || e.t < hasta);
      juzgadas.forEach(e => {
        const p = porCompas[e.c];
        if (e.dt === null) p.mal++; else { p.bien++; if (Math.abs(e.dt) > tolerancia) p.ritmoMal++; }
      });
      extras.forEach(x => {
        const q = Math.max(0, (x.t - t0) / (sq * 1000));
        const m = seq.find(s => q < s.q + s.dur) || seq[seq.length - 1];
        porCompas[m.c].mal++;
      });
      // parada: un tramo de un tiempo o más sin una sola nota, cuando había que tocar
      let paradas = 0, desde = null, contado = false;
      const limite = Math.min(completo ? seq.total : (ahora - t0) / (sq * 1000), seq.total);
      grupos.filter(g => g.q < limite).forEach((g, idx, lista) => {
        const t = t0 + g.q * sq * 1000;
        const tocado = esperadas.some(e => e.q === g.q && e.dt !== null) || extras.some(x => Math.abs(x.t - t) <= ventana);
        if (tocado) { desde = null; contado = false; return; }
        if (desde === null) desde = g.q;
        const siguiente = idx + 1 < lista.length ? lista[idx + 1].q : seq.total;
        if (!contado && siguiente - desde > pulso + 1e-6) { paradas++; contado = true; }
      });
      const dts = juzgadas.filter(e => e.dt !== null).map(e => e.dt);
      const porMano = {};
      juzgadas.forEach(e => { const h = porMano[e.mano] = porMano[e.mano] || { total: 0, mal: 0 }; h.total++; if (e.dt === null) h.mal++; });
      alTerminar(resumir(porCompas, {
        paradas, completo, porMano,
        notas: juzgadas.map(e => ({ q: e.q, midi: e.midi, mano: e.mano, dt: e.dt })),
        extras: extras.map(x => ({ q: (x.t - t0) / (sq * 1000), midi: x.midi })), tolerancia,
        desvioMs: dts.length ? Math.round(dts.reduce((s, d) => s + Math.abs(d), 0) / dts.length) : null,
        sesgoMs: dts.length ? Math.round(dts.reduce((s, d) => s + d, 0) / dts.length) : null,
        ritmoBien: dts.filter(d => Math.abs(d) <= tolerancia).length, ritmoTotal: dts.length
      }));
    }
    return { t0, parar: () => terminar(false), cancelar: limpiar, esperadas: () => esperadas.map(e => ({ midi: e.midi, t: e.t })) };
  }

  /* reproducir la referencia */
  function escuchar({ seq, mano, bpm, alGrupo, alTerminar }) {
    const A = CONS.audio, ctx = A.contexto(), sq = 60 / bpm, t0 = ctx.currentTime + .15;
    const { grupos } = separar(seq, mano);
    const timers = [];
    grupos.forEach(g => {
      g.notas.forEach(n => A.sonar(n.midi, 72, t0 + g.q * sq, n.dur * sq));
      timers.push(setTimeout(() => alGrupo(g), (g.q * sq + .15) * 1000));
    });
    timers.push(setTimeout(() => alTerminar(), (seq.total * sq + .4) * 1000));
    return { parar() { timers.forEach(clearTimeout); A.callar(); alTerminar(); }, cancelar() { timers.forEach(clearTimeout); A.callar(); } };
  }

  /* una frase honesta: qué salió y qué sigue pesado */
  function frase(res, modelo) {
    const nombre = c => modelo.compases[c].n;
    const total = res.bien + res.mal;
    if (!total) return 'No llegó ninguna nota.';
    const partes = [];
    if (res.desvioMs !== null) partes.push(res.paradas ? (res.paradas === 1 ? 'El pulso se detuvo una vez.' : 'El pulso se detuvo ' + res.paradas + ' veces.') : 'Sostuviste el pulso.');
    const pesados = res.porCompas.filter(x => peso(x) > 0).sort((a, b) => peso(b) - peso(a)).slice(0, 3).map(x => nombre(x.c));
    if (!res.mal) partes.push('Todas las notas en su sitio.');
    if (pesados.length) partes.push('Sigue pesado: ' + (pesados.length === 1 ? 'el compás ' : 'los compases ') + pesados.join(', ') + '.');
    if (res.porMano && res.porMano.d && res.porMano.i) {
      const d = res.porMano.d.mal / res.porMano.d.total, i = res.porMano.i.mal / res.porMano.i.total;
      if (i > d + .15) partes.push('La izquierda se perdió más que la derecha.');
      else if (d > i + .15) partes.push('La derecha se perdió más que la izquierda.');
    }
    if (res.sesgoMs !== undefined && res.sesgoMs !== null && Math.abs(res.sesgoMs) > 90) partes.push(res.sesgoMs > 0 ? 'Tiendes a llegar tarde.' : 'Tiendes a adelantarte.');
    if (!partes.length) partes.push('Llegaste al final.');
    return partes.join(' ');
  }
  /* 0 = bien; hasta 1 = muy pesado (para el velo dorado) */
  function peso(x) {
    const t = x.bien + x.mal; if (!t) return 0;
    const p = Math.min(1, x.mal / t + .5 * x.ritmoMal / t);
    return p < .12 ? 0 : p;
  }

  return { secuencia, separar, aMiPaso, aTempo, escuchar, frase, peso, pulsoDe };
})();
