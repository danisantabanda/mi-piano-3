/* Lectura a primera vista: 30 segundos para mirar, una sola pasada a tempo, sin parar. */
CONS.pantallas.lectura = async function (raiz) {
  const h = CONS.h, G = CONS.generador, M = CONS.motor;
  const aj = Object.assign({ peldano: 3, compases: 4, ocultar: true, tempo: 60, sonar: false }, await CONS.bd.ajuste('lectura', {}));
  let tarea = null, reloj = null, salio = false, ronda = 0;
  const caja = h('div', { id: 'lectura' }); raiz.append(caja);
  const guardar = () => CONS.bd.ponerAjuste('lectura', aj);
  const limpiar = () => { ronda++; clearInterval(reloj); if (tarea) { tarea.cancelar(); tarea = null; } CONS.audio.callar(); };

  function elegir() {
    limpiar(); caja.textContent = ''; caja.className = 'elegir';
    caja.append(
      h('h1', {}, 'A primera vista'),
      h('p', { class: 'suave' }, 'Treinta segundos para mirar y una sola pasada. Si se va una nota, sigue: el pulso no espera. Todo lo de aquí es ejercicio original, nuevo cada vez.'),
      h('ol', { id: 'escalera' }, ...G.PELDANOS.map((t, i) => h('li', {}, h('button', { class: aj.peldano === i + 1 ? 'activo' : '', 'data-peldano': i + 1, onclick: () => { aj.peldano = i + 1; guardar(); elegir(); } }, h('b', {}, 'E' + (i + 1)), h('span', {}, t))))),
      h('div', { class: 'fila' },
        h('label', {}, 'Largo ', h('select', { id: 'largo', disabled: aj.peldano === 8, onchange: e => { aj.compases = Number(e.target.value); guardar(); } }, ...[4, 8].map(n => h('option', { value: n, selected: (aj.peldano === 8 ? 8 : aj.compases) === n }, n + ' compases')))),
        h('label', { class: 'tempo' }, '♩ = ', h('input', { type: 'number', id: 'tempo', min: 30, max: 200, value: aj.tempo, onchange: e => { aj.tempo = Math.max(30, Math.min(200, Number(e.target.value) || 60)); guardar(); } })),
        h('label', {}, h('input', { type: 'checkbox', id: 'ocultar', checked: aj.ocultar, onchange: e => { aj.ocultar = e.target.checked; guardar(); } }), ' Ocultar los compases que pasan')),
      h('button', { class: 'principal grande', id: 'nuevo', onclick: preparar }, 'Nuevo ejercicio'));
  }

  async function nuevoUnico(peldano, compases) {
    const vistos = await CONS.bd.ajuste('vistos', []), ya = new Set(vistos);
    for (let k = 0; k < 500; k++) {
      const semilla = crypto.getRandomValues(new Uint32Array(1))[0];
      const ej = G.ejercicio(peldano, compases, semilla);
      const huella = JSON.stringify([ej.peldano, ej.fa, ej.der, ej.izq]);
      let n = 0; for (let i = 0; i < huella.length; i++) n = (Math.imul(n, 31) + huella.charCodeAt(i)) >>> 0;
      if (ya.has(n)) continue;
      vistos.push(n); await CONS.bd.ponerAjuste('vistos', vistos);
      return ej;
    }
    throw new Error('No encontré un ejercicio nuevo.');
  }

  async function preparar() {
    limpiar(); const mia = ronda;
    CONS.audio.contexto(); CONS.audio.cargarPiano();
    const peldano = aj.peldano, tempo = aj.tempo;
    const linea = h('p', { class: 'lema', id: 'lema' }, 'Preparando…');
    const hoja = h('div', { class: 'papel', id: 'hoja' });
    const pie = h('div', { id: 'pie' });
    caja.textContent = ''; caja.className = 'tocando';
    caja.append(linea, hoja, pie);
    const ej = await nuevoUnico(peldano, aj.compases);
    const modelo = await CONS.partitura.abrir(G.xml(ej), Math.min(1500, caja.clientWidth - 80), ej.compases > 4 ? 80 : 90, ej.compases > 4);
    if (mia !== ronda || salio) return;
    const mapa = CONS.partitura.pintar(hoja, modelo);
    CONS._lectura = { ejercicio: ej, modelo }; // para las pruebas
    const rotulo = 'Ejercicio original · E' + peldano + ' · semilla ' + ej.semilla;
    let queda = 30;
    linea.textContent = 'Mira: clave, ritmo, dónde empieza cada mano.';
    const segundos = h('b', { id: 'segundos' }, String(queda));
    const mirado = performance.now();
    pie.append(h('span', { class: 'rotulo' }, rotulo), h('span', { class: 'cuenta30' }, segundos, ' s para mirar'),
      h('button', { class: 'principal', id: 'ya', onclick: () => tocar() }, 'Empezar ya'));
    reloj = setInterval(() => { queda--; segundos.textContent = queda; if (queda <= 0) tocar(); }, 1000);

    function tocar() {
      clearInterval(reloj);
      const preparacion = Math.round((performance.now() - mirado) / 1000);
      const seq = M.secuencia(modelo, 0, modelo.compases.length - 1);
      const luces = h('div', { id: 'pulsos' });
      pie.textContent = ''; pie.append(h('span', { class: 'rotulo' }, rotulo), luces, h('button', { class: 'fantasma', id: 'abandonar', onclick: () => tarea && tarea.parar() }, 'Abandonar'));
      const luz = (n, de) => { if (luces.childElementCount !== de) { luces.textContent = ''; for (let i = 0; i < de; i++) luces.append(h('i', {})); } CONS.$$('i', luces).forEach((e, i) => e.classList.toggle('on', i === n)); };
      linea.textContent = 'Si se te va una nota, sigue: el pulso no espera.';
      let previo = null;
      tarea = M.aTempo({
        modelo, seq, mano: 'a', bpm: tempo, sonarOtra: false, metronomo: true,
        alContar: n => { luz(n - 1, 4); linea.textContent = 'Cuenta: ' + n; },
        alCompas: c => {
          linea.textContent = 'Si se te va una nota, sigue: el pulso no espera.';
          if (aj.ocultar && previo !== null) mapa.get(previo).classList.add('oculto');
          previo = c;
        },
        alPulso: luz, alGrupo: () => { },
        alTerminar: res => informe(res, preparacion)
      });
      CONS._tarea = tarea;
    }

    async function informe(res, preparacion) {
      tarea = null;
      mapa.forEach((g, i) => {
        g.classList.remove('oculto');
        const x = res.porCompas.find(p => p.c === i), peso = x ? M.peso(x) : 0;
        g.classList.toggle('pesado', peso > 0); g.style.setProperty('--peso', (.2 + .45 * peso).toFixed(2));
      });
      const total = res.bien + res.mal, limpio = total ? res.bien / total : 0;
      const sostuvo = res.completo && res.paradas === 0 && limpio >= .4;
      let consejo, destino;
      if (sostuvo && limpio >= .9) { destino = Math.min(8, peldano + 1); consejo = destino > peldano ? 'Sostuviste el pulso y casi todas las notas: sube a E' + destino + '.' : 'Sostuviste el pulso y casi todo. Sigue en E8.'; }
      else if (sostuvo) { destino = peldano; consejo = 'Sostuviste el pulso: otra línea del mismo peldaño.'; }
      else { destino = Math.max(1, peldano - 1); consejo = destino < peldano ? 'Se perdió el pulso: baja a E' + destino + ' y recupéralo.' : 'Se perdió el pulso: otra línea de E1, más despacio si quieres.'; }
      res.frase = (res.completo ? '' : 'Abandonada antes del final. ') + M.frase(res, modelo);
      await CONS.bd.registrar({ obraId: null, obra: 'Ejercicio original E' + peldano, semilla: ej.semilla, peldano, compases: '1–' + ej.compases, mano: 'a', modo: 'vista', tempo, primeraVista: true, preparacionS: preparacion, bien: res.bien, mal: res.mal, desvioMs: res.desvioMs, paradas: res.paradas, completo: res.completo, frase: res.frase, porCompas: res.porCompas.map(x => ({ n: modelo.compases[x.c].n, bien: x.bien, mal: x.mal, ritmoMal: x.ritmoMal })) });
      if (mia !== ronda || salio) return;
      linea.textContent = consejo; linea.classList.add('consejo');
      caja.classList.add('informe-vista');
      const cambiar = p => { aj.peldano = p; guardar(); preparar(); };
      pie.textContent = '';
      pie.append(CONS.informe(res, modelo), h('div', { class: 'fila' },
        h('button', { class: 'principal', id: 'seguir', onclick: () => cambiar(destino) }, destino > peldano ? 'Subir a E' + destino : destino < peldano ? 'Bajar a E' + destino : 'Otra de E' + destino),
        destino !== peldano ? h('button', { id: 'misma', onclick: () => cambiar(peldano) }, 'Otra de E' + peldano) : null,
        h('button', { class: 'fantasma', id: 'volver', onclick: () => { caja.classList.remove('informe-vista'); elegir(); } }, 'Volver a la escalera')),
        h('span', { class: 'rotulo' }, rotulo));
    }
  }

  elegir();
  return () => { salio = true; limpiar(); };
};
