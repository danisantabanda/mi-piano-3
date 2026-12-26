/* Lectura continua · pequeñas lecciones: el porqué y el para qué de lo que de verdad está mejorando.
   Solo salen de lo medido en el historial; una cada tanto. Sin IA: el banco está aquí. */
(function (raiz) {
  const nodo = typeof module !== 'undefined' && module.exports;
  const lc = nodo ? require('./perfil.js') : raiz.CONS.lc;

  /* umbrales (juicio) */
  const U = { hojasEntre: 10, repetirDias: 30, lecturas: 3, notas: 10, sube: .1, firme: .85, firmeTema: .9 };

  /* tema -> [título, por qué, para qué]. El tema se busca por el comienzo del id de habilidad. */
  const TEMAS = [
    ['int.2', 'Los pasos', 'Un paso va de una línea al espacio vecino.', 'Leyendo distancias, ves la frase entera.'],
    ['int.3', 'Las terceras', 'Una tercera va de línea a línea.', 'Con terceras se arman los acordes.'],
    ['int.salto', 'Cuartas y quintas', 'La quinta salta una línea entera; la cuarta cambia de sitio.', 'Son los saltos del bajo.'],
    ['int.grande', 'Los saltos grandes', 'Un salto grande se mide desde notas conocidas.', 'Así llegas a posiciones nuevas sin parar.'],
    ['int.repetida', 'La nota que se repite', 'La cabeza no se mueve: tampoco la mano.', 'Es tiempo libre para mirar adelante.'],
    ['patron.', 'Ver grupos', 'Una escala es una sola idea.', 'Leer bien es ver grupos grandes.'],
    ['fa.', 'La clave de fa', 'Los dos puntos abrazan la línea del fa.', 'Con la izquierda segura, el acompañamiento fluye.'],
    ['sol.', 'La clave de sol', 'La clave se enrosca en la línea del sol.', 'Desde ahí todo se lee por distancia.'],
    ['rit.corchea', 'Las corcheas', 'Dos corcheas unidas son un pulso.', 'Te ayuda a seguir a tempo.'],
    ['rit.puntillo', 'El puntillo', 'El puntillo suma media figura.', 'Se canta en pareja con la siguiente.'],
    ['rit.silencio', 'Los silencios', 'El silencio dura; el pulso sigue.', 'Ahí la mano se prepara.'],
    ['rit.ligadura', 'La ligadura', 'Dos notas iguales ligadas son una.', 'Así la música cruza la barra.'],
    ['rit.sincopa', 'La síncopa', 'Entra en lo débil y sostiene lo fuerte.', 'Es la sal del bambuco y del jazz.'],
    ['rit.compuesto', 'El seis por ocho', 'Seis corcheas son dos pulsos de tres.', 'Está en mucha música colombiana.'],
    ['alt.', 'Armadura y alteraciones', 'La armadura vale siempre; la alteración, hasta la barra.', 'Mirarlas antes evita notas falsas.'],
    ['pos.', 'Cambiar de posición', 'El ojo busca el destino antes que la mano.', 'El repertorio real no se queda quieto.'],
    ['man.', 'Las dos manos', 'Los dos pentagramas suenan en un mismo tiempo.', 'De aquí salen el acompañamiento y Bach.'],
    ['arm.', 'Notas que suenan juntas', 'Un acorde se reconoce por su silueta.', 'Es leer la armonía que ya oyes.'],
    ['poli.', 'Dos voces', 'Las plicas dicen qué voz es cuál.', 'Es la puerta de las invenciones.'],
    ['continuidad', 'Seguir sin parar', 'El pulso manda, aunque caiga una nota.', 'Con pulso firme ya puedes tocar con otros.']
  ];
  const temaDe = id => TEMAS.find(t => id === t[0] || id.startsWith(t[0]));
  const nombreTema = id => { const t = temaDe(id); return t ? t[1] : ''; };

  const pct = l => { const t = l.reduce((s, v) => s + v.total, 0); return t ? { notas: t, p: l.reduce((s, v) => s + Math.max(0, v.bien - .5 * (v.tarde || 0)), 0) / t } : { notas: 0, p: 0 }; };
  const enDiez = p => Math.round(p * 10) + ' de 10';

  /* dadas: [{ tema, fecha }] ya entregadas. Devuelve { tema, titulo, hecho, porque, para, texto } o null. */
  function leccion(intentos, dadas, ahora) {
    const t = ahora === undefined ? Date.now() : lc.perfil.ms(ahora), lista = lc.perfil.validos(intentos);
    const antes = (dadas || []).slice().sort((a, b) => lc.perfil.ms(a.fecha) - lc.perfil.ms(b.fecha));
    const ultima = antes.length ? lc.perfil.ms(antes[antes.length - 1].fecha) : 0;
    if (lista.filter(x => lc.perfil.ms(x.fecha) > ultima).length < U.hojasEntre) return null;
    const usados = new Set(antes.filter(d => t - lc.perfil.ms(d.fecha) < U.repetirDias * 86400000).map(d => d.tema));
    const porTema = {};
    lista.forEach(x => {
      const suma = {};
      Object.entries(x.lc.porHabilidad || {}).forEach(([id, v]) => {
        const tema = temaDe(id.split('@')[0]); if (!tema) return;
        const s = suma[tema[0]] || (suma[tema[0]] = { bien: 0, total: 0, tarde: 0 });
        s.bien += v.bien; s.total += v.total; s.tarde += v.tarde || 0;
      });
      Object.entries(suma).forEach(([k, v]) => (porTema[k] || (porTema[k] = [])).push(v));
    });
    const candidatas = [];
    // continuidad: antes había paradas y en las últimas lecturas casi no
    if (lista.length >= 2 * U.hojasEntre && !usados.has('continuidad')) {
      const paradas = l => l.filter(x => x.lc.resumen.paradas > 0 || !x.lc.resumen.completo).length / l.length;
      const viejo = paradas(lista.slice(0, U.hojasEntre)), nuevo = paradas(lista.slice(-U.hojasEntre));
      if (viejo - nuevo >= .3 && nuevo <= .2) candidatas.push({ tema: 'continuidad', fuerza: viejo - nuevo + 1, hecho: 'Antes parabas en ' + enDiez(viejo) + ' hojas; ahora en ' + enDiez(nuevo) + '.' });
    }
    Object.entries(porTema).forEach(([k, l]) => {
      if (usados.has(k) || l.length < 2 * U.lecturas) return;
      const nuevo = pct(l.slice(-U.lecturas * 2)), primero = pct(l.slice(0, U.lecturas));
      if (nuevo.notas < U.notas || primero.notas < U.notas / 2) return;
      // «mejorando» solo si de verdad subió; «firme» si está muy bien y no ha empeorado
      if (l.length >= 3 * U.lecturas && nuevo.p >= .75 && nuevo.p - primero.p >= U.sube) candidatas.push({ tema: k, fuerza: nuevo.p - primero.p + .5, hecho: 'Acertabas ' + enDiez(primero.p) + '; ahora, ' + enDiez(nuevo.p) + '.' });
      else if (nuevo.p >= U.firmeTema && nuevo.p >= primero.p - .05) candidatas.push({ tema: k, fuerza: nuevo.p - .9, hecho: 'Últimamente aciertas ' + enDiez(nuevo.p) + '.' });
    });
    if (!candidatas.length) return null;
    const c = candidatas.sort((a, b) => b.fuerza - a.fuerza)[0], tema = TEMAS.find(x => x[0] === c.tema);
    const porque = tema[2], para = tema[3];
    return { tema: c.tema, titulo: tema[1], hecho: c.hecho, porque, para, texto: tema[1] + '. ' + c.hecho + ' ' + porque + ' ' + para };
  }

  /* La que consume la vista: {tema, titulo, dato, porque, paraque, ejercicio, compas} o null. Una por sentada.
     ejercicio y compas: un compás de una hoja suya donde se ve (compas empieza en 0); null si no hay. */
  function elegir({ intentos, sesion, dadas, ahora } = {}) {
    if ((dadas || []).some(d => sesion && d.sesion === sesion)) return null;
    const L = leccion(intentos, dadas, ahora); if (!L) return null;
    let ejercicio = null, compas = null;
    const hojas = lc.perfil.validos(intentos).filter(x => x.ejercicio && (!sesion || x.sentada === sesion)).reverse();
    for (const x of hojas) {
      const rasgos = lc.rasgos(x.ejercicio), notas = lc.notasDe(x.ejercicio);
      const i = rasgos.findIndex(ids => ids.some(id => id.startsWith(L.tema)));
      if (i >= 0) { ejercicio = x.ejercicio; compas = notas[i].c; break; }
    }
    return { tema: L.tema, titulo: L.titulo, dato: L.hecho, porque: L.porque, paraque: L.para, ejercicio, compas };
  }
  lc.lecciones = { elegir };

  Object.assign(lc, { leccion, nombreTema, TEMAS_LECCION: TEMAS, UMBRALES_LECCION: U });
  if (nodo) module.exports = lc;
})(typeof window !== 'undefined' ? window : globalThis);
