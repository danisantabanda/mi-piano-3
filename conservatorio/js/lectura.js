/* Lectura continua: se sienta, mira, toca, oye una observación y ya tiene la siguiente. Sin botones.
   Aquí se une todo: elegir → generar → atril (la vista) → motor.aTempo → evaluar → registro → la siguiente. */
CONS.pantallas.lectura = async function (raiz, ya) {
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
    // el hueco de la hoja: la pantalla menos el pie y los márgenes del atril
    const W = window.innerWidth, H = window.innerHeight, pie = Math.max(116, Math.min(168, H * .18)) * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--at-zoom')) || 1);
    const modelo = await CONS.partitura.abrir(lc.aXML(ej), W - 72, 80, largo > 4, { ancho: W - 100, alto: H - pie - 56, pauta: H * .13 });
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

  // el reloj solo cuenta aquí si la sesión de hoy va en Leer
  const enLeer = () => { const e = CONS.sesion.estado(); return !!e && CONS.sesion.BLOQUES[e.i].id === 'leer'; };
  async function sentarse() {
    if (sesion) return;
    CONS.audio.contexto(); CONS.audio.cargarPiano();
    const s = sesion = { id: new Date().toISOString(), fin: false, hojas: 0, inicio: Date.now(), tarea: null, cortar: null };
    const A = CONS.atril.abrir(document.body, {
      extremos: aj.extremos, voz: aj.voz, reloj: () => enLeer() ? CONS.sesion.quedan() : null, sigue: () => enLeer() ? CONS.sesion.nombreSiguiente() : null, bpm: aj.tempo || 60, segundos: aj.segundos,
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
    await A.completa(); // primero pantalla completa: la hoja se mide contra ese tamaño
    let destino = '';
    try {
      if (!A.extremos) { aj.extremos = await A.aprender(); await guardar(); }
      let siguiente = preparar();
      while (!s.fin && !salio) {
        const hoja = await siguiente; siguiente = null;
        if (s.fin || salio) break;
        CONS._lectura = { ejercicio: hoja.ej, modelo: hoja.modelo, pedido: hoja.pedido }; // para las pruebas
        const midis = lc.notasDe(hoja.ej).map(n => n.midi);
        const mirada = await A.mirar({
          pintar: el => { CONS.partitura.pintar(el, hoja.modelo); if (hoja.modelo.anchoPx) el.style.width = hoja.modelo.anchoPx + 28 + 'px'; }, bpm: aj.tempo || hoja.pedido.tempo || hoja.ej.tempo, compas: hoja.ej.compas,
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
        const res = lc.realinear(hoja.ej, toque.res, toque.midi, toque.bpm), ev = lc.evaluar(hoja.ej, res);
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
          const pintar = L.ejercicio ? await CONS.lecturaVistas.unCompas(L.ejercicio, L.compas) : null;
          await A.leccion({ dato: L.dato, porque: L.porque, paraque: L.paraque, pintar });
        }
      }
      if (!salio && s.hojas) {
        const minutos = Math.max(1, Math.round((Date.now() - s.inicio) / 60000)), r = CONS.lc.resumen ? CONS.lc.resumen(await CONS.bd.todos('intentos'), s.id) : null;
        destino = await A.cerrar({ hojas: s.hojas, minutos, sostuvo: r && r.sostuvo, sigue: r && r.sigue });
      }
    } catch (e) { console.error(e); CONS.avisar('Algo falló: ' + e.message); }
    A.salir(); sesion = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
    if (salio) return;
    if (destino === 'mas') return sentarse();
    if (destino === 'siguiente') return CONS.sesion.siguiente();
    pintarInicio();
  }

  let quitarEntrada = null;
  async function pintarInicio() {
    if (quitarEntrada) quitarEntrada();
    raiz.textContent = '';
    quitarEntrada = await CONS.lecturaVistas.entrada(raiz, { aj, sentarse, cambiar: (k, v) => { aj[k] = v; guardar(); }, otroTeclado: () => { aj.extremos = null; guardar(); } });
  }

  await pintarInicio();
  // #lectura/ya: llega desde la sesión y se sienta sola, si el navegador ya deja sonar
  if (ya === 'ya') { history.replaceState(null, '', '#lectura'); if (navigator.userActivation.hasBeenActive) { quitarEntrada(); sentarse(); } }
  return () => { salio = true; if (quitarEntrada) quitarEntrada(); if (sesion) { if (sesion.cortar) sesion.cortar(); sesion.atril.salir(); sesion = null; } CONS.audio.callar(); };
};

CONS.pantallas.horizontes = (raiz, id) => CONS.lecturaVistas.horizontes(raiz, id);
