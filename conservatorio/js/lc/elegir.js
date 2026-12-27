/* Lectura continua · qué ejercicio toca ahora. Necesita perfil.js (y niveles.js/generar.js si existen).
   No guarda estado: repasa el historial y reconstruye en qué escalón va cada mano.
   Cuatro pistas con progresión propia: 'd', 'i', 'alternas', 'juntas'. En cada una se sube UNA dimensión a la vez. */
(function (raiz) {
  const nodo = typeof module !== 'undefined' && module.exports;
  const lc = nodo ? require('./perfil.js') : raiz.CONS.lc;

  /* umbrales (juicio, sin evidencia) */
  const U = {
    buenoNotas: .9, buenoRitmo: .85, buenosParaSubir: 3, malosDeTres: 2, intentosSinSubir: 6,
    bloqueo: 4, repasoCada: 6, vueltaDias: 7, tempoMin: 46, tempoMax: 88,
    abrirI: 0, abrirAlternas: 2, abrirJuntas: 1
  };
  const DIMS = ['melodia', 'ritmo', 'sol', 'fa', 'coordinacion', 'independencia', 'armonia', 'extension', 'desplazamientos', 'densidad', 'largo', 'tecnica', 'visual'];
  /* cuanto menor, antes se trabaja: primero leer y contar; lo demás entra cuando eso ya va por el nivel 2 a 4 */
  const ORDEN = { melodia: 0, ritmo: .2, sol: .4, fa: .4, coordinacion: 0, independencia: 1.2, extension: 1.3, largo: 1.6, densidad: 1.8, desplazamientos: 2, armonia: 2.6, visual: 3, tecnica: 3.2 };
  const CARACTERES = ['cantabile', 'marcha', 'danza', 'coral', 'juguetón', 'sereno'];
  const NOMBRE_DIM = { melodia: 'la melodía', ritmo: 'el ritmo', sol: 'el registro en clave de sol', fa: 'el registro en clave de fa', coordinacion: 'la coordinación', independencia: 'la independencia', armonia: 'la armonía', extension: 'la extensión', desplazamientos: 'los desplazamientos', densidad: 'la densidad', largo: 'el largo', tecnica: 'la técnica', visual: 'la lectura visual' };
  const NOMBRE_MANOS = { d: 'mano derecha', i: 'mano izquierda', alternas: 'manos alternas', juntas: 'manos juntas' };
  const PISTAS = ['d', 'i', 'alternas', 'juntas'];

  const dims = () => lc.DIMENSIONES || DIMS;
  const tope = d => (lc.NIVELES && lc.NIVELES[d] && lc.NIVELES[d].max) || 10;
  const acotar = (d, v) => Math.max(1, Math.min(tope(d), v));
  const propias = p => p === 'd' ? ['melodia', 'ritmo', 'sol', 'extension', 'densidad', 'desplazamientos', 'armonia', 'visual', 'tecnica']
    : p === 'i' ? ['melodia', 'ritmo', 'fa', 'extension', 'densidad', 'desplazamientos', 'armonia', 'visual', 'tecnica']
      : p === 'alternas' ? ['coordinacion'] : ['coordinacion', 'independencia']; // por turnos, la independencia no cambia nada

  const nueva = () => ({ base: {}, fallos: {}, sinLograr: 0, porCulpa: false, prueba: null, ok: 0, ult: [], ultBase: [], rebaja: null, intentos: 0, enPrueba: 0, promos: 0, buenos: 0, bloqueadas: {}, veces: {} });

  /* niveles sin la novedad: lo que ya sabe hacer en esa pista */
  function sabidos(S, p) {
    const n = {}; dims().forEach(d => { n[d] = 1; });
    if (p === 'd' || p === 'i') propias(p).forEach(d => { n[d] = S[p].base[d] || 1; });
    else {
      const menos = p === 'juntas' ? 1 : 0; // con las dos a la vez, leer un escalón más fácil
      dims().forEach(d => {
        if (d === 'coordinacion' || d === 'independencia') n[d] = S[p].base[d] || 1;
        else if (d === 'sol') n[d] = (S.d.base.sol || 1) - menos;
        else if (d === 'fa') n[d] = (S.i.base.fa || 1) - menos;
        else n[d] = Math.min(S.d.base[d] || 1, S.i.base[d] || 1) - menos;
      });
    }
    dims().forEach(d => { n[d] = acotar(d, n[d]); });
    return n;
  }

  function siguienteDim(st, p) {
    let mejor = null, v = Infinity;
    propias(p).filter(d => dims().includes(d)).forEach(d => {
      const b = st.base[d] || 1;
      if (b >= tope(d) || (st.bloqueadas[d] || 0) > st.promos) return;
      const x = b + (ORDEN[d] || 0);
      if (x < v) { v = x; mejor = d; }
    });
    return mejor;
  }

  const bloquear = (st, d) => { st.veces[d] = (st.veces[d] || 0) + 1; st.bloqueadas[d] = st.promos + U.bloqueo * st.veces[d]; };

  /* qué otra variable se baja mientras cuesta la nueva; 'tempo' si no hay ninguna por encima de 1 */
  function dimRebaja(S, p, prueba, culpa) {
    const n = sabidos(S, p);
    if (culpa && culpa !== prueba && n[culpa] > 1) return culpa;
    const c = ['densidad', 'desplazamientos', 'extension', 'armonia', 'visual', 'ritmo', 'melodia', 'sol', 'fa']
      .filter(d => d !== prueba && n[d] > 1).sort((a, b) => n[b] - n[a]);
    return c[0] || 'tempo';
  }

  function juzgar(r) {
    const sobran = Math.max(0, (r.extras || 0) - (r.notas - r.aciertos));
    const pn = r.notas ? r.aciertos / (r.notas + .5 * sobran) : 0, pr = r.aciertos ? r.ritmo / r.aciertos : 0;
    const E = lc.UMBRALES_EVALUAR;
    if (!r.completo || pn < E.dificilNotas || pr < E.dificilRitmo || r.paradas >= E.dificilParadas) return 'malo';
    // en una hoja corta un solo error ya baja de 90 %: también cuenta como buena
    const unSoloError = r.notas - r.aciertos + sobran <= 1;
    return (pn >= U.buenoNotas || unSoloError) && pr >= U.buenoRitmo && r.paradas === 0 ? 'bueno' : 'regular';
  }
  const malos = l => l.slice(-3).filter(x => x === 'malo').length >= U.malosDeTres;

  /* la dimensión de lo que más falló */
  const dimDe = x => { const f = lc.focoDe(x.lc.porHabilidad); return f ? lc.habilidad(f).dimension : null; };

  const dia = f => new Date(lc.perfil.ms(f)).toDateString();

  /* lo ganado se confirma con las dos primeras hojas de otro día: si las dos salen mal, baja sin decir nada */
  function confirmar(S, x, p, j) {
    const g = S.ganado;
    if (!g || g.p !== p || dia(x.fecha) === g.dia) return false;
    g.vistas++; if (j === 'malo') g.malas++;
    if (g.vistas < 2) return true;
    if (g.malas === 2 && (S[p].base[g.dim] || 1) > 1) { S[p].base[g.dim]--; S[p].prueba = null; S[p].rebaja = null; S[p].ok = 0; }
    S.ganado = null;
    return true; // estas dos solo confirman: no cuentan como tropiezo de lo sabido
  }

  function avanzar(S, x) {
    const pm = x.lc.params || {}, p = PISTAS.includes(pm.manos) ? pm.manos : 'd', st = S[p], niv = pm.niveles || {};
    const j = juzgar(x.lc.resumen);
    st.intentos++;
    if (confirmar(S, x, p, j)) return;
    const saber = sabidos(S, p);
    const subir = () => { st.prueba = siguienteDim(st, p); st.ok = 0; st.ult = []; st.ultBase = []; st.rebaja = null; st.enPrueba = 0; st.fallos = {}; st.sinLograr = 0; st.porCulpa = false; };
    if (j === 'bueno') st.buenos++;
    else { // se suma por habilidad: un fallo suelto no señala nada, varios juntos sí
      st.sinLograr++;
      Object.entries(x.lc.porHabilidad || {}).forEach(([id, v]) => {
        const h = st.fallos[id] || (st.fallos[id] = { bien: 0, total: 0, tarde: 0 });
        h.bien += v.bien; h.total += v.total; h.tarde += v.tarde;
      });
    }
    const conNovedad = st.prueba && (niv[st.prueba] || 1) > saber[st.prueba];
    if (conNovedad) {
      // un fallo con niveles pedidos más altos (más difícil a mano) no cuenta en contra
      const pedido = dims().some(d => d !== st.prueba && d !== 'largo' && (niv[d] || 1) > saber[d]);
      if (pedido && j !== 'bueno') return;
      st.enPrueba++; st.ult.push(j);
      // tres buenos entre los cuatro últimos: dos aciertos sueltos entre muchos tropiezos no bastan
      if (j === 'bueno' && st.ult.slice(-4).filter(v => v === 'bueno').length >= U.buenosParaSubir) {
        st.base[st.prueba] = (st.base[st.prueba] || 1) + 1; st.promos++;
        S.ganado = { p, dim: st.prueba, dia: dia(x.fecha), vistas: 0, malas: 0 };
        // lo bajado porque era justo lo que fallaba se queda abajo un tiempo; lo demás vuelve solo
        if (st.porCulpa && (st.base[st.rebaja] || 1) > 1) { st.base[st.rebaja]--; bloquear(st, st.rebaja); }
        subir();
      } else {
        // la dimensión de lo que más ha fallado desde que se prueba la novedad
        const f = lc.focoDe(st.fallos), culpa = f ? lc.habilidad(f).dimension : null;
        const ajena = !st.rebaja && st.sinLograr >= 3 && culpa && culpa !== st.prueba && propias(p).includes(culpa) && (st.base[culpa] || 1) > 1; // falla algo que no es lo nuevo
        if (ajena) { // eso se baja un tiempo y la novedad se vuelve a probar en limpio
          st.base[culpa]--; bloquear(st, culpa); st.ult = []; st.enPrueba = 0; st.fallos = {}; st.sinLograr = 0; return;
        }
        if (!malos(st.ult) && st.enPrueba < U.intentosSinSubir) return;
        if (!st.rebaja) {
          st.rebaja = dimRebaja(S, p, st.prueba, culpa); st.porCulpa = st.rebaja === culpa; st.ult = []; st.enPrueba = 0;
        }
        else { bloquear(st, st.prueba); subir(); }
      }
      return;
    }
    // ejercicio con lo ya sabido (calibración, refuerzo o repaso)
    if (dims().some(d => d !== 'largo' && (niv[d] || 1) > saber[d])) return;
    st.ultBase.push(j);
    if (malos(st.ultBase)) { // ni lo sabido sale: se baja el escalón más alto de la pista
      const culpa = dimDe(x), bajables = propias(p).filter(k => (st.base[k] || 1) > 1);
      const d = bajables.includes(culpa) ? culpa : bajables.sort((a, b) => st.base[b] - st.base[a])[0];
      if (d) { st.base[d]--; bloquear(st, d); }
      st.ultBase = []; st.ok = 0; st.prueba = null; st.rebaja = null;
    } else if (!st.prueba && j === 'bueno') {
      if (++st.ok >= U.buenosParaSubir) subir();
    }
  }

  function abiertas(S) {
    const l = ['d'];
    if (S.d.promos >= U.abrirI || S.d.intentos >= 8) l.push('i');
    if (S.d.promos >= U.abrirAlternas && S.i.promos >= U.abrirAlternas) l.push('alternas');
    if (l.includes('alternas') && (S.alternas.buenos >= U.abrirJuntas + 1)) l.push('juntas');
    return l;
  }

  const pistaDe = (id, abre) => {
    let c = id.endsWith('@fa') || id.startsWith('fa.') ? ['i'] : id.endsWith('@sol') || id.startsWith('sol.') ? ['d']
      : id === 'man.alternas' ? ['alternas'] : id.startsWith('man.') ? ['juntas'] : ['d', 'i'];
    return c.find(p => abre.includes(p)) || null;
  };

  /* cuántos renglones (de 4 compases) tiene la hoja: va aparte de las demás dificultades. Empieza en 2,
     sube con 3 buenas de las últimas 4 a ese largo y baja con 2 malas de 3. A dos manos, uno menos. */
  const filasDe = (r, manos) => manos === 'juntas' ? r - 1 : r;
  function renglones(lista) {
    let r = 2, ult = [];
    lista.forEach(x => {
      const pm = x.lc.params || {};
      if (((pm.niveles || {}).largo || 1) !== filasDe(r, pm.manos)) return;
      ult.push(juzgar(x.lc.resumen));
      if (ult.slice(-4).filter(v => v === 'bueno').length >= 3 && r < 4) { r++; ult = []; }
      else if (malos(ult) && r > 2) { r--; ult = []; }
    });
    return r;
  }

  function elegir({ perfil, intentos, ajustes, semilla, ahora } = {}) {
    const aj = ajustes || {}, t = ahora === undefined ? Date.now() : lc.perfil.ms(ahora);
    const lista = lc.perfil.validos(intentos);
    const pf = perfil || lc.perfil.desde(intentos, t);
    const S = { d: nueva(), i: nueva(), alternas: nueva(), juntas: nueva() };
    lista.forEach(x => avanzar(S, x));
    const total = (intentos || []).length;
    const rnd = lc.azar(((semilla || 1) ^ Math.imul(total + 1, 2654435761)) >>> 0);
    const abre = abiertas(S);
    const ultimo = lista[lista.length - 1], up = (ultimo && ultimo.lc.params) || {};

    /* turno normal: la pista abierta que más se ha quedado atrás en los últimos 10 */
    const peso = { d: .32, i: .3, alternas: .19, juntas: .19 };
    const recientes = lista.slice(-10).map(x => (x.lc.params || {}).manos);
    const deuda = p => peso[p] * 10 - recientes.filter(m => m === p).length - (up.manos === p ? .75 : 0);
    let manos = abre.slice().sort((a, b) => deuda(b) - deuda(a) || S[a].intentos - S[b].intentos)[0];
    let modo = 'turno', foco = null;

    const fallo = ultimo && lc.focoDe(ultimo.lc.porHabilidad);
    const porRepasar = Object.entries(pf.habilidades).filter(([id, h]) => h.estado === 'por-repasar' && pistaDe(id, abre))
      .sort((a, b) => b[1].dias - a[1].dias);
    const debiles = Object.entries(pf.habilidades).filter(([id, h]) => h.debil && pistaDe(id, abre))
      .sort((a, b) => a[1].precision - b[1].precision);

    const g = S.ganado;
    if (g && dia(t) !== g.dia && (!aj.manos || aj.manos === g.p)) { // otro día: primero lo último ganado
      manos = g.p; modo = 'confirmar';
    } else if (fallo && up.foco !== fallo && pistaDe(fallo, abre)) { // lo que el comentario prometió
      foco = fallo; manos = pistaDe(fallo, abre); modo = 'refuerzo';
    } else if (porRepasar.length && total % U.repasoCada === 0) {
      foco = porRepasar[0][0]; manos = pistaDe(foco, abre); modo = 'repaso';
    } else {
      // como mucho uno de cada tres de esa pista, y no sobre algo que se apartó a propósito
      const apartada = id => (S[manos].bloqueadas[lc.habilidad(id).dimension] || 0) > S[manos].promos;
      const w = debiles.find(([id]) => pistaDe(id, abre) === manos && !apartada(id));
      if (w && up.foco !== w[0] && S[manos].intentos % 3 === 2) { foco = w[0]; modo = 'refuerzo'; }
    }
    if (aj.manos) { manos = aj.manos; if (foco && pistaDe(foco, [manos]) === null) { foco = null; modo = 'turno'; } }

    let st = S[manos], niveles = sabidos(S, manos);
    // un foco que obligue al generador a subir niveles o cambiar de manos se deja: sería meter dos cosas a la vez
    if (foco && lc.efectiva) {
      const ef = lc.efectiva({ niveles, manos, foco });
      if (ef.manos !== manos || dims().some(d => ef.niveles[d] > niveles[d])) { foco = null; modo = 'turno'; }
    }
    let dim = null, rebaja = null;
    if (modo === 'turno' && st.prueba && niveles[st.prueba] < tope(st.prueba)) {
      dim = st.prueba; rebaja = st.rebaja;
      niveles[dim]++;
      if (rebaja && rebaja !== 'tempo') niveles[rebaja] = acotar(rebaja, niveles[rebaja] - 1);
    }
    const vuelta = pf.ultima !== null && (t - pf.ultima) / 86400000 >= U.vueltaDias;
    if (vuelta && !dim) propias(manos).forEach(d => { if (niveles[d] > 2) niveles[d]--; });

    const mas = Math.trunc(aj.masDificil || 0) - Math.trunc(aj.masFacil || 0);
    if (mas) {
      const mueve = ['melodia', 'ritmo'].concat(manos === 'd' ? ['sol'] : manos === 'i' ? ['fa'] : ['sol', 'fa', 'coordinacion']);
      dims().forEach(d => { if (mas < 0 || mueve.includes(d)) niveles[d] = acotar(d, niveles[d] + mas); });
    }

    // los primeros tres ejercicios de todos son de un renglón
    niveles.largo = total < 3 ? 1 : acotar('largo', filasDe(renglones(lista), manos));

    // tempo automático: sube despacio con lo logrado en la pista y baja cuando cuesta
    const logrado = Object.values(sabidos(S, manos)).reduce((s, v) => s + v - 1, 0);
    let tempo = 56 + Math.floor(logrado / 3) * 2 + mas * 4;
    if (manos === 'juntas') tempo -= 4;
    if (rebaja === 'tempo') tempo -= 8;
    else if (ultimo && juzgar(ultimo.lc.resumen) === 'malo') tempo -= 4;
    tempo = aj.tempo || Math.max(U.tempoMin, Math.min(U.tempoMax, tempo));

    const usados = lista.slice(-2).map(x => (x.lc.params || {}).caracter);
    const todos = lc.CARACTERES || CARACTERES;
    const libres = todos.filter(c => !usados.includes(c));
    const caracter = rnd.de(libres.length ? libres : todos);

    const semillas = new Set((intentos || []).map(x => x && x.lc && x.lc.semilla));
    const huellas = new Set((intentos || []).slice(-200).map(x => x && x.lc && x.lc.huella && x.lc.huella.exacta).filter(Boolean));
    let s, vueltas = 0;
    do {
      s = rnd.entero(1, 2147483646); vueltas++;
      if (semillas.has(s)) continue;
      if (vueltas < 6 && huellas.size && lc.generar && lc.huella && huellas.has(lc.huella(lc.generar({ semilla: s, niveles, manos, foco, caracter, tempo })).exacta)) continue;
      break;
    } while (vueltas < 50);

    const mano = NOMBRE_MANOS[manos];
    let razon;
    if (modo === 'repaso') razon = 'Repaso: hace ' + Math.floor(pf.habilidades[foco].dias) + ' días que no ves ' + lc.decirHabilidad(foco) + '.';
    else if (modo === 'refuerzo') razon = 'Para trabajar ' + lc.decirHabilidad(foco) + ', sin añadir nada nuevo.';
    else if (modo === 'confirmar') razon = 'Primero, lo último que ganaste, ' + mano + '.';
    else if (vuelta) razon = 'Vuelves después de unos días: empezamos con terreno conocido, ' + mano + '.';
    else if (!st.intentos) razon = manos === 'd' && !total ? 'Empezamos por lo más básico, mano derecha.' : 'Empezamos ' + mano + ' desde lo conocido.';
    else if (dim && rebaja) razon = 'Seguimos con ' + NOMBRE_DIM[dim] + ' (' + mano + '), bajando ' + (rebaja === 'tempo' ? 'el tempo' : NOMBRE_DIM[rebaja]) + ' por ahora.';
    else if (dim) razon = 'Un paso más en ' + NOMBRE_DIM[dim] + ' (' + mano + '); lo demás ya lo conoces.';
    else razon = 'Afirmar lo que ya tienes, ' + mano + '.';
    if (mas) razon += mas > 0 ? ' Más difícil, como pediste.' : ' Más fácil, como pediste.';

    return { semilla: s, niveles, manos, foco, caracter, tempo, razon };
  }

  /* para mirar o probar: en qué escalón va cada pista */
  function estado(intentos) {
    const S = { d: nueva(), i: nueva(), alternas: nueva(), juntas: nueva() };
    lc.perfil.validos(intentos).forEach(x => avanzar(S, x));
    const o = {}; PISTAS.forEach(p => { o[p] = { niveles: sabidos(S, p), prueba: S[p].prueba, rebaja: S[p].rebaja }; });
    o.abiertas = abiertas(S);
    return o;
  }

  Object.assign(lc, { elegir, renglones, estadoPistas: estado, UMBRALES_ELEGIR: U });
  if (nodo) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
