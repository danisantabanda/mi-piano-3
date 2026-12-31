/* El reporte de la jornada de lectura: cada hoja leída es una estrella. Los datos salen de CONS.lc.jornada. Diseño manda aquí.
   CONS.reporte.armar({ dia, teclas }) -> { caja, oir(), callar() } o null si ese día no hubo lectura.
   teclas: [[nombre de la nota, texto, al tocar]] · La mejor hoja se oye tal como él la tocó. */
CONS.reporte = (function () {
  const h = CONS.h, NS = 'http://www.w3.org/2000/svg';
  const s = (t, a, ...hijos) => { const e = document.createElementNS(NS, t); Object.entries(a || {}).forEach(([k, v]) => e.setAttribute(k, v)); e.append(...hijos); return e; };
  const W = 1000, H = 300;

  function cielo(J) {
    const n = J.hojas.length, izq = n > 1 ? 160 : 0; // a la izquierda van los letreros de las dos líneas
    const paso = Math.min(150, (W - izq - 40) / Math.max(1, n - 1)), x0 = izq + (W - izq - paso * (n - 1)) / 2;
    const r = Math.max(3.4, Math.min(8, paso * .16));
    // de la mitad de las notas hacia arriba; menos de la mitad se queda en el borde de abajo
    const p = J.hojas.map((x, i) => ({ x: x0 + i * paso, y: 262 - 214 * Math.max(0, (x.parte - .5) / .5), d: x }));
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 're-cielo', role: 'img', 'aria-label': n + (n === 1 ? ' hoja leída' : ' hojas leídas') });
    svg.append(s('radialGradient', { id: 're-luz' }, s('stop', { offset: '0', 'stop-color': '#ffe2a0', 'stop-opacity': '.6' }), s('stop', { offset: '.45', 'stop-color': '#ffd682', 'stop-opacity': '.16' }), s('stop', { offset: '1', 'stop-color': '#ffd682', 'stop-opacity': '0' })));
    if (n > 1) svg.append(s('line', { class: 're-nivel', x1: 0, x2: W, y1: 48, y2: 48 }), s('text', { class: 're-marca', x: 0, y: 38 }, 'todas las notas'),
      s('line', { class: 're-nivel', x1: 0, x2: W, y1: 262, y2: 262 }), s('text', { class: 're-marca', x: 0, y: 284 }, 'la mitad o menos'));
    const orden = i => 'animation-delay:' + (.5 + 1.8 * i / Math.max(6, n)).toFixed(2) + 's';
    p.slice(1).forEach((b, i) => svg.append(s('line', { class: 're-hilo', x1: p[i].x, y1: p[i].y, x2: b.x, y2: b.y, style: orden(i + 1) })));
    p.forEach((o, i) => {
      const g = s('g', { class: 're-estrella' + (o.d.pulso ? ' firme' : ''), 'data-hoja': o.d.n, style: orden(i) });
      if (o.d.pulso) g.append(s('circle', { class: 're-halo', cx: o.x, cy: o.y, r: r * 4.2 }), s('path', { d: `M${o.x} ${o.y - r * 2.1}Q${o.x} ${o.y} ${o.x + r * 2.1} ${o.y}Q${o.x} ${o.y} ${o.x} ${o.y + r * 2.1}Q${o.x} ${o.y} ${o.x - r * 2.1} ${o.y}Q${o.x} ${o.y} ${o.x} ${o.y - r * 2.1}Z` }), s('circle', { cx: o.x, cy: o.y, r: r * .72 }));
      else g.append(s('circle', { cx: o.x, cy: o.y, r: r * .55 }));
      if (J.mejor && J.mejor.hoja === o.d.n && n > 1) g.append(s('text', { class: 're-mejor', x: o.x, y: o.y - r * 2.1 - 13, 'text-anchor': o.x > W - 60 ? 'end' : o.x < 60 ? 'start' : 'middle' }, 'la mejor'));
      svg.append(g);
    });
    return svg;
  }

  async function armar({ dia, teclas = [] }) {
    const intentos = await CONS.bd.todos('intentos'), J = CONS.lc.jornada(intentos, dia);
    if (!J) return null;
    const de = id => intentos.find(i => i.id === id), n = J.hojas.length, hoy = dia === CONS.hoy();
    const papel = h('div', { class: 're-papel' }), pieza = h('figure', { class: 're-pieza' }, papel, h('figcaption', {}));
    let pone = 0;
    /* la hoja o el compás, tan grande como quepa en su papel */
    async function poner(ejercicio, compas, pie) {
      const mio = ++pone, uno = compas === null ? ejercicio : CONS.lecturaVistas.soloCompas(ejercicio, compas);
      const caja = { ancho: papel.clientWidth - 24, alto: papel.clientHeight - 14 };
      const modelo = await CONS.partitura.abrir(CONS.lc.aXML(uno), 900, 80, false, { ancho: caja.ancho, alto: caja.alto, pauta: caja.alto * .42 });
      if (mio !== pone) return;
      const hoja = h('div', { style: 'width:' + (modelo.anchoPx || caja.ancho) + 'px' });
      papel.replaceChildren(hoja); CONS.partitura.pintar(hoja, modelo);
      if (compas !== null) CONS.$$('g.mNum', hoja).forEach(e => e.remove());
      pieza.lastChild.textContent = pie;
    }
    const compas = async () => {
      if (!J.compas) { // nada pesado: ahí se ve la que mejor salió
        if (J.mejor) await poner(de(J.mejor.id).ejercicio, null, n === 1 ? 'La hoja que leíste.' : 'La mejor: hoja ' + J.mejor.hoja + '.'); else pieza.classList.add('vacia');
        return;
      }
      const c = J.compas;
      await poner(de(c.id).ejercicio, c.c, 'Para volver a mirar: hoja ' + c.hoja + ', compás ' + c.n + '.');
    };

    /* oír la mejor hoja como la tocó: las notas y los tiempos que quedaron guardados */
    let sonando = null;
    function callar() { if (!sonando) return; clearTimeout(sonando.t); CONS.audio.callar(); CONS.$$('.suena', caja).forEach(e => e.classList.remove('suena')); sonando = null; }
    async function oir() {
      if (!J.mejor) return;
      if (sonando) { callar(); await compas(); return; }
      const mio = sonando = { t: 0 }, x = de(J.mejor.id), ctx = CONS.audio.contexto();
      CONS.$$('[data-hoja="' + J.mejor.hoja + '"],[data-tecla=oir]', caja).forEach(e => e.classList.add('suena'));
      pieza.classList.remove('vacia');
      await Promise.all([CONS.audio.cargarPiano(), poner(x.ejercicio, null, 'Hoja ' + J.mejor.hoja + ', como la tocaste.')]);
      if (sonando !== mio) return;
      const cero = Math.min(...x.midi.map(m => m[1])), base = ctx.currentTime + .25, abiertas = new Map(); let fin = 0;
      x.midi.forEach(([nota, ms, vel]) => {
        const t = base + (ms - cero) / 1000; fin = Math.max(fin, t);
        if (abiertas.has(nota)) { abiertas.get(nota)(t); abiertas.delete(nota); }
        if (vel) abiertas.set(nota, CONS.audio.sonar(nota, vel, t));
      });
      abiertas.forEach(soltar => soltar(fin + .8));
      mio.t = setTimeout(() => { if (sonando === mio) { callar(); compas(); } }, (fin + 1.6 - ctx.currentTime) * 1000);
    }

    const columna = (titulo, frases) => frases.length ? h('section', {}, h('h3', {}, titulo), frases.map(f => h('p', {}, f))) : null;
    const todas = J.mejor ? [teclas[0], [teclas.length ? 'MI' : null, 'Oír la mejor', oir, 'oir'], ...teclas.slice(1)].filter(Boolean) : teclas;
    const caja = h('div', { class: 'reporte' },
      h('header', {}, h('p', { class: 're-dia' }, hoy ? 'Hoy' : CONS.fechaLarga(dia + 'T12:00')), h('h2', {}, 'Leíste ', h('b', {}, n), n === 1 ? ' hoja nueva' : ' hojas nuevas'),
        h('p', { class: 're-cuentas' }, J.aciertos + ' de ' + J.notas + ' notas, en ' + J.minutos + (J.minutos === 1 ? ' minuto.' : ' minutos.')),
        J.total > n ? h('p', { class: 're-total' }, 'Ya van ' + J.total + ' hojas.') : null),
      h('div', { class: 're-noche' }, cielo(J), n > 1 ? h('p', { class: 're-clave' }, 'Cada estrella es una hoja. Más alta, más notas acertadas. Las que brillan no pararon el pulso.') : null),
      h('footer', {}, columna('Lo que salió', J.salio), columna('Lo que costó', J.costo), pieza,
        todas.length ? h('div', { class: 're-teclas' }, todas.map(t => h('button', { class: 'at-tecla', 'data-tecla': t[3] || null, onclick: t[2] }, h('span', {}, t[1]), t[0] ? h('b', {}, t[0]) : null))) : null));
    return { caja, oir, callar, listo: compas };
  }
  return { armar };
})();

/* el mismo reporte, para volver a verlo otro día: #reporte/AAAA-MM-DD */
CONS.pantallas.reporte = async function (raiz, dia) {
  const R = await CONS.reporte.armar({ dia: dia || CONS.hoy(), teclas: [] });
  if (!R) { raiz.append(CONS.h('p', { class: 'vacio' }, 'Ese día no hay lectura guardada.')); return; }
  raiz.append(R.caja); R.caja.classList.add('suelto');
  R.caja.append(CONS.h('a', { class: 'boton re-volver', href: '#lectura' }, 'Volver a la lectura'));
  await R.listo();
  return () => R.callar();
};
