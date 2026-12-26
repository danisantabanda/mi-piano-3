/* Lectura continua: se sienta, mira, toca, oye una observación y ya tiene la siguiente. Sin botones.
   Aquí se une todo: elegir → generar → atril (la vista) → motor.aTempo → evaluar → registro → la siguiente. */
CONS.pantallas.lectura = async function (raiz, id) {
  const h = CONS.h, lc = CONS.lc, M = CONS.motor;
  const aj = Object.assign({ segundos: 15, tempo: 0, manos: '', dedos: 'comienzo', voz: true, extremos: null, lecciones: [] }, await CONS.bd.ajuste('lectura', {}), { voz: await CONS.bd.ajuste('vozMaestros', true) });
  const guardar = () => CONS.bd.ponerAjuste('lectura', aj);
  let sesion = null, salio = false;

  /* ---------- digitación: ayuda al comienzo ---------- */
  function digitar(ej) {
    const temprano = (ej.params.niveles.melodia || 1) <= 3 && (ej.params.niveles.desplazamientos || 1) <= 2;
    if (aj.dedos === 'nunca') { ej.voces.forEach(v => v.compases.forEach(c => c.forEach(e => delete e.dedo))); return ej; }
    if (aj.dedos === 'comienzo' && !temprano) return ej;
    ej.voces.forEach(v => {
      const sueltas = v.compases.flat().filter(e => e.n && e.n.length === 1);
      if (!sueltas.length) return;
      const dias = v.compases.flat().flatMap(e => e.n || []).map(s => lc.leerNota(s).dia), min = Math.min(...dias), max = Math.max(...dias);
      if (max - min > 4) return; // si la mano se mueve, quedan los dedos que puso el generador
      const dedo = e => v.mano === 'd' ? 1 + lc.leerNota(e.n[0]).dia - min : 1 + max - lc.leerNota(e.n[0]).dia;
      v.compases.forEach(c => {
        c.forEach(e => delete e.dedo);
        const primera = c.find(e => e.n && e.n.length === 1);
        if (primera) primera.dedo = dedo(primera); // al comienzo de cada compás: un ancla, no una nota leída por números
      });
    });
    return ej;
  }

  /* ---------- lo medido → las frases de Bach ---------- */
  function frasesDe(ev) {
    const salida = [], c = ev.comentario.claves;
    const porFoco = id => id.startsWith('int.3') ? 'n-terceras' : /^int\.(salto|grande)/.test(id) ? 'n-saltos' : (id.endsWith('@fa') || id.startsWith('fa.')) ? 'n-fa' : (id.endsWith('@sol') || id.startsWith('sol.')) ? 'n-sol' : id.startsWith('alt.') ? 'n-alt' : ({ 'rit.corchea': 'r-corcheas', 'rit.puntillo': 'r-puntillo', 'rit.silencio': 'r-silencio' })[id];
    for (const k of c) {
      const [tipo, dato] = k.split(':');
      if (tipo === 'limpio') salida.push('p-firme', 'n-limpia');
      else if (tipo === 'pulso-tras-error') salida.push('p-sigue');
      else if (tipo === 'pulso-firme') salida.push(Math.random() < .5 ? 'p-firme' : 'p-firme2');
      else if (tipo === 'paradas') salida.push(ev.resumen.paradas === 1 ? 'p-paro' : 'p-paros');
      else if (tipo === 'foco' && porFoco(dato)) salida.push(porFoco(dato));
      else if (tipo === 'compas' && Number(dato) <= 8) salida.push('n-c' + dato);
      else if (tipo === 'mano') salida.push(dato === 'i' ? 'n-izq' : 'n-der');
      else if (tipo === 'tarde') salida.push('p-atras');
      else if (tipo === 'temprano') salida.push('p-corre');
      else if (tipo === 'a-destiempo') salida.push('r-ritmo');
      else if (tipo !== 'muy-bien') return [{ texto: ev.comentario.texto }]; // sin voz grabada: se escribe tal cual
    }
    return salida.length ? salida.slice(0, 2) : [{ texto: ev.comentario.texto }];
  }
  /* por qué viene la siguiente, solo si cambia algo */
  function anuncio(antes, ahora) {
    if (/^Repaso/.test(ahora.razon)) return 's-repaso';
    if (antes.manos !== ahora.manos) return { d: 's-der', i: 's-izq', juntas: 's-dos', alternas: 's-conversan' }[ahora.manos];
    const suma = p => Object.values(p.niveles).reduce((a, b) => a + b, 0);
    return suma(ahora) > suma(antes) ? 's-sube' : suma(ahora) < suma(antes) ? 's-sencilla' : null;
  }

  /* ---------- preparar la hoja (se hace mientras él oye el comentario) ---------- */
  async function preparar() {
    const intentos = await CONS.bd.todos('intentos'), vistos = new Set(await CONS.bd.ajuste('vistos', []));
    let pedido, ej, huella;
    for (let k = 0; k < 40; k++) {
      pedido = lc.elegir({ intentos, ajustes: { tempo: aj.tempo || null, manos: aj.manos || null }, semilla: crypto.getRandomValues(new Uint32Array(1))[0] });
      ej = lc.generar(pedido); huella = lc.huella(ej).exacta;
      if (!vistos.has(huella)) break;
    }
    ej.razon = pedido.razon;
    ej = digitar(ej);
    const largo = ej.compases;
    const modelo = await CONS.partitura.abrir(lc.aXML(ej), window.innerWidth - 72, largo > 4 ? 72 : 80, largo > 4);
    return { pedido, ej, huella, modelo };
  }

  /* una pasada: resuelve con el resultado del motor y la interpretación cruda, o null si se interrumpió */
  function tocar(A, hoja) {
    const { ej, modelo } = hoja, seq = M.secuencia(modelo, 0, modelo.compases.length - 1);
    const bpm = A.bpm * lc.pulso(ej.compas) / lc.Q, pulsos = Math.round(lc.largoCompas(ej.compas) / lc.pulso(ej.compas));
    const crudo = [];
    return new Promise(listo => {
      let quitar = () => { };
      const fin = v => { quitar(); sesion.cortar = null; sesion.tarea = null; CONS._tarea = null; listo(v); };
      const tarea = M.aTempo({
        modelo, seq, mano: 'a', bpm, sonarOtra: false, metronomo: true,
        alContar: n => A.contar(n, pulsos), alCompas: c => A.compas(c), alPulso: (n, de) => A.pulso(n, de), alGrupo: () => { },
        alTerminar: res => fin({ res, bpm, midi: crudo.map(x => [x[0], Math.round(x[1] - tarea.t0), x[2]]) })
      });
      quitar = CONS.midi.escuchar(e => crudo.push([e.midi, e.t, e.tipo === 'on' ? e.vel : 0]));
      sesion.tarea = CONS._tarea = tarea;
      sesion.cortar = () => { tarea.cancelar(); fin(null); };
    });
  }

  async function sentarse() {
    if (sesion) return;
    CONS.audio.contexto(); CONS.audio.cargarPiano();
    const s = sesion = { id: new Date().toISOString(), fin: false, hojas: 0, inicio: Date.now(), tarea: null, cortar: null };
    const A = CONS.atril.abrir(document.body, {
      extremos: aj.extremos, voz: aj.voz, bpm: aj.tempo || 60, segundos: aj.segundos,
      alOrden: (o, d) => {
        if (d && o === 'voz') { aj.voz = d.voz; CONS.bd.ponerAjuste('vozMaestros', d.voz); }
        if (o === 'lento' || o === 'rapido') aj.tempo = d.bpm;
        if (o === 'mirar-mas' || o === 'mirar-menos') aj.segundos = d.segundos;
        if (o === 'terminar') s.fin = true;
        if ((o === 'pausa' || o === 'terminar') && s.cortar) s.cortar();
        guardar();
      }
    });
    s.atril = CONS._atril = A;
    A.completa();
        try {
      if (!A.extremos) { aj.extremos = await A.aprender(); await guardar(); }
      let siguiente = preparar();
      while (!s.fin && !salio) {
        const hoja = await siguiente; siguiente = null;
        if (s.fin || salio) break;
        CONS._lectura = { ejercicio: hoja.ej, modelo: hoja.modelo, pedido: hoja.pedido }; // para las pruebas
        const midis = lc.notasDe(hoja.ej).map(n => n.midi);
        const mirada = await A.mirar({
          pintar: el => CONS.partitura.pintar(el, hoja.modelo), bpm: aj.tempo || hoja.pedido.tempo || hoja.ej.tempo, compas: hoja.ej.compas,
          segundos: aj.segundos + (hoja.ej.compases > 4 ? aj.segundos : 0), rotulo: hoja.pedido.razon, notas: [Math.min(...midis), Math.max(...midis)]
        });
        if (s.fin || salio || mirada.motivo === 'salir') break;
        // vista, ya no es nueva: no vuelve a salir aunque se interrumpa
        await CONS.bd.ponerAjuste('vistos', [...await CONS.bd.ajuste('vistos', []), hoja.huella]);
        if (A.pausado) await new Promise(r => { const t = setInterval(() => { if (!A.pausado || salio) { clearInterval(t); r(); } }, 80); });
        if (s.fin || salio) break;
        const toque = await tocar(A, hoja);
        if (!toque) { // interrumpida: al seguir viene una hoja nueva
          while (A.pausado && !salio) await new Promise(r => setTimeout(r, 80));
          if (!s.fin) siguiente = preparar();
          continue;
        }
        const { res } = toque, ev = lc.evaluar(hoja.ej, res);
        if (!ev.resumen.tocado) { // no sonó nada: se detiene sola y esta hoja no cuenta
          await A.pausa('silencio');
          if (!s.fin) siguiente = preparar();
          continue;
        }
        s.hojas++;
        await CONS.bd.registrar({
          obraId: null, obra: 'Lectura continua', sentada: s.id, semilla: hoja.ej.semilla, compases: '1–' + hoja.ej.compases, mano: hoja.pedido.manos === 'd' || hoja.pedido.manos === 'i' ? hoja.pedido.manos : 'a', modo: 'vista',
          tempo: A.bpm, primeraVista: !mirada.toco, preparacionS: mirada.segundos, bien: res.bien, mal: res.mal, desvioMs: res.desvioMs, paradas: res.paradas, completo: res.completo, conClic: true, frase: ev.comentario.texto,
          porCompas: res.porCompas.map(x => ({ n: hoja.modelo.compases[x.c].n, bien: x.bien, mal: x.mal, ritmoMal: x.ritmoMal })),
          lc: lc.perfil.registro(hoja.ej, ev), ejercicio: hoja.ej, midi: toque.midi
        });
        siguiente = preparar();
        const prox = await siguiente;
        const pesos = {}; res.porCompas.forEach(x => { const p = M.peso(x); if (p > 0) pesos[x.c] = p; });
        const extra = anuncio(hoja.pedido, prox.pedido);
        if (!s.fin) await A.comentar({ frases: frasesDe(ev).concat(extra ? [extra] : []), pesos });
        // una pequeña lección cada tanto, nunca después de una hoja que salió mal
        const L = s.fin || ev.dificil || res.paradas ? null : lc.lecciones.elegir({ intentos: await CONS.bd.todos('intentos'), sesion: s.id, dadas: aj.lecciones });
        if (L) {
          aj.lecciones.push({ tema: L.tema, titulo: L.titulo, dato: L.dato, porque: L.porque, paraque: L.paraque, sesion: s.id, fecha: new Date().toISOString() }); await guardar();
          if (A.leccion) await A.leccion(L);
          else await A.comentar({ frases: [{ texto: L.titulo + '. ' + L.dato }, { texto: L.porque }, { texto: L.paraque }], pesos: {}, minimo: 12000 });
        }
      }
      const fin = lc.resumen(await CONS.bd.todos('intentos'), s.id);
      const frase = [fin.sostuvo ? 'Sostuviste ' + fin.sostuvo + '.' : '', fin.sigue ? 'Lo que viene: ' + fin.sigue + '.' : ''].filter(Boolean).join(' ');
      if (!salio && s.hojas) await A.cerrar({ hojas: s.hojas, minutos: Math.max(1, Math.round((Date.now() - s.inicio) / 60000)), frase, sesion: s.id });
      if (!salio && s.hojas) await new Promise(r => setTimeout(r, 2500));
    } catch (e) { console.error(e); CONS.avisar('Algo falló: ' + e.message); }
    A.salir(); sesion = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
    if (!salio) pintarInicio();
  }

  function pintarInicio() {
    raiz.textContent = '';
    const elegir = (id, rotulo, clave, opciones) => h('label', {}, rotulo + ' ', h('select', { id, onchange: e => { const v = e.target.value; aj[clave] = typeof opciones[0][0] === 'number' ? Number(v) : v; guardar(); } }, ...opciones.map(([v, t]) => h('option', { value: v, selected: aj[clave] === v }, t))));
    raiz.append(h('div', { id: 'lectura' },
      h('h1', {}, 'Lectura continua'),
      h('p', { class: 'suave' }, 'Mira la hoja, toca a tempo sin parar, y llega la siguiente. Todo es música nueva. Desde el piano: la tecla más grave pausa, la más aguda empieza ya.'),
      h('button', { class: 'principal grande', id: 'sentarme-leer', onclick: sentarse }, 'Sentarme a leer'),
      h('div', { class: 'fila ajustes' },
        elegir('segundos', 'Mirar', 'segundos', [10, 15, 20, 30, 45].map(n => [n, n + ' s'])),
        elegir('tempo', 'Tempo', 'tempo', [[0, 'según la hoja'], ...[40, 48, 56, 60, 66, 72, 80, 92].map(n => [n, '♩ = ' + n])]),
        elegir('manos', 'Manos', 'manos', [['', 'las que tocan'], ['d', 'derecha'], ['i', 'izquierda'], ['alternas', 'por turnos'], ['juntas', 'juntas']]),
        elegir('dedos', 'Digitación', 'dedos', [['comienzo', 'al comienzo'], ['siempre', 'siempre'], ['nunca', 'nunca']])),
      h('p', { class: 'fila' }, h('a', { class: 'boton chico', href: '#horizontes' }, 'Lo que leerás en dos años'), h('a', { class: 'boton chico', href: '#registro' }, 'Registro y copia de seguridad'),
        h('button', { class: 'fantasma chico', id: 'otro-teclado', onclick: () => { aj.extremos = null; guardar(); CONS.avisar('Al sentarte te pediré de nuevo las puntas del teclado.'); } }, 'Cambié de teclado'))));
  }

  pintarInicio();
  if (id === 'ya') sentarse(); // desde «Esta noche»: sin otro clic
  return () => { salio = true; if (sesion) { if (sesion.cortar) sesion.cortar(); sesion.atril.salir(); sesion = null; } CONS.audio.callar(); };
};

