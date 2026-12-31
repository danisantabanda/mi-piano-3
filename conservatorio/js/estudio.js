/* Estudio de una obra en MusicXML: rango, mano, tempo, a mi paso / a tempo, referencia, pendientes y nota. */
CONS.pantallas.estudio = async function (raiz, id) {
  const h = CONS.h, M = CONS.motor;
  const obra = await CONS.bd.leer('obras', id);
  if (!obra) { location.hash = 'biblioteca'; return; }
  const hoja = h('div', { id: 'hoja', class: 'papel' }, h('p', { class: 'cargando' }, 'Grabando la partitura…'));
  const lado = h('aside', { id: 'lado' }), barra = h('div', { id: 'herramientas' });
  const bartok = CONS.bartok.es(obra) ? await CONS.bartok.sentar(obra) : null; // solo en Mikrokosmos
  raiz.append(h('div', { id: 'estudio' },
    h('div', { class: 'titulo' }, h('h1', {}, obra.nombre), h('span', {}, obra.autor || '')),
    hoja, bartok ? bartok.elem : null, lado, barra));
  await CONS.bd.cambiarObra(id, { abierta: new Date().toISOString() });

  const u = obra.ultimo || {};
  const est = { a: u.a || 0, b: u.b, mano: u.mano || 'a', modo: u.modo || 'paso', tempo: u.tempo, repetir: !!u.repetir, otra: u.otra !== false, metro: u.metro !== false, escala: u.escala || 0, pendientes: new Set(obra.pendientes || []) };
  let modelo, mapa, escala, // escala: la que se ve; est.escala: la que Daniel eligió con A− y A+
     tarea = null, clicInicio = null, resultado = null, salio = false, tempoLeido = false, metro = null;

  async function grabar() {
    const base = est.escala || Math.max(55, Math.min(80, Math.round(hoja.clientWidth / 18)));
    // si no eligió tamaño y la obra cabe entera achicando hasta un 80 %, se achica; si ni así cabe, queda al tamaño normal
    const pasos = est.escala ? [1] : [1, .95, .9, .85, .8, 1];
    for (const k of pasos) {
      escala = Math.round(base * k);
      modelo = await CONS.partitura.abrir(obra.archivo, hoja.clientWidth - 30, escala);
      if (salio) return;
      mapa = CONS.partitura.pintar(hoja, modelo);
      if (hoja.scrollHeight <= hoja.clientHeight + 1) break;
    }
    const n = modelo.compases.length;
    if (est.b === undefined || est.b >= n) est.b = n - 1;
    if (est.a > est.b) est.a = 0;
    if (!u.tempo && !tempoLeido) { est.tempo = modelo.tempo || 72; tempoLeido = true; }
    pintarEstado();
  }

  const rangoTexto = () => { const A = modelo.compases[est.a].n, B = modelo.compases[est.b].n; return est.a === est.b ? A : A + '–' + B; };
  const esTodo = () => est.a === 0 && est.b === modelo.compases.length - 1;
  function guardar() {
    CONS.bd.cambiarObra(id, { ultimo: { a: est.a, b: est.b, rango: esTodo() ? null : rangoTexto(), mano: est.mano, modo: est.modo, tempo: est.tempo, repetir: est.repetir, otra: est.otra, metro: est.metro, escala: est.escala }, pendientes: [...est.pendientes] });
  }

  function marcarCompases() {
    mapa.forEach((g, i) => {
      g.classList.toggle('elegido', !esTodo() && i >= est.a && i <= est.b);
      g.classList.toggle('pendiente', est.pendientes.has(i));
      const x = resultado && resultado.porCompas.find(p => p.c === i), peso = x ? M.peso(x) : 0;
      g.classList.toggle('pesado', peso > 0);
      g.style.setProperty('--peso', (.2 + .45 * peso).toFixed(2));
    });
  }
  function actuales(grupo) {
    CONS.$$('.actual', hoja).forEach(e => e.classList.remove('actual'));
    if (!grupo) return;
    let primero = null;
    grupo.notas.forEach(n => n.ids.forEach(i => { const e = hoja.querySelector('g.note[id="' + i + '"]'); if (e) { e.classList.add('actual'); primero = primero || e; } }));
    const g = mapa.get(grupo.c);
    if (g) {
      const r = g.getBoundingClientRect(), H = hoja.getBoundingClientRect();
      if (r.top < H.top + 10 || r.bottom > H.bottom - 10) hoja.scrollBy({ top: r.top - H.top - 60, behavior: 'smooth' });
    }
  }

  function parar(evaluar) {
    if (tarea) { const t = tarea; tarea = null; if (evaluar && t.parar) t.parar(); else t.cancelar(); }
    CONS.audio.callar(); actuales(null); estado('');
    if (modelo && !salio) pintarBarra();
  }
  function estado(t) { const e = CONS.$('#estado', raiz); if (e) e.textContent = t; }
  function pararMetro() { if (metro) { metro.parar(); metro = null; } }

  function empezar() {
    if (bartok) bartok.callar();
    pararMetro(); parar(false); CONS.audio.contexto(); CONS.audio.cargarPiano();
    resultado = null; marcarCompases();
    const seq = M.secuencia(modelo, est.a, est.b);
    if (!M.separar(seq, est.mano).grupos.length) { CONS.avisar('No hay notas para ' + CONS.NOMBRE_MANO[est.mano] + ' en ese pedazo.'); return; }
    const modo = est.modo, mano = est.mano, rango = rangoTexto(), tempo = est.tempo;
    const alTerminar = async res => {
      tarea = null; actuales(null);
      const vacio = !res.bien && !res.mal;
      if (modo === 'paso' && !res.completo && vacio) { pintarTodo(); return; }
      resultado = res;
      const frase = M.frase(res, modelo);
      res.frase = (res.completo ? '' : 'Pasada incompleta. ') + frase;
      await CONS.bd.registrar({ obraId: id, obra: obra.nombre, compases: rango, mano, modo, tempo, primeraVista: false, bien: res.bien, mal: res.mal, desvioMs: res.desvioMs, paradas: res.paradas, completo: res.completo, frase, porCompas: res.porCompas.map(x => ({ n: modelo.compases[x.c].n, bien: x.bien, mal: x.mal, ritmoMal: x.ritmoMal })) });
      if (salio) return;
      pintarTodo(); estado('');
      if (bartok) bartok.termino({ todo: esTodo(), repite: est.repetir && res.completo });
      if (est.repetir && res.completo) {
        estado('Otra vez…');
        const espera = setTimeout(() => { if (tarea && tarea.esperando) { tarea = null; empezar(); } }, modo === 'paso' ? 900 : 1600);
        tarea = { esperando: true, cancelar: () => clearTimeout(espera) };
        pintarBarra();
      }
    };
    if (modo === 'paso') {
      tarea = M.aMiPaso({
        seq, mano, bpm: tempo, sonarOtra: est.otra && mano !== 'a', alTerminar,
        alAvanzar: g => { actuales(g); estado('Compás ' + modelo.compases[g.c].n); },
        alFallar: g => estado('Compás ' + modelo.compases[g.c].n + ' · esa no, busca con calma')
      });
    } else {
      tarea = M.aTempo({
        modelo, seq, mano, bpm: tempo, sonarOtra: est.otra && mano !== 'a', metronomo: est.metro, alTerminar,
        alContar: n => estado('Cuenta: ' + n),
        alCompas: c => estado('Compás ' + modelo.compases[c].n),
        alPulso: () => { }, alGrupo: actuales
      });
    }
    CONS._tarea = tarea; // para las pruebas
    pintarBarra();
  }

  function escuchar() {
    if (bartok) bartok.callar();
    pararMetro(); parar(false); CONS.audio.cargarPiano().then(() => {
      if (salio) return;
      parar(false);
      tarea = M.escuchar({ seq: M.secuencia(modelo, est.a, est.b), mano: est.mano, bpm: est.tempo, alGrupo: actuales, alTerminar: () => { tarea = null; actuales(null); estado(''); pintarBarra(); if (est.repetir && !salio && seguirOyendo) escuchar(); } });
      tarea.oyendo = true; seguirOyendo = true; estado('Escuchando la referencia'); pintarBarra();
    });
    estado('Preparando el piano…');
  }
  let seguirOyendo = false;

  function elegirCompas(i) {
    parar(false);
    if (clicInicio === null) { clicInicio = i; est.a = est.b = i; }
    else { est.a = Math.min(clicInicio, i); est.b = Math.max(clicInicio, i); clicInicio = null; }
    resultado = null; guardar(); pintarTodo();
    if (bartok && clicInicio === null && !esTodo()) bartok.eligio('bk-pedazo');
  }
  hoja.addEventListener('click', e => { const g = e.target.closest('g.measure'); if (g && g.dataset.i !== undefined) elegirCompas(Number(g.dataset.i)); });

  const elegirMano = m => { const antes = est.mano; poner({ mano: m }); if (bartok && m !== antes) bartok.eligio({ i: 'bk-izq', d: 'bk-der', a: 'bk-juntas' }[m]); };
  const poner = cambios => { pararMetro(); parar(false); Object.assign(est, cambios); guardar(); pintarTodo(); };
  const boton = (texto, activo, f, idb, clase) => h('button', { id: idb, class: (activo ? 'activo ' : '') + (clase || ''), onclick: f }, texto);

  function pintarBarra() {
    barra.textContent = '';
    const corriendo = !!tarea;
    barra.append(
      h('div', { class: 'grupo' },
        corriendo ? boton('Parar', false, () => { seguirOyendo = false; parar(true); }, 'parar', 'principal')
          : boton('Empezar', false, empezar, 'empezar', 'principal'),
        boton('Escuchar', !!(tarea && tarea.oyendo), () => { if (tarea && tarea.oyendo) { seguirOyendo = false; parar(false); } else escuchar(); }, 'escuchar')),
      h('div', { class: 'grupo' }, boton('A mi paso', est.modo === 'paso', () => poner({ modo: 'paso' }), 'modo-paso'), boton('A tempo', est.modo === 'tempo', () => poner({ modo: 'tempo' }), 'modo-tempo')),
      h('div', { class: 'grupo' }, boton('Izquierda', est.mano === 'i', () => elegirMano('i'), 'mano-i'), boton('Derecha', est.mano === 'd', () => elegirMano('d'), 'mano-d'), boton('Ambas', est.mano === 'a', () => elegirMano('a'), 'mano-a')),
      h('div', { class: 'grupo' },
        boton('−', false, () => poner({ tempo: Math.max(30, est.tempo - 4) }), 'tempo-menos'),
        h('label', { class: 'tempo' }, '♩ = ', h('input', { type: 'number', id: 'tempo', min: 30, max: 240, value: est.tempo, onchange: e => poner({ tempo: Math.max(30, Math.min(240, Number(e.target.value) || 72)) }) })),
        boton('+', false, () => poner({ tempo: Math.min(240, est.tempo + 4) }), 'tempo-mas')),
      h('div', { class: 'grupo' },
        boton('Repetir', est.repetir, () => poner({ repetir: !est.repetir }), 'repetir'),
        boton('Metrónomo', est.metro, () => poner({ metro: !est.metro }), 'metro'),
        boton('Sonar la otra', est.otra, () => poner({ otra: !est.otra }), 'otra')),
      h('div', { class: 'grupo' },
        boton('A−', false, async () => { poner({ escala: Math.max(30, escala - 8) }); await grabar(); }, 'menor'),
        boton('A+', false, async () => { poner({ escala: Math.min(130, escala + 8) }); await grabar(); }, 'mayor')));
  }

  function pintarLado() {
    lado.textContent = '';
    const nota = h('textarea', { id: 'nota', rows: 4, placeholder: 'Tu nota sobre esta obra…', onchange: e => { obra.nota = e.target.value; CONS.bd.cambiarObra(id, { nota: e.target.value }); } });
    nota.value = obra.nota || '';
    lado.append(
      h('section', {}, h('h2', { id: 'rango' }, esTodo() ? 'La obra completa' : (est.a === est.b ? 'Compás ' : 'Compases ') + rangoTexto()),
        h('p', { class: 'suave' }, clicInicio !== null ? 'Ahora haz clic en el compás final (o en el mismo para dejar solo uno).' : 'Clic en un compás para empezar el rango y clic en otro para cerrarlo.'),
        h('div', { class: 'fila' },
          esTodo() ? null : boton('Toda la obra', false, () => { clicInicio = null; resultado = null; poner({ a: 0, b: modelo.compases.length - 1 }); }, 'todo', 'chico'),
          esTodo() ? null : boton(est.pendientes.has(est.a) ? 'Quitar pendiente' : 'Marcar pendiente', false, () => {
            const quitar = est.pendientes.has(est.a);
            for (let i = est.a; i <= est.b; i++) quitar ? est.pendientes.delete(i) : est.pendientes.add(i);
            guardar(); pintarTodo();
          }, 'pendiente', 'chico')),
        est.pendientes.size ? h('p', { id: 'pendientes' }, 'Pendientes: ', ...[...est.pendientes].sort((a, b) => a - b).map(i => h('button', { class: 'chico ficha', onclick: () => { clicInicio = null; poner({ a: i, b: i }); mapa.get(i).scrollIntoView({ block: 'center' }); } }, modelo.compases[i].n))) : null),
      h('p', { id: 'estado', class: 'estado' }));
    if (resultado) lado.append(CONS.informe(resultado, modelo));
    lado.append(h('section', {}, h('h2', {}, 'Tu nota'), nota));
  }
  function pintarTodo() { marcarCompases(); pintarLado(); pintarBarra(); }
  function pintarEstado() { pintarTodo(); }

  // la barra ocupa su sitio desde antes: así la hoja se mide con su alto definitivo
  est.tempo = est.tempo || 72; pintarBarra(); barra.style.visibility = 'hidden';
  try { await grabar(); barra.style.visibility = ''; if (bartok && !salio) await bartok.llegar(modelo); }
  catch (e) { hoja.textContent = ''; hoja.append(h('p', { class: 'cargando', id: 'error-partitura' }, e.message)); }
  CONS.audio.cargarPiano().catch(() => { });
  return () => { salio = true; seguirOyendo = false; pararMetro(); if (tarea) { tarea.cancelar(); tarea = null; } CONS.audio.callar(); if (bartok) bartok.cerrar(); };
};

