/* Lectura continua · lo que se ve antes y alrededor de la sesión: la entrada y el camino de dos años. Diseño manda aquí.
   Los datos llegan de CONS.lc.resumen y CONS.lc.HORIZONTES; sin dato medido no se dice nada. */
CONS.lecturaVistas = (function () {
  const h = CONS.h;
  const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
  const cuando = iso => { const d = Math.round((new Date(CONS.hoy() + 'T12:00') - new Date(CONS.hoy(new Date(iso)) + 'T12:00')) / 864e5); return d <= 0 ? 'Hoy' : d === 1 ? 'Ayer' : 'Hace ' + d + ' días'; };

  /* la línea del camino: siete momentos, el primero es hoy */
  function camino(activo, alElegir) {
    return h('ol', { class: 'camino' }, CONS.lc.HORIZONTES.map((z, i) => h('li', {}, h('button', { 'aria-current': i === activo ? 'step' : null, onclick: () => alElegir(i) }, h('i', {}), z.cuando))));
  }

  /* aj: ajustes de la lectura · cambiar(clave, valor) · sentarse() · otroTeclado() */
  async function entrada(raiz, { aj, cambiar, sentarse, otroTeclado }) {
    const intentos = (await CONS.bd.todos('intentos')).filter(i => i.primeraVista || i.lc).sort((a, b) => a.fecha < b.fecha ? -1 : 1);
    const r = CONS.lc.resumen && intentos.length ? CONS.lc.resumen(intentos, null) : null;
    const ultimo = intentos[intentos.length - 1];
    const saludo = r && r.hojas ? cuando(ultimo.fecha) + ' leíste ' + r.hojas + (r.hojas === 1 ? ' hoja' : ' hojas') + '.' + (r.sigue ? ' Sigue: ' + r.sigue + '.' : '')
      : ultimo ? 'Tu próxima hoja te espera.' : 'Aparece una hoja nueva. La miras, la tocas sin parar, y llega la siguiente.';
    const elegir = (id, clave, opciones) => h('select', { id, onchange: e => cambiar(clave, typeof opciones[0][0] === 'number' ? Number(e.target.value) : e.target.value) },
      opciones.map(([v, t]) => h('option', { value: String(v), selected: String(v) === String(aj[clave]) }, t)));
    const mirar = [10, 15, 20, 30, 45, 60]; if (!mirar.includes(aj.segundos)) mirar.push(aj.segundos), mirar.sort((a, b) => a - b);
    const tempos = [40, 48, 56, 60, 66, 72, 80, 92]; if (aj.tempo && !tempos.includes(aj.tempo)) tempos.push(aj.tempo), tempos.sort((a, b) => a - b);
    const linea = (t, l) => l && l.length ? h('p', {}, h('b', {}, t), lista(l.slice(0, 3))) : null;
    const boton = h('button', { class: 'principal grande', id: 'sentarme-leer', onclick: () => empezar() }, 'Sentarme a leer');
    const caja = h('div', { id: 'lectura', class: 'cuarto' },
      h('div', { class: 'columna' },
        h('h1', {}, 'Lectura continua'),
        h('p', { class: 'le-saludo' }, saludo, r && r.hojas ? [' ', h('a', { class: 'le-reporte', href: '#reporte/' + CONS.lc.diaLocal(ultimo.fecha) }, 'Ver el reporte')] : null),
        h('div', { class: 'le-sentarse' }, boton, aj.extremos ? h('span', {}, 'o toca la tecla más aguda') : null),
        h('p', { class: 'le-ajustes' }, 'Miro la hoja ', elegir('segundos', 'segundos', mirar.map(n => [n, n + ' segundos'])),
          ' y toco ', elegir('tempo', 'tempo', [[0, 'al tempo de la hoja'], ...tempos.map(n => [n, 'a ♩ = ' + n])]),
          ', con ', elegir('manos', 'manos', [['', 'las manos que tocan hoy'], ['d', 'la derecha'], ['i', 'la izquierda'], ['alternas', 'una mano y luego la otra'], ['juntas', 'las dos juntas']]),
          ' y ', elegir('dedos', 'dedos', [['comienzo', 'los dedos escritos al comienzo'], ['siempre', 'los dedos escritos siempre'], ['nunca', 'sin dedos escritos']]), '.'),
        r && ((r.firmes || []).length || (r.creciendo || []).length) ? h('div', { class: 'le-voy' }, linea('Ya está firme', r.firmes), linea('Está creciendo', r.creciendo)) : null,
        h('div', { class: 'le-camino' }, h('h2', {}, 'Lo que vas a leer'), camino(0, i => { location.hash = 'horizontes/' + i; })),
        aj.extremos ? h('button', { class: 'fantasma chico', id: 'otro-teclado', onclick: e => { otroTeclado(); quitar(); e.target.remove(); const s = CONS.$('.le-sentarse span', caja); if (s) s.remove(); CONS.avisar('Al sentarte te pido otra vez las puntas del teclado.'); } }, 'Cambié de teclado') : null));
    raiz.append(caja);
    let ido = false;
    function empezar() { if (ido) return; ido = true; quitar(); caja.classList.add('acerca'); sentarse(); }
    // desde el piano, si el navegador ya deja sonar
    const quitar = CONS.midi.escuchar(ev => { if (ev.tipo === 'on' && aj.extremos && ev.midi === aj.extremos.aguda && navigator.userActivation.hasBeenActive) empezar(); });
    return quitar;
  }

  /* el camino: un momento a la vez, para verlo y oírlo */
  async function horizontes(raiz, id) {
    const Z = CONS.lc.HORIZONTES, M = CONS.motor; let i = Math.min(Z.length - 1, Math.max(0, Number(id) || 0)), sonando = null, vivo = true, turno = 0;
    const cuerpo = h('div', { class: 'ho-cuerpo' }), arriba = h('div', {});
    raiz.append(h('div', { id: 'horizontes', class: 'cuarto' }, h('div', { class: 'ho-cabeza' }, h('h1', {}, 'Lo que vas a leer'), h('a', { class: 'boton', href: '#lectura' }, 'Volver a la lectura')), arriba, cuerpo));
    const parar = () => { if (sonando) { sonando.tarea.cancelar(); sonando.boton.textContent = 'Oír'; sonando = null; } };
    async function ver(n) {
      parar(); i = n; const mio = ++turno, z = Z[i]; history.replaceState(null, '', '#horizontes/' + i);
      arriba.replaceChildren(camino(i, ver));
      cuerpo.replaceChildren(h('p', { class: 'ho-que' }, z.que));
      for (const ej of z.ejercicios) {
        const hoja = h('div', { class: 'papel' }), boton = h('button', {}, 'Oír');
        cuerpo.append(h('section', {}, h('div', { class: 'ho-titulo' }, h('h2', {}, ej.titulo || ''), h('span', {}, ej.caracter || ''), boton), hoja, ej.razon ? h('p', { class: 'ho-razon' }, ej.razon) : null));
        const modelo = await CONS.partitura.abrir(CONS.lc.aXML(ej), Math.min(1200, cuerpo.clientWidth), 62);
        if (!vivo || mio !== turno) return;
        CONS.partitura.pintar(hoja, modelo);
        boton.addEventListener('click', () => {
          const era = sonando && sonando.boton === boton; parar(); if (era) return;
          CONS.audio.contexto(); CONS.audio.cargarPiano(); boton.textContent = 'Parar';
          const tarea = M.escuchar({ seq: M.secuencia(modelo, 0, modelo.compases.length - 1), mano: 'a', bpm: (ej.tempo || 60) * CONS.lc.pulso(ej.compas) / CONS.lc.Q, alGrupo: () => { }, alTerminar: () => { boton.textContent = 'Oír'; sonando = null; } });
          sonando = { boton, tarea };
        });
      }
    }
    await ver(i);
    return () => { vivo = false; parar(); };
  }

  /* un solo compás de un ejercicio, con su clave: para la tarjeta de lección */
  function soloCompas(ej, c) {
    return Object.assign({}, ej, { compases: 1, voces: ej.voces.map(v => Object.assign({}, v, { compases: [v.compases[c].map(e => { const x = Object.assign({}, e); delete x.lig; delete x.fraseo; return x; })] })) });
  }
  async function unCompas(ej, c) {
    const modelo = await CONS.partitura.abrir(CONS.lc.aXML(soloCompas(ej, c)), 600, 80);
    return el => CONS.partitura.pintar(el, modelo);
  }
  return { entrada, horizontes, unCompas, soloCompas };
})();