/* Los siete horizontes: verlos y oírlos. */
CONS.pantallas.horizontes = async function (raiz) {
  const h = CONS.h, M = CONS.motor;
  let sonando = null, salio = false;
  const caja = h('div', { id: 'horizontes' }, h('h1', {}, 'Lo que vas a leer'), h('p', { class: 'suave' }, 'Música escrita para esta app. Orienta el camino, no son plazos.'));
  raiz.append(caja);
  for (const hz of CONS.lc.HORIZONTES) {
    if (salio) break;
    caja.append(h('h2', {}, hz.cuando), h('p', {}, hz.que));
    for (const ej of hz.ejercicios) {
      const hoja = h('div', { class: 'papel' }), boton = h('button', { class: 'chico' }, 'Oír');
      caja.append(h('section', {}, h('p', { class: 'fila' }, h('b', {}, ej.titulo || ''), boton), hoja));
      const modelo = await CONS.partitura.abrir(CONS.lc.aXML(ej), Math.min(1400, caja.clientWidth - 40), 70);
      CONS.partitura.pintar(hoja, modelo);
      boton.addEventListener('click', () => {
        const era = sonando && sonando.boton === boton;
        if (sonando) sonando.tarea.parar();
        if (era) return;
        CONS.audio.contexto(); CONS.audio.cargarPiano();
        boton.textContent = 'Parar';
        const tarea = M.escuchar({ seq: M.secuencia(modelo, 0, modelo.compases.length - 1), mano: 'a', bpm: (ej.tempo || 60) * CONS.lc.pulso(ej.compas) / CONS.lc.Q, alGrupo: () => { }, alTerminar: () => { boton.textContent = 'Oír'; sonando = null; } });
        sonando = { boton, tarea };
      });
    }
  }
  return () => { salio = true; if (sonando) sonando.tarea.cancelar(); };
};