/* informe de una pasada: frase, cifras y detalle por compás. Sin puntajes. */
CONS.informe = function (res, modelo) {
  const h = CONS.h, total = res.bien + res.mal;
  const filas = res.porCompas.filter(x => x.mal || x.ritmoMal);
  return h('section', { id: 'informe' }, h('h2', {}, 'La pasada'),
    h('p', { id: 'informe-frase' }, res.frase || CONS.motor.frase(res, modelo)),
    h('dl', {},
      h('dt', {}, 'Notas'), h('dd', { id: 'informe-notas' }, res.bien + ' en su sitio, ' + res.mal + (res.mal === 1 ? ' fallo' : ' fallos') + (total ? '' : ' ')),
      h('dt', {}, 'Ritmo'), h('dd', {}, res.desvioMs === null ? 'no se mide a mi paso' : res.ritmoBien + ' de ' + res.ritmoTotal + ' a tiempo · desvío medio ' + res.desvioMs + ' ms'),
      h('dt', {}, 'Paradas'), h('dd', { id: 'informe-paradas' }, String(res.paradas))),
    filas.length ? h('table', {}, h('tr', {}, h('th', {}, 'Compás'), h('th', {}, 'Notas'), h('th', {}, 'Ritmo')),
      ...filas.map(x => h('tr', {}, h('td', {}, modelo.compases[x.c].n), h('td', {}, x.mal ? x.mal + (x.mal === 1 ? ' fallo' : ' fallos') : 'bien'), h('td', {}, x.ritmoMal ? x.ritmoMal + ' fuera de tiempo' : '—')))) : null);
};
